import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function runDockerCommand(command: string) {
    try {
        const { stdout, stderr } = await execPromise(`docker ${command}`);
        if (stderr && !stderr.includes('Warning')) {
            // Some warnings are sent to stderr but aren't fatal
            console.warn('Docker Command Stderr:', stderr);
        }
        return stdout.trim();
    } catch (error: any) {
        console.error('Docker Command Error:', error.message);
        throw error;
    }
}

export async function ensureContainerRunning(containerName: string, image: string, options: string = '') {
    try {
        // Check if container exists
        const exists = await runDockerCommand(`ps -a -q -f name=${containerName}`);
        if (!exists) {
            // Create and start
            await runDockerCommand(`run -d --name ${containerName} ${options} ${image}`);
            return 'created';
        }

        // Check if running
        const running = await runDockerCommand(`ps -q -f name=${containerName}`);
        if (!running) {
            await runDockerCommand(`start ${containerName}`);
            return 'started';
        }
        return 'running';
    } catch (error) {
        throw error;
    }
}

export async function getContainerStatus(containerName: string) {
    try {
        const status = await runDockerCommand(`inspect -f '{{.State.Status}}' ${containerName}`);
        return status;
    } catch (error) {
        return 'not_found';
    }
}
