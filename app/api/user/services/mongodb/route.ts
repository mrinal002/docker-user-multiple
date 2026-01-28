import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { setupUserMongo, listDatabases, createDatabase, deleteDatabase, resetUserMongo } from "@/lib/mongodb-service";
import { getContainerStatus } from "@/lib/docker-utils";

export async function GET() {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userId = currentUser.userId;
        const containerName = `user-${userId}-mongodb`;

        const status = await getContainerStatus(containerName);

        let databases = [];
        if (status === 'running') {
            databases = await listDatabases(userId);
        }

        return NextResponse.json({
            status,
            containerName,
            databases
        });
    } catch (error: any) {
        console.error("Error in MongoDB GET route:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { action, dbName } = await request.json();
        const userId = currentUser.userId;

        if (action === "setup") {
            await setupUserMongo(userId);
            return NextResponse.json({ message: "MongoDB setup initiated" });
        }

        if (action === "reset") {
            await resetUserMongo(userId);
            return NextResponse.json({ message: "MongoDB service reset and synchronized" });
        }

        if (action === "create_db") {
            if (!dbName) return NextResponse.json({ error: "dbName is required" }, { status: 400 });
            await createDatabase(userId, dbName);
            return NextResponse.json({ message: `Database ${dbName} created` });
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    } catch (error: any) {
        console.error("Error in MongoDB POST route:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { dbName } = await request.json();
        const userId = currentUser.userId;

        if (!dbName) return NextResponse.json({ error: "dbName is required" }, { status: 400 });

        await deleteDatabase(userId, dbName);
        return NextResponse.json({ message: `Database ${dbName} deleted` });
    } catch (error: any) {
        console.error("Error in MongoDB DELETE route:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
