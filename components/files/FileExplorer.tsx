"use client";

import { useState, useEffect, useRef } from "react";
import {
    Folder, File, MoreVertical, Upload, Plus, Trash2,
    Edit, Copy, Move, ChevronRight, Search,
    Download, ArrowLeft, X, Save, FileCode
} from "lucide-react";

interface FileItem {
    name: string;
    isDirectory: boolean;
    path: string;
    size: number;
    updatedAt: Date;
}

export default function FileExplorer() {
    const [currentPath, setCurrentPath] = useState("");
    const [files, setFiles] = useState<FileItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
    const [editingContent, setEditingContent] = useState<string | null>(null);
    const [editingPath, setEditingPath] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");
    const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [clipboard, setClipboard] = useState<{ item: FileItem, action: 'copy' | 'move' } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchFiles = async (path = currentPath) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/user/files?folder=${path}`);
            const data = await res.json();
            setFiles(data.files || []);
            setCurrentPath(path);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const handleFolderClick = (path: string) => {
        fetchFiles(path);
    };

    const handleBack = () => {
        const parts = currentPath.split("/").filter(Boolean);
        parts.pop();
        fetchFiles(parts.join("/"));
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        setIsUploading(true);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", currentPath);

        try {
            await fetch("/api/user/files/upload", {
                method: "POST",
                body: formData,
            });
            fetchFiles();
        } catch (e) {
            console.error(e);
        } finally {
            setIsUploading(false);
        }
    };

    const handleCreateFolder = async () => {
        if (!newFolderName) return;
        try {
            await fetch("/api/user/files", {
                method: "POST",
                body: JSON.stringify({
                    action: "create_folder",
                    folderName: `${currentPath}/${newFolderName}`
                }),
                headers: { "Content-Type": "application/json" }
            });
            setNewFolderName("");
            setIsCreateFolderOpen(false);
            fetchFiles();
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (item: FileItem) => {
        if (!confirm(`Are you sure you want to delete ${item.name}?`)) return;
        try {
            await fetch("/api/user/files", {
                method: "DELETE",
                body: JSON.stringify({ path: item.path }),
                headers: { "Content-Type": "application/json" }
            });
            fetchFiles();
        } catch (e) {
            console.error(e);
        }
    };

    const handleEdit = async (item: FileItem) => {
        try {
            const res = await fetch(`/api/user/files?file=${item.path}`);
            const data = await res.json();
            setEditingContent(data.content);
            setEditingPath(item.path);
        } catch (e) {
            console.error(e);
        }
    };

    const handleSaveEdit = async () => {
        try {
            await fetch("/api/user/files", {
                method: "POST",
                body: JSON.stringify({
                    action: "write",
                    path: editingPath,
                    content: editingContent
                }),
                headers: { "Content-Type": "application/json" }
            });
            setEditingContent(null);
        } catch (e) {
            console.error(e);
        }
    };

    const handleMove = (item: FileItem) => {
        setClipboard({ item, action: 'move' });
    };

    const handleCopy = (item: FileItem) => {
        setClipboard({ item, action: 'copy' });
    };

    const handlePaste = async () => {
        if (!clipboard) return;
        setLoading(true);
        try {
            const destPath = currentPath ? `${currentPath}/${clipboard.item.name}` : clipboard.item.name;

            const res = await fetch("/api/user/files", {
                method: "POST",
                body: JSON.stringify({
                    action: clipboard.action,
                    path: clipboard.item.path,
                    destPath: destPath
                }),
                headers: { "Content-Type": "application/json" }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || `Failed to ${clipboard.action} file`);
            }

            setClipboard(null);
            fetchFiles();
        } catch (e: any) {
            console.error("Paste error:", e);
            alert(`Paste error: ${e.message}`);
        } finally {
            setLoading(false);
        }
    };

    const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));

    if (editingContent !== null) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[600px]">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FileCode className="w-5 h-5 text-indigo-600" />
                        <span className="font-medium text-gray-900">{editingPath}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setEditingContent(null)}
                            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSaveEdit}
                            className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
                        >
                            <Save className="w-4 h-4" /> Save Changes
                        </button>
                    </div>
                </div>
                <textarea
                    className="flex-1 p-6 font-mono text-sm outline-none resize-none bg-gray-950 text-green-400"
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[600px]">
            {/* Toolbar */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleBack}
                        disabled={!currentPath}
                        className="p-2 hover:bg-gray-200 rounded-lg disabled:opacity-30 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-1 text-sm font-medium text-gray-600">
                        <span className="hover:text-indigo-600 cursor-pointer" onClick={() => fetchFiles("")}>Root</span>
                        {currentPath.split("/").filter(Boolean).map((part, i, arr) => (
                            <div key={i} className="flex items-center gap-1">
                                <ChevronRight className="w-4 h-4 text-gray-400" />
                                <span
                                    className="hover:text-indigo-600 cursor-pointer"
                                    onClick={() => handleFolderClick(arr.slice(0, i + 1).join("/"))}
                                >
                                    {part}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search files..."
                            className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-48 transition-all focus:w-64"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setIsCreateFolderOpen(true)}
                        className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                        title="New Folder"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                    {clipboard && (
                        <button
                            onClick={handlePaste}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition animate-in zoom-in-95"
                        >
                            <Copy className="w-4 h-4" /> Paste ({clipboard.action})
                        </button>
                    )}
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                        <Upload className="w-4 h-4" /> {isUploading ? "Uploading..." : "Upload"}
                    </button>
                    <input
                        type="file"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleUpload}
                    />
                </div>
            </div>

            {/* Create Folder Modal Overlay (Simple) */}
            {isCreateFolderOpen && (
                <div className="px-6 py-3 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between animate-in slide-in-from-top-2">
                    <div className="flex items-center gap-3 flex-1">
                        <Folder className="w-5 h-5 text-indigo-600" />
                        <input
                            type="text"
                            placeholder="Folder name..."
                            className="bg-transparent border-b border-indigo-300 outline-none flex-1 py-1 text-sm font-medium"
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleCreateFolder} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">CREATE</button>
                        <button onClick={() => setIsCreateFolderOpen(false)} className="text-xs font-bold text-gray-500 hover:text-gray-700">CANCEL</button>
                    </div>
                </div>
            )}

            {/* Files List */}
            <div className="flex-1 overflow-auto divide-y divide-gray-100">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : filteredFiles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <Folder className="w-12 h-12 mb-4 opacity-20" />
                        <p className="text-sm">This folder is empty</p>
                    </div>
                ) : (
                    filteredFiles.map((file) => (
                        <div
                            key={file.path}
                            className={`group flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer ${selectedFile?.path === file.path ? 'bg-indigo-50' : ''}`}
                            onClick={() => file.isDirectory ? handleFolderClick(file.path) : setSelectedFile(file)}
                            onDoubleClick={() => !file.isDirectory && handleEdit(file)}
                        >
                            <div className="flex items-center gap-4 flex-1">
                                {file.isDirectory ? (
                                    <Folder className="w-5 h-5 text-indigo-400 fill-indigo-400" />
                                ) : (
                                    <File className="w-5 h-5 text-gray-400" />
                                )}
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                                    <p className="text-xs text-gray-500">{file.isDirectory ? 'Folder' : 'File'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                {!file.isDirectory && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleEdit(file); }}
                                        className="p-1.5 hover:bg-gray-200 rounded text-gray-500 hover:text-indigo-600"
                                        title="Edit"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                )}
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleCopy(file); }}
                                    className="p-1.5 hover:bg-gray-200 rounded text-gray-500 hover:text-indigo-600"
                                    title="Copy"
                                >
                                    <Copy className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleMove(file); }}
                                    className="p-1.5 hover:bg-gray-200 rounded text-gray-500 hover:text-indigo-600"
                                    title="Move"
                                >
                                    <Move className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDelete(file); }}
                                    className="p-1.5 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600"
                                    title="Delete"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
