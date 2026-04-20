import React from 'react';
import { LayoutDashboard, Upload, Settings, BarChart3 } from 'lucide-react';
import { cn } from "@/lib/utils";

const Sidebar = ({ activeTab, onTabChange }) => {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'upload', label: 'Upload Data', icon: Upload },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="flex flex-col w-64 h-screen bg-slate-900 text-white border-r border-slate-800 shadow-2xl z-20">
            <div className="flex items-center h-20 px-6 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-xl">
                <div className="p-2 bg-blue-600 rounded-lg mr-3 shadow-lg shadow-blue-500/20">
                    <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold tracking-tight text-white">TalliBro</span>
            </div>

            <div className="flex-1 py-8 px-4 space-y-2">
                <p className="px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Main Menu</p>

                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={cn(
                                "flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group relative overflow-hidden",
                                isActive
                                    ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/25 translate-x-1"
                                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white hover:translate-x-1"
                            )}
                        >
                            <Icon className={cn("w-5 h-5 mr-3 transition-colors", isActive ? "text-white" : "text-slate-400 group-hover:text-blue-400")} />
                            <span className="relative z-10">{item.label}</span>

                            {isActive && <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/20" />}
                        </button>
                    );
                })}
            </div>

            <div className="p-4 mx-4 mb-4 rounded-2xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm">
                <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-xs font-bold shadow-lg ring-2 ring-slate-900">
                        US
                    </div>
                    <div className="ml-3 overflow-hidden">
                        <p className="text-sm font-medium text-white truncate">Admin User</p>
                        <p className="text-xs text-slate-400 truncate">admin@mfg.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
