"use client";

import FileExplorer from "@/components/files/FileExplorer";
import { FolderOpen } from "lucide-react";

export default function FileManagementPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                    <FolderOpen className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">File Manager</h1>
                    <p className="text-gray-500 text-sm">Upload and manage your project files securely.</p>
                </div>
            </div>

            <FileExplorer />
        </div>
    );
}
