import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { executeCommand, getRunningContainers } from "@/lib/terminal-service";

export async function GET() {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const containers = await getRunningContainers(currentUser.userId);
        return NextResponse.json({ containers });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { containerName, command, cwd } = await request.json();

        if (!containerName || !command) {
            return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
        }

        const result = await executeCommand(currentUser.userId, containerName, command, cwd);
        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
