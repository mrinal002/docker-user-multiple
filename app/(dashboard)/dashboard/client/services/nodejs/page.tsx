"use client";

import { useState, useEffect } from "react";
import { Zap, Play, Square, Trash2, Globe, RefreshCw, Plus, Code, Terminal, GitBranch, FileSearch } from "lucide-react";
import TerminalUI from "@/components/dashboard/Terminal";

interface Deployment {
    name: string;
    status: string;
    ports: string;
}

export default function NodeDeployment() {
    const [deployments, setDeployments] = useState<Deployment[]>([]);
    const [loading, setLoading] = useState(true);
    const [newProjectName, setNewProjectName] = useState("");
    const [newProjectPort, setNewProjectPort] = useState("3000");
    const [isTerminalOpen, setIsTerminalOpen] = useState(false);
    const [isGitModalOpen, setIsGitModalOpen] = useState(false);
    const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
    const [logs, setLogs] = useState("");
    const [repoUrl, setRepoUrl] = useState("");
    const [targetFolder, setTargetFolder] = useState("");
    const [terminalContainer, setTerminalContainer] = useState("");
    const [userId, setUserId] = useState<string>("");

    useEffect(() => {
        const fetchUser = async () => {
            const res = await fetch("/api/auth/session");
            const data = await res.json();
            if (data.user) setUserId(data.user.userId);
        };
        fetchUser();
    }, []);

    const fetchDeployments = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/user/services/deploy");
            const data = await res.json();
            setDeployments(data.deployments || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeployments();
    }, []);

    const handleDeploy = async (e?: React.FormEvent, projectName?: string) => {
        if (e) e.preventDefault();
        const project = projectName || newProjectName;
        if (!project) return;

        setLoading(true);
        try {
            await fetch("/api/user/services/deploy", {
                method: "POST",
                body: JSON.stringify({
                    action: "deploy",
                    projectName: project,
                    targetPort: newProjectPort
                }),
                headers: { "Content-Type": "application/json" }
            });
            if (!projectName) {
                setNewProjectName("");
                setNewProjectPort("3000"); // Reset to default
            }
            fetchDeployments();
        } catch (e) {
            console.error(e);
        }
    };

    const handleAction = async (action: string, containerName: string) => {
        setLoading(true);
        try {
            await fetch("/api/user/services/deploy", {
                method: "POST",
                body: JSON.stringify({ action, containerName }),
                headers: { "Content-Type": "application/json" }
            });
            fetchDeployments();
        } catch (e) {
            console.error(e);
        }
    };

    const handleGitClone = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("/api/user/git/clone", {
                method: "POST",
                body: JSON.stringify({ repoUrl, targetFolder }),
                headers: { "Content-Type": "application/json" }
            });
            const data = await res.json();
            if (data.error) {
                alert(data.error);
            } else {
                alert(data.message);
                setIsGitModalOpen(false);
                setRepoUrl("");
                setTargetFolder("");
            }
        } catch (e: any) {
            console.error(e);
            alert("Failed to clone: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFetchLogs = async (containerName: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/user/services/deploy/logs?containerName=${containerName}`);
            const data = await res.json();
            setLogs(data.logs || "No logs available.");
            setIsLogsModalOpen(true);
        } catch (e) {
            console.error(e);
            alert("Failed to fetch logs");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (containerName: string) => {
        if (!confirm("Are you sure?")) return;
        setLoading(true);
        try {
            await fetch("/api/user/services/deploy", {
                method: "DELETE",
                body: JSON.stringify({ containerName }),
                headers: { "Content-Type": "application/json" }
            });
            fetchDeployments();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
                        <Zap className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Node.js Deployment</h1>
                        <p className="text-gray-500 text-sm">Deploy and manage your custom Node.js applications.</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsGitModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition shadow-sm"
                    >
                        <GitBranch className="w-4 h-4" /> Clone Git Repo
                    </button>
                    <button onClick={fetchDeployments} className="p-2 text-gray-500 hover:text-indigo-600">
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                            <h2 className="font-bold text-gray-900">Deployments</h2>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {deployments.length === 0 ? (
                                <div className="p-12 text-center">
                                    <Code className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500 italic">No deployments found. Start by deploying a project.</p>
                                </div>
                            ) : (
                                deployments.map((dep) => (
                                    <div key={dep.name} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${dep.status.includes('Up') ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                                            <div>
                                                <p className="font-medium text-gray-900">{dep.name.replace(/^user-.*-node-/, '')}</p>
                                                <p className="text-xs text-gray-500">{dep.status}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">
                                                {dep.ports || 'N/A'}
                                            </div>
                                            <div className="flex items-center gap-1 border-l pl-4 border-gray-100">
                                                {dep.status.includes('Up') ? (
                                                    <button onClick={() => handleAction('stop', dep.name)} className="p-2 text-gray-400 hover:text-orange-600" title="Stop">
                                                        <Square className="w-4 h-4 fill-current" />
                                                    </button>
                                                ) : (
                                                    <button onClick={() => handleAction('start', dep.name)} className="p-2 text-gray-400 hover:text-green-600" title="Start">
                                                        <Play className="w-4 h-4 fill-current" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDeploy(undefined, dep.name.replace(/^user-.*-node-/, ''))}
                                                    className="p-2 text-gray-400 hover:text-indigo-600"
                                                    title="Re-deploy & Sync"
                                                >
                                                    <RefreshCw className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleFetchLogs(dep.name)} className="p-2 text-gray-400 hover:text-blue-600" title="View Logs">
                                                    <FileSearch className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => { setTerminalContainer(dep.name); setIsTerminalOpen(true); }} className="p-2 text-gray-400 hover:text-indigo-600" title="Terminal">
                                                    <Terminal className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(dep.name)} className="p-2 text-gray-400 hover:text-red-600" title="Delete">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            Deploy New Project
                        </h2>
                        <form onSubmit={handleDeploy} className="space-y-3">
                            <input
                                type="text"
                                placeholder="App name (e.g. my-api)..."
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={newProjectName}
                                onChange={(e) => setNewProjectName(e.target.value)}
                                required
                            />
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">App Port (Internal)</label>
                                <input
                                    type="number"
                                    placeholder="Internal Port (e.g. 3000, 8080)"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={newProjectPort}
                                    onChange={(e) => setNewProjectPort(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="p-3 bg-indigo-50 rounded-lg border border-dashed border-indigo-200 text-center">
                                <p className="text-xs text-indigo-600 font-medium">Deploys from your files (matching the app name) or root directory.</p>
                            </div>
                            <button
                                disabled={loading || !newProjectName}
                                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
                            >
                                Deploy Application
                            </button>
                        </form>
                    </div>
                </div>
            </div>
            {/* Terminal Modal */}
            {isTerminalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-5xl bg-gray-950 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-gray-800">
                            <h3 className="text-gray-100 font-bold flex items-center gap-2">
                                <Terminal className="w-5 h-5 text-indigo-400" />
                                Node.js Shell: {terminalContainer.replace(/^user-.*-node-/, '')}
                            </h3>
                            <button
                                onClick={() => setIsTerminalOpen(false)}
                                className="text-gray-400 hover:text-white transition"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4">
                            <TerminalUI initialContainer={terminalContainer} />
                        </div>
                    </div>
                </div>
            )}

            {/* Logs Modal */}
            {isLogsModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-4xl bg-gray-950 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-gray-800">
                            <h3 className="text-gray-100 font-bold flex items-center gap-2">
                                <FileSearch className="w-5 h-5 text-blue-400" />
                                Deployment Logs
                            </h3>
                            <button
                                onClick={() => setIsLogsModalOpen(false)}
                                className="text-gray-400 hover:text-white transition"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-6">
                            <pre className="bg-gray-900 text-gray-300 p-4 rounded-lg overflow-auto max-h-[60vh] text-sm font-mono whitespace-pre-wrap">
                                {logs}
                            </pre>
                        </div>
                    </div>
                </div>
            )}

            {/* Git Clone Modal */}
            {isGitModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                <GitBranch className="w-5 h-5 text-indigo-600" />
                                Clone Repository
                            </h3>
                            <button onClick={() => setIsGitModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        <form onSubmit={handleGitClone} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Git Repository URL</label>
                                <input
                                    type="text"
                                    placeholder="https://github.com/user/repo.git"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={repoUrl}
                                    onChange={(e) => setRepoUrl(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Folder (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="e.g. my-app"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={targetFolder}
                                    onChange={(e) => setTargetFolder(e.target.value)}
                                />
                                <p className="text-xs text-gray-400 mt-1">Leave empty to use the repository name.</p>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
                                {loading ? "Cloning..." : "Clone Repository"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
