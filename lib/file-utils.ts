import fs from 'fs/promises';
import path from 'path';
import { createReadStream } from 'fs';

const BASE_DIR = '/root/user-files';

export async function ensureUserDir(userId: string) {
    const userDir = path.join(BASE_DIR, `user-${userId}`);
    await fs.mkdir(userDir, { recursive: true });
    return userDir;
}

function safePath(userDir: string, targetPath: string) {
    const resolvedPath = path.resolve(userDir, targetPath.replace(/^\/+/, ''));
    if (!resolvedPath.startsWith(userDir)) {
        throw new Error("Invalid path: Directory traversal detected");
    }
    return resolvedPath;
}

export async function listFiles(userId: string, folderPath: string = '') {
    const userDir = await ensureUserDir(userId);
    const targetDir = safePath(userDir, folderPath);

    const entries = await fs.readdir(targetDir, { withFileTypes: true });

    return entries.map(entry => ({
        name: entry.name,
        isDirectory: entry.isDirectory(),
        path: path.join(folderPath, entry.name),
        size: 0, // We could add size for files here if needed
        updatedAt: new Date()
    }));
}

export async function readFileContent(userId: string, filePath: string) {
    const userDir = await ensureUserDir(userId);
    const fullPath = safePath(userDir, filePath);
    return await fs.readFile(fullPath, 'utf-8');
}

export async function writeFileContent(userId: string, filePath: string, content: string) {
    const userDir = await ensureUserDir(userId);
    const fullPath = safePath(userDir, filePath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, content);
}

export async function deleteItem(userId: string, targetPath: string) {
    const userDir = await ensureUserDir(userId);
    const fullPath = safePath(userDir, targetPath);
    await fs.rm(fullPath, { recursive: true, force: true });
}

export async function moveItem(userId: string, sourcePath: string, destPath: string) {
    const userDir = await ensureUserDir(userId);
    const fullSource = safePath(userDir, sourcePath);
    const fullDest = safePath(userDir, destPath);
    await fs.mkdir(path.dirname(fullDest), { recursive: true });
    await fs.rename(fullSource, fullDest);
}

export async function copyItem(userId: string, sourcePath: string, destPath: string) {
    const userDir = await ensureUserDir(userId);
    const fullSource = safePath(userDir, sourcePath);
    const fullDest = safePath(userDir, destPath);
    await fs.mkdir(path.dirname(fullDest), { recursive: true });
    await fs.cp(fullSource, fullDest, { recursive: true });
}

export async function createFolder(userId: string, folderPath: string) {
    const userDir = await ensureUserDir(userId);
    const fullPath = safePath(userDir, folderPath);
    await fs.mkdir(fullPath, { recursive: true });
}
