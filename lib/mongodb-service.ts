import { runDockerCommand } from './docker-utils';

export async function createDatabase(userId: string, dbName: string) {
    const containerName = `user-${userId}-mongodb`;
    // In MongoDB, a database is created when data is first inserted. 
    // However, we can use mongosh to "use" it or create a dummy collection.
    const command = `exec ${containerName} mongosh --eval "db.getSiblingDB('${dbName}').createCollection('init')"`;
    return await runDockerCommand(command);
}

export async function listDatabases(userId: string) {
    const containerName = `user-${userId}-mongodb`;
    const command = `exec ${containerName} mongosh --quiet --eval "JSON.stringify(db.adminCommand({ listDatabases: 1 }).databases.filter(d => !['admin', 'config', 'local'].includes(d.name)))"`;
    const result = await runDockerCommand(command);
    try {
        return JSON.parse(result);
    } catch (e) {
        console.error("Failed to parse MongoDB listDatabases output:", result);
        return [];
    }
}

export async function getDatabaseData(userId: string, dbName: string) {
    const containerName = `user-${userId}-mongodb`;
    // This is a simplified version that lists collections and their first 10 docs for demo
    const command = `exec ${containerName} mongosh --quiet --eval "
        const db = db.getSiblingDB('${dbName}');
        const collections = db.getCollectionNames();
        const data = {};
        collections.forEach(col => {
            data[col] = db.getCollection(col).find().limit(10).toArray();
        });
        JSON.stringify(data)
    "`;
    const result = await runDockerCommand(command);
    try {
        return JSON.parse(result);
    } catch (e) {
        return { error: "Failed to parse data", raw: result };
    }
}

export async function deleteDatabase(userId: string, dbName: string) {
    const containerName = `user-${userId}-mongodb`;
    const command = `exec ${containerName} mongosh --eval "db.getSiblingDB('${dbName}').dropDatabase()"`;
    return await runDockerCommand(command);
}

export async function resetUserMongo(userId: string) {
    const containerName = `user-${userId}-mongodb`;
    try {
        await runDockerCommand(`stop ${containerName}`);
        await runDockerCommand(`rm ${containerName}`);
    } catch (e) {
        // Ignore errors if container doesn't exist
    }
    return await setupUserMongo(userId);
}

export async function setupUserMongo(userId: string) {
    const containerName = `user-${userId}-mongodb`;
    const userFilesDir = `/root/user-files/user-${userId}`;
    const mongoDataDir = `/root/mongodb-data/user-${userId}`;
    // Calculate a unique port for this user (range 27000-27999)
    const hostPort = 27000 + parseInt(userId.substring(0, 4), 16) % 1000;

    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execPromise = promisify(exec);
    await execPromise(`mkdir -p ${userFilesDir} ${mongoDataDir}`);

    // Mount the user's files to /root AND data to /data/db for persistence
    // Map port 27017 to hostPort for external/dashboard access
    // Join cloud-mesh for internal container discovery
    return await runDockerCommand(`run -d --name ${containerName} --network cloud-mesh -p ${hostPort}:27017 -v ${userFilesDir}:/root -v ${mongoDataDir}:/data/db mongo:latest`);
}
