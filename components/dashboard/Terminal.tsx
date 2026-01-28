"use client";

import { useState, useEffect, useRef } from "react";
import { Terminal as TerminalIcon, Send, ChevronRight, Hash, Play, Square, Loader2, Info } from "lucide-react";

interface Container {
    name: string;
    image: string;
    status: string;
}

interface TerminalProps {
    initialContainer?: string;
}

export default function TerminalUI({ initialContainer }: TerminalProps) {
    const [containers, setContainers] = useState<Container[]>([]);
    const [selectedContainer, setSelectedContainer] = useState<string>(initialContainer || "");
    const [input, setInput] = useState("");
    const [cwd, setCwd] = useState("/");
    const [history, setHistory] = useState<{ type: 'cmd' | 'out' | 'err', text: string, cwd?: string }[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetchingContainers, setFetchingContainers] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);

    const fetchContainers = async () => {
        setFetchingContainers(true);
        try {
            const res = await fetch("/api/user/terminal");
            const data = await res.json();
            setContainers(data.containers || []);
            if (data.containers?.length > 0 && !selectedContainer) {
                setSelectedContainer(data.containers[0].name);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setFetchingContainers(false);
        }
    };

    useEffect(() => {
        fetchContainers();
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history]);

    const handleExecute = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!input.trim() || !selectedContainer || loading) return;

        const cmd = input.trim();
        setInput("");
        setHistory(prev => [...prev, { type: 'cmd', text: cmd, cwd }]);
        setLoading(true);

        try {
            const res = await fetch("/api/user/terminal", {
                method: "POST",
                body: JSON.stringify({ containerName: selectedContainer, command: cmd, cwd }),
                headers: { "Content-Type": "application/json" }
            });
            const data = await res.json();

            if (data.output) {
                setHistory(prev => [...prev, { type: 'out', text: data.output }]);
            }

            if (data.newCwd) {
                setCwd(data.newCwd);
            }

            if (data.error && !data.output) {
                setHistory(prev => [...prev, { type: 'err', text: data.error }]);
            }
        } catch (e: any) {
            setHistory(prev => [...prev, { type: 'err', text: e.message }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] bg-gray-950 rounded-xl border border-gray-800 shadow-2xl overflow-hidden font-mono text-sm">
            {/* Header */}
            <div className="px-6 py-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <TerminalIcon className="w-5 h-5 text-indigo-400" />
                    <h2 className="text-gray-100 font-medium">Cloud Terminal</h2>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">Target:</span>
                        {fetchingContainers ? (
                            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                        ) : (
                            <select
                                value={selectedContainer}
                                onChange={(e) => setSelectedContainer(e.target.value)}
                                className="bg-gray-800 text-gray-200 border border-gray-700 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                {containers.length === 0 && <option value="">No containers found</option>}
                                {containers.map(c => (
                                    <option key={c.name} value={c.name}>{c.name.split('-').slice(-1)} ({c.image})</option>
                                ))}
                            </select>
                        )}
                    </div>
                    <button
                        onClick={fetchContainers}
                        className="p-1.5 hover:bg-gray-800 rounded text-gray-400 hover:text-white transition"
                        title="Refresh Containers"
                    >
                        <Play className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Output Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-auto p-6 space-y-2 scrollbar-thin scrollbar-thumb-gray-800"
            >
                <div className="mb-4 p-3 bg-indigo-900/30 border border-indigo-800/50 rounded-lg flex items-start gap-3 text-indigo-200">
                    <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <p className="text-xs leading-relaxed">
                        <strong className="text-indigo-100">Pro Tip:</strong> This is a command-by-command console.
                        Interactive shells like <code className="bg-indigo-950 px-1 rounded">mongosh</code> won't persist.
                        Use non-interactive flags instead, e.g. <code className="bg-indigo-950 px-1 rounded">mongosh --eval "show dbs"</code>.
                    </p>
                </div>
                {history.length === 0 && (
                    <div className="text-gray-600 italic">
                        Select a container and type a command to begin...
                    </div>
                )}
                {history.map((entry, i) => (
                    <div key={i} className="animate-in fade-in duration-300">
                        {entry.type === 'cmd' ? (
                            <div className="flex gap-2 text-indigo-400">
                                <span className="text-gray-500">[{entry.cwd}]</span>
                                <span>$</span>
                                <span className="font-bold text-gray-100">{entry.text}</span>
                            </div>
                        ) : entry.type === 'err' ? (
                            <div className="text-red-400 ml-4 whitespace-pre-wrap">{entry.text}</div>
                        ) : (
                            <div className="text-green-400 ml-4 whitespace-pre-wrap">{entry.text}</div>
                        )}
                    </div>
                ))}
                {loading && (
                    <div className="flex items-center gap-2 text-gray-500 ml-4 italic">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Executing...
                    </div>
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleExecute} className="p-4 bg-gray-900 border-t border-gray-800 flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="text-gray-500 uppercase tracking-tighter">root@cloud</span>
                    <span className="text-indigo-400">:</span>
                    <span className="text-indigo-300">{cwd}</span>
                    <span className="text-gray-500">$</span>
                </div>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={selectedContainer ? "Type command..." : "Select a container first"}
                    disabled={!selectedContainer || loading}
                    className="flex-1 bg-transparent text-gray-100 outline-none placeholder-gray-600"
                    autoFocus
                />
                <button
                    type="submit"
                    disabled={!selectedContainer || !input.trim() || loading}
                    className="p-2 text-gray-400 hover:text-indigo-400 disabled:opacity-30 transition"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}
