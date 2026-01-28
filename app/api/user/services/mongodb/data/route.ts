import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDatabaseData } from "@/lib/mongodb-service";

export async function GET(request: Request) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const dbName = searchParams.get("dbName");

        if (!dbName) {
            return NextResponse.json({ error: "dbName is required" }, { status: 400 });
        }

        const userId = currentUser.userId;
        const data = await getDatabaseData(userId, dbName);

        return NextResponse.json({ data });
    } catch (error: any) {
        console.error("Error in MongoDB Data GET route:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
