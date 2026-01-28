import TerminalUI from "@/components/dashboard/Terminal";
import { Terminal as TerminalIcon } from "lucide-react";

export default function TerminalPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                    <TerminalIcon className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">System Terminal</h1>
                    <p className="text-sm text-gray-500">Execute commands directly within your active containers.</p>
                </div>
            </div>

            <div className="max-w-5xl">
                <TerminalUI />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                    <h3 className="text-sm font-bold text-blue-900 mb-2">💡 Quick Commands</h3>
                    <ul className="text-xs text-blue-800 space-y-1 opacity-80 font-mono">
                        <li>ls -la (List files)</li>
                        <li>env (Show env variables)</li>
                        <li>df -h (Disk usage)</li>
                        <li>top -n 1 (Processes)</li>
                    </ul>
                </div>
                <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
                    <h3 className="text-sm font-bold text-amber-900 mb-2">⚠️ Note</h3>
                    <p className="text-xs text-amber-800 opacity-80 leading-relaxed">
                        Commands are executed in a non-interactive shell. Some commands (like 'top' without flags or 'vim') may not work as expected.
                    </p>
                </div>
            </div>
        </div>
    );
}
