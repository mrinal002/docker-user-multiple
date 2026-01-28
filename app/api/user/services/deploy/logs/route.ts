import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { runDockerCommand } from "@/lib/docker-utils";

export async function GET(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const containerName = searchParams.get("containerName");

        if (!containerName) {
            return NextResponse.json({ error: "Container name is required" }, { status: 400 });
        }

        // Security check: Ensure the container name belongs to this user
        if (!containerName.startsWith(`user-${currentUser.userId}-`)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Get logs from Docker (last 100 lines)
        const logs = await runDockerCommand(`logs --tail 100 ${containerName}`);

        return NextResponse.json({ logs: logs || "No logs available." });
    } catch (error: any) {
        console.error("Error fetching logs:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
