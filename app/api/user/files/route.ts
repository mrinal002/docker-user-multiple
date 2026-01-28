import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listFiles, readFileContent, writeFileContent, deleteItem, moveItem, copyItem, createFolder } from "@/lib/file-utils";

export async function GET(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const folder = searchParams.get("folder") || "";
        const file = searchParams.get("file");

        if (file) {
            const content = await readFileContent(currentUser.userId, file);
            return NextResponse.json({ content });
        }

        const files = await listFiles(currentUser.userId, folder);
        return NextResponse.json({ files });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const { action, path: targetPath, content, destPath, folderName } = body;
        const userId = currentUser.userId;

        console.log(`File API POST: Action=${action}, User=${userId}`, body);

        switch (action) {
            case "write":
                await writeFileContent(userId, targetPath, content);
                break;
            case "move":
                await moveItem(userId, targetPath, destPath);
                break;
            case "copy":
                await copyItem(userId, targetPath, destPath);
                break;
            case "create_folder":
                await createFolder(userId, folderName);
                break;
            default:
                return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }

        return NextResponse.json({ message: "Success" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { path: targetPath } = await request.json();
        await deleteItem(currentUser.userId, targetPath);

        return NextResponse.json({ message: "Deleted" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
