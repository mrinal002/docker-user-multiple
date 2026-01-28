import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listUserDeployments, deployNodeProject, stopDeployment, startDeployment, removeDeployment } from "@/lib/deploy-service";

export async function GET() {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const deployments = await listUserDeployments(currentUser.userId);
        return NextResponse.json({ deployments });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { action, projectName, containerName, targetPort } = await request.json();

        if (action === "deploy") {
            // For demo, we'll just create a placeholder project
            const result = await deployNodeProject(currentUser.userId, projectName || "default-app", "/tmp/empty", targetPort);
            return NextResponse.json(result);
        }

        if (action === "stop") {
            await stopDeployment(containerName);
            return NextResponse.json({ message: "Stopped" });
        }

        if (action === "start") {
            await startDeployment(containerName);
            return NextResponse.json({ message: "Started" });
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { containerName } = await request.json();
        await removeDeployment(containerName);
        return NextResponse.json({ message: "Removed" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
