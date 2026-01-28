"use client";

import { useState, useEffect } from "react";
import { Database, Plus, Trash2, Eye, RefreshCw, AlertTriangle, CheckCircle2, Terminal } from "lucide-react";
import TerminalUI from "@/components/dashboard/Terminal";

interface DBInfo {
    name: string;
    sizeOnDisk: number;
    empty: boolean;
}

export default function MongoManagement() {
    const [status, setStatus] = useState<string>("loading");
    const [databases, setDatabases] = useState<DBInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [newDbName, setNewDbName] = useState("");
    const [viewData, setViewData] = useState<any>(null);
    const [viewingDb, setViewingDb] = useState("");
    const [isTerminalOpen, setIsTerminalOpen] = useState(false);
    const [userId, setUserId] = useState<string>("");

    useEffect(() => {
        const fetchUser = async () => {
            const res = await fetch("/api/auth/session");
            const data = await res.json();
            if (data.user) setUserId(data.user.userId);
        };
        fetchUser();
    }, []);

    const fetchMongoStatus = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/user/services/mongodb");
            const data = await res.json();
            setStatus(data.status);
            setDatabases(data.databases || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMongoStatus();
    }, []);

    const handleSetup = async () => {
        setLoading(true);
        try {
            await fetch("/api/user/services/mongodb", {
                method: "POST",
                body: JSON.stringify({ action: "setup" }),
                headers: { "Content-Type": "application/json" }
            });
            await fetchMongoStatus();
        } catch (e) {
            console.error(e);
        }
    };

    const handleReset = async () => {
        if (!confirm("This will stop and rebuild your container to synchronize files. Your data remains safe. Proceed?")) return;
        setLoading(true);
        try {
            await fetch("/api/user/services/mongodb", {
                method: "POST",
                body: JSON.stringify({ action: "reset" }),
                headers: { "Content-Type": "application/json" }
            });
            await fetchMongoStatus();
            alert("Service synchronized! You can now check the terminal.");
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDb = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDbName) return;
        setLoading(true);
        try {
            await fetch("/api/user/services/mongodb", {
                method: "POST",
                body: JSON.stringify({ action: "create_db", dbName: newDbName }),
                headers: { "Content-Type": "application/json" }
            });
            setNewDbName("");
            await fetchMongoStatus();
        } catch (e) {
            console.error(e);
        }
    };

    const handleDeleteDb = async (dbName: string) => {
        if (!confirm(`Are you sure you want to delete database "${dbName}"?`)) return;
        setLoading(true);
        try {
            await fetch("/api/user/services/mongodb", {
                method: "DELETE",
                body: JSON.stringify({ dbName }),
                headers: { "Content-Type": "application/json" }
            });
            await fetchMongoStatus();
        } catch (e) {
            console.error(e);
        }
    };

    const handleViewData = async (dbName: string) => {
        setViewingDb(dbName);
        try {
            const res = await fetch(`/api/user/services/mongodb/data?dbName=${dbName}`);
            const data = await res.json();
            setViewData(data.data);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                        <Database className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">MongoDB Management</h1>
                        <p className="text-gray-500 text-sm">Manage your isolated MongoDB container and databases.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsTerminalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition shadow-sm"
                    >
                        <Terminal className="w-4 h-4" /> Open Terminal
                    </button>
                    <button
                        onClick={fetchMongoStatus}
                        className="p-2 text-gray-500 hover:text-indigo-600 transition-colors"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {status === 'not_found' ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                    <h2 className="text-lg font-bold text-amber-900 mb-2">No MongoDB Instance Found</h2>
                    <p className="text-amber-700 mb-6">You don't have a MongoDB container running yet. Click below to set it up.</p>
                    <button
                        onClick={handleSetup}
                        className="bg-amber-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-amber-700 transition"
                    >
                        Initialize MongoDB Container
                    </button>
                </div>
            ) : status === 'exited' ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                    <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-lg font-bold text-red-900 mb-2">Service Stopped</h2>
                    <p className="text-red-700 mb-6">Your MongoDB container is currently stopped.</p>
                    <button
                        onClick={handleSetup}
                        className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                    >
                        Start Service
                    </button>
                </div>
            ) : (
                <>
                    <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <span className="text-green-800 font-medium">Service Running</span>
                            <button
                                onClick={handleReset}
                                className="ml-4 text-xs bg-white border border-green-300 text-green-700 px-3 py-1 rounded-full hover:bg-green-100 transition flex items-center gap-1"
                            >
                                <RefreshCw className="w-3 h-3" /> Synchronize & Reset
                            </button>
                        </div>
                        <span className="text-xs text-green-600 font-mono">Status: {status}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Database List */}
                        <div className="lg:col-span-2 space-y-4">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                                    <h2 className="font-bold text-gray-900">Databases</h2>
                                    <span className="text-xs font-medium text-gray-500">{databases.length} Databases</span>
                                </div>
                                <div className="divide-y divide-gray-200">
                                    {databases.length === 0 ? (
                                        <div className="p-8 text-center text-gray-500 italic">
                                            No databases created yet.
                                        </div>
                                    ) : (
                                        databases.map((db) => (
                                            <div key={db.name} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <Database className="w-4 h-4 text-gray-400" />
                                                    <div>
                                                        <p className="font-medium text-gray-900">{db.name}</p>
                                                        <p className="text-xs text-gray-500">{(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleViewData(db.name)}
                                                        className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                                                        title="View Data"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteDb(db.name)}
                                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                                        title="Delete Database"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Data Viewer */}
                            {viewData && (
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-900 text-white flex items-center justify-between">
                                        <h2 className="font-mono text-sm">Data Explorer: {viewingDb}</h2>
                                        <button onClick={() => setViewData(null)} className="text-gray-400 hover:text-white">✕</button>
                                    </div>
                                    <div className="p-4 bg-gray-950 font-mono text-xs overflow-auto max-h-[400px]">
                                        <pre className="text-green-400">
                                            {JSON.stringify(viewData, null, 2)}
                                        </pre>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar Actions */}
                        <div className="space-y-4">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Plus className="w-4 h-4" /> Create Database
                                </h2>
                                <form onSubmit={handleCreateDb} className="space-y-3">
                                    <input
                                        type="text"
                                        placeholder="Database name..."
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                        value={newDbName}
                                        onChange={(e) => setNewDbName(e.target.value)}
                                        required
                                    />
                                    <button
                                        disabled={loading}
                                        className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
                                    >
                                        Create New DB
                                    </button>
                                </form>
                            </div>

                            <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100">
                                <h3 className="font-bold text-indigo-900 mb-2">Security Tip</h3>
                                <p className="text-indigo-700 text-sm leading-relaxed">
                                    Your databases are isolated within your private container. Other users cannot access your data.
                                </p>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Terminal Modal */}
            {isTerminalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-5xl bg-gray-950 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-gray-800">
                            <h3 className="text-gray-100 font-bold flex items-center gap-2">
                                <Terminal className="w-5 h-5 text-indigo-400" />
                                MongoDB Shell
                            </h3>
                            <button
                                onClick={() => setIsTerminalOpen(false)}
                                className="text-gray-400 hover:text-white transition"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4">
                            <TerminalUI initialContainer={`user-${userId}-mongodb`} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
