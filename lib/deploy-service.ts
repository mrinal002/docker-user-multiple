import { runDockerCommand, ensureContainerRunning } from './docker-utils';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

export async function deployNodeProject(userId: string, projectNameRaw: string, sourcePath: string, targetPortRaw?: string | number) {
    const projectName = projectNameRaw.toLowerCase();
    const containerName = `user-${userId}-node-${projectName}`;
    const mongoContainer = `user-${userId}-mongodb`;
    const userFilesBaseDir = `/root/user-files/user-${userId}`;
    const projectSubDir = path.join(userFilesBaseDir, projectNameRaw); // Keep raw for folder check

    const targetPort = parseInt(targetPortRaw?.toString() || "3000") || 3000;

    // Check if a specific folder exists for this project, otherwise use the root
    let userFilesDir = userFilesBaseDir;
    try {
        const stats = await fs.stat(projectSubDir);
        if (stats.isDirectory()) {
            userFilesDir = projectSubDir;
        }
    } catch (e) {
        // Fallback to base dir if specific folder doesn't exist
    }

    const workDir = `/root/docker-deployments/user-${userId}/${projectName}`;

    // Create workDir for Dockerfile only (so we don't mess with user files)
    await fs.mkdir(workDir, { recursive: true });

    const dockerfile = `
FROM node:20-alpine
WORKDIR /app
EXPOSE ${targetPort}
# Robust startup script
CMD echo '🚀 Starting Deployment System...' && \\
    if [ -f package.json ]; then \\
        if [ ! -d node_modules ]; then echo '📦 Installing dependencies...' && npm install; fi; \\
        if grep -q 'next build' package.json && [ ! -d .next ]; then echo '🏗️ Building Next.js project...' && npm run build; fi; \\
        if [ -f .env ]; then echo '📝 Found .env configuration:'; grep 'MONGODB_URI' .env || echo 'No MONGODB_URI in .env'; fi; \\
        if grep -q '"dev":' package.json; then echo '⚡ Starting in DEV mode...' && npm run dev; else echo '🚀 Starting in PROD mode...' && npm start; fi; \\
    else \\
        echo '❌ No package.json found, idling...' && tail -f /dev/null; \\
    fi
`;

    await fs.writeFile(path.join(workDir, 'Dockerfile'), dockerfile);

    // Build project-specific image (Docker images must be lowercase)
    const imageName = `user-${userId}-node-${projectName}:latest`;
    await runDockerCommand(`build -t ${imageName} ${workDir}`);

    // Try to remove existing container if it exists
    try {
        await runDockerCommand(`stop ${containerName}`);
        await runDockerCommand(`rm ${containerName}`);
    } catch (e) {
        // Ignore errors if container doesn't exist or is already stopped
    }

    // Patch common config files if they exist to favor env vars
    await patchUserConfigs(userFilesDir, `mongodb://${mongoContainer}:27017/hosting_whmcs`);

    // Run container with VOLUME MOUNT for live sync
    // Calculate a unique port for this specific project and user to avoid collisions
    const userSeed = parseInt(userId.substring(0, 4), 16);
    const projectSeed = projectName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const hostPort = 3000 + ((userSeed + projectSeed) % 2000);

    // Check if mongo container exists for this user to auto-inject URI
    let envVars = `-e PORT=${targetPort}`;
    try {
        const mongoRunning = await runDockerCommand(`ps -q -f name=${mongoContainer}`);
        if (mongoRunning) {
            // Proactively ensure mongo is on the cloud-mesh network
            try {
                await runDockerCommand(`network connect cloud-mesh ${mongoContainer}`);
            } catch (netErr) {
                // Already connected or other non-critical error
            }

            const uri = `mongodb://${mongoContainer}:27017/hosting_whmcs`;
            // Use the container name as the host for internal Docker networking
            envVars = `-e PORT=${targetPort} -e MONGODB_URI=${uri}`;

            // Also Write to a .env file in the user's source directory for convenience
            try {
                await fs.writeFile(path.join(userFilesDir, '.env'), `PORT=${targetPort}\nMONGODB_URI=${uri}\n`);
                console.log(`Auto-generated .env at ${userFilesDir}`);
            } catch (envError) {
                // Ignore if we can't write .env
            }
        }
    } catch (e) {
        // Mongo not running or found
    }

    // Mount user files to /app (for execution) and base dir to /root (for terminal context)
    // Join cloud-mesh for internal container discovery
    await runDockerCommand(`run -d --name ${containerName} --network cloud-mesh -p ${hostPort}:${targetPort} ${envVars} -v ${userFilesDir}:/app -v ${userFilesBaseDir}:/root ${imageName}`);

    return { containerName, port: hostPort };
}

export async function listUserDeployments(userId: string) {
    const result = await runDockerCommand(`ps -a --filter "name=user-${userId}-node-" --format "{{.Names}}\t{{.Status}}\t{{.Ports}}"`);
    if (!result) return [];

    return result.split('\n').filter(Boolean).map((line: string) => {
        const [name, status, rawPorts] = line.split('\t');
        // Extract external port from string like "0.0.0.0:3930->3000/tcp"
        const portMatch = rawPorts.match(/0\.0\.0\.0:(\d+)->/);
        const ports = portMatch ? portMatch[1] : rawPorts;
        return { name, status, ports };
    });
}

export async function stopDeployment(containerName: string) {
    return await runDockerCommand(`stop ${containerName}`);
}

export async function startDeployment(containerName: string) {
    return await runDockerCommand(`start ${containerName}`);
}

export async function removeDeployment(containerName: string) {
    await runDockerCommand(`stop ${containerName}`);
    return await runDockerCommand(`rm ${containerName}`);
}
async function patchUserConfigs(dir: string, internalUri: string) {
    const configFiles = [
        'app/config/db.config.js',
        'config/db.js',
        'models/index.js',
        'db.js'
    ];

    for (const relPath of configFiles) {
        const fullPath = path.join(dir, relPath);
        if (existsSync(fullPath)) {
            try {
                let content = await fs.readFile(fullPath, 'utf8');
                // Pattern for common hardcoded URIs
                const mongoUriPattern = /mongodb:\/\/(127\.0\.0\.1|localhost):[0-9]+\/[a-zA-Z0-9_-]+/g;

                if (mongoUriPattern.test(content)) {
                    console.log(`Patching hardcoded URI in ${relPath}`);
                    const patchedContent = content.replace(mongoUriPattern, 'process.env.MONGODB_URI || "$&"');
                    // Note: The above might need adjustment depending on if it's in a string or not.
                    // Let's try a simpler approach: replace the specific string.
                    const finalContent = content.replace(mongoUriPattern, (match) => {
                        return `process.env.MONGODB_URI || "${match}"`;
                    });

                    // If it's a .js file, we might need to be careful with the replacement.
                    // For now, let's just replace the string literal if it's quoted.
                    const quotedPattern = /["']mongodb:\/\/(127\.0\.0\.1|localhost):[0-9]+\/[a-zA-Z0-9_-]+["']/g;
                    const refinedContent = content.replace(quotedPattern, (match) => {
                        const quote = match[0];
                        const uri = match.slice(1, -1);
                        return `process.env.MONGODB_URI || ${quote}${uri}${quote}`;
                    });

                    await fs.writeFile(fullPath, refinedContent);
                }
            } catch (err) {
                console.error(`Failed to patch ${relPath}:`, err);
            }
        }
    }
}
