import { runDockerCommand } from './docker-utils';

export async function executeCommand(userId: string, containerName: string, command: string, cwd: string = '/') {
    try {
        // Validate container name starts with user-ID to prevent escaping
        if (!containerName.startsWith(`user-${userId}`)) {
            throw new Error("Unauthorized container access");
        }

        // We use base64 encoding to pass the command to the container.
        // We wrap the command to change directory, execute, and then print the final CWD.
        // The last line of the output will be our new CWD.
        const fullCommand = `cd ${cwd} && ${command} && echo "___CWD_MARKER___" && pwd`;
        const encodedCommand = Buffer.from(fullCommand).toString('base64');
        const rawResult = await runDockerCommand(`exec ${containerName} sh -c "echo ${encodedCommand} | base64 -d | sh"`);

        // Split result to extract output and new CWD
        const parts = rawResult.split('___CWD_MARKER___');
        const output = parts[0].trim();
        const newCwd = parts[1] ? parts[1].trim() : cwd;

        return { output, newCwd };
    } catch (error: any) {
        console.error(`Terminal execution error in ${containerName}:`, error.message);
        throw error;
    }
}

export async function getRunningContainers(userId: string) {
    const result = await runDockerCommand(`ps --filter "name=user-${userId}" --format "{{.Names}}\t{{.Image}}\t{{.Status}}"`);
    if (!result) return [];

    return result.split('\n').map(line => {
        const [name, image, status] = line.split('\t');
        return { name, image, status };
    });
}
