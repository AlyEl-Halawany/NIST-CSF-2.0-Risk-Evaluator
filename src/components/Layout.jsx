import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, LayoutDashboard, FileText, Settings, LogOut, Package } from 'lucide-react';

const Layout = ({ children }) => {
    const location = useLocation();

    const NavItem = ({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
            <Link
                to={to}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
            >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
            </Link>
        );
    };

    return (
        <div className="flex min-h-screen bg-slate-950 text-slate-100">
            {/* Sidebar */}
            <aside className="w-64 border-r border-slate-800 p-6 flex flex-col fixed h-full bg-slate-950">
                <div className="flex items-center gap-3 mb-10 text-blue-500">
                    <ShieldCheck size={32} />
                    <h1 className="text-xl font-bold tracking-tight text-white">NIST<span className="text-blue-500">Evaluator</span></h1>
                </div>

                <nav className="space-y-2 flex-1">
                    <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                    <NavItem to="/assets" icon={Package} label="Assets" />
                    <NavItem to="/evaluation" icon={FileText} label="Assessment" />
                    <NavItem to="/risks" icon={ShieldCheck} label="Risk Review" />
                </nav>

                <div className="mt-auto pt-6 border-t border-slate-800">
                    <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 transition-colors w-full">
                        <LogOut size={20} />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
