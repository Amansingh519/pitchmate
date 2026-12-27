"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Sparkles, FileText, Mic, Presentation, LayoutDashboard, LogOut, Menu, X } from "lucide-react";

export default function SidebarLayout({ children, activeTab }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const handleLogout = async () => { try { await logout(); router.push("/login"); } catch (e) { console.error(e); } };
  const nav = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, id: "dashboard" },
    { name: "Resume Checker", href: "/resume-checker", icon: FileText, id: "resume-checker" },
    { name: "Mock Interview", href: "/mock-interview", icon: Mic, id: "mock-interview" },
    { name: "PPT Generator", href: "/ppt-generator", icon: Presentation, id: "ppt-generator" },
  ];
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col md:flex-row">
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-zinc-950 border-b border-zinc-800 sticky top-0 z-50">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white"><Sparkles className="w-4 h-4" /></div>
          <span className="font-bold text-white">PitchMate AI</span>
        </Link>
        <button onClick={() => setOpen(!open)} className="p-2 text-zinc-400">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="md:hidden fixed inset-0 z-40 bg-zinc-950/95 flex flex-col pt-16 px-6 pb-6">
          <div className="flex items-center gap-3 p-4 bg-zinc-900 border border-zinc-800 rounded-xl mb-6">
            <div className="w-10 h-10 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-300 font-bold">
              {user?.displayName?.[0] || user?.email?.[0] || "U"}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user?.displayName || "User"}</p>
              <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
            </div>
          </div>
          <nav className="flex flex-col gap-2 flex-1">
            {nav.map(i => (
              <Link key={i.id} href={i.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm ${activeTab === i.id ? "bg-indigo-600/25 text-indigo-300 border border-indigo-500/40" : "text-zinc-400 hover:bg-zinc-900"}`}>
                <i.icon className="w-5 h-5" /> {i.name}
              </Link>
            ))}
          </nav>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 mt-auto">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      )}
      <aside className="hidden md:flex w-64 bg-zinc-950 border-r border-zinc-800 flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center justify-between border-b border-zinc-800">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg"><Sparkles className="w-5 h-5" /></div>
            <div>
              <span className="font-bold text-white text-lg block leading-tight">PitchMate <span className="text-indigo-400">AI</span></span>
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Pro Suite</span>
            </div>
          </Link>
        </div>
        <div className="px-4 py-6 flex-1 flex flex-col justify-between">
          <nav className="flex flex-col gap-1.5">
            <p className="px-3 text-[11px] font-semibold text-zinc-400 uppercase mb-2">Workspace</p>
            {nav.map(i => (
              <Link key={i.id} href={i.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${activeTab === i.id ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"}`}>
                <i.icon className={`w-4 h-4 ${activeTab === i.id ? "text-indigo-400" : "text-zinc-400"}`} />
                <span className="flex-1">{i.name}</span>
              </Link>
            ))}
          </nav>
          <div className="pt-4 border-t border-zinc-800">
            <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 mb-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-300 font-semibold text-sm shrink-0">
                {user?.displayName?.[0] || user?.email?.[0] || "U"}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-semibold text-zinc-200 truncate">{user?.displayName || "User"}</p>
                <p className="text-[11px] text-zinc-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl font-medium text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">{children}</main>
    </div>
  );
}
