import { runDockerCommand } from './docker-utils';
import fs from 'fs/promises';
import path from 'path';

export async function cloneRepository(userId: string, repoUrl: string, targetFolder: string) {
    const userFilesDir = `/root/user-files/user-${userId}`;
    const fullPath = path.join(userFilesDir, targetFolder);

    // Ensure the user directory exists
    await fs.mkdir(userFilesDir, { recursive: true });

    // Use a temporary helper container to run git clone
    // This avoids needing git on the host system and keeps everything in Docker
    const command = `run --rm -v ${userFilesDir}:/data alpine/git clone ${repoUrl} /data/${targetFolder}`;

    try {
        await runDockerCommand(command);
        return { success: true, path: targetFolder };
    } catch (error: any) {
        console.error("Git clone failed:", error);
        throw new Error(`Failed to clone repository: ${error.message}`);
    }
}
