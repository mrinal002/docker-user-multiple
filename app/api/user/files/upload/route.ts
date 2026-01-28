import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureUserDir } from "@/lib/file-utils";
import fs from "fs/promises";
import path from "path";

export async function POST(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const formData = await request.formData();
        const file = formData.get("file") as File;
        const folder = (formData.get("folder") as string) || "";

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const userDir = await ensureUserDir(currentUser.userId);
        const uploadDir = path.join(userDir, folder);
        await fs.mkdir(uploadDir, { recursive: true });

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const filePath = path.join(uploadDir, file.name);
        await fs.writeFile(filePath, buffer);

        return NextResponse.json({ message: "Uploaded successfully", name: file.name });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
