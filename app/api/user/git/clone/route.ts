import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cloneRepository } from "@/lib/git-service";

export async function POST(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { repoUrl, targetFolder } = await request.json();

        if (!repoUrl) {
            return NextResponse.json({ error: "Repository URL is required" }, { status: 400 });
        }

        // Default folder name from URL if not provided
        const folder = targetFolder || repoUrl.split('/').pop()?.replace('.git', '') || 'repo';

        const result = await cloneRepository(currentUser.userId, repoUrl, folder);

        return NextResponse.json({
            message: "Repository cloned successfully",
            folder: folder
        });
    } catch (error: any) {
        console.error("Error in Git POST route:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
