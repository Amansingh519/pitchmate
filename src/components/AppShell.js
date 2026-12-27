"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Mic,
  Presentation,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Resume Checker", href: "/resume-checker", icon: FileText },
  { label: "Mock Interview", href: "/mock-interview", icon: Mic },
  { label: "PPT Generator", href: "/ppt-generator", icon: Presentation },
];

export default function AppShell({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, router, user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        <LoaderCircle className="mr-3 h-5 w-5 animate-spin text-indigo-400" />
        Checking your session...
      </div>
    );
  }

  if (!user) return null;

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError("Could not sign out. Please try again.");
    }
  }

  function links(onNavigate) {
    return navigation.map(({ label, href, icon: Icon }) => {
      const active = pathname === href;
      return (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
            active
              ? "border border-violet-300/20 bg-gradient-to-r from-violet-500/20 to-cyan-500/10 text-violet-100 shadow-[0_0_24px_rgba(124,58,237,0.12)]"
              : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      );
    });
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#070514] via-[#0b0821] to-[#04030a] text-white md:flex">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <span className="absolute -left-24 top-12 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
        <span className="absolute right-0 top-20 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />
        <span className="absolute bottom-[-8rem] left-1/3 h-80 w-80 rounded-full bg-orange-500/10 blur-[120px]" />
      </div>
      <aside className="glass-surface relative z-10 hidden w-64 shrink-0 rounded-r-3xl border-l-0 border-y-0 bg-white/[0.035] md:fixed md:inset-y-0 md:flex md:flex-col">
        <Link href="/dashboard" className="flex h-20 items-center gap-3 border-b border-white/[0.08] px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-indigo-400/30 to-violet-500/20 text-violet-200 shadow-[0_0_24px_rgba(124,58,237,0.28)]">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold">PitchMate <span className="bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">AI</span></span>
        </Link>
        <nav className="relative flex-1 space-y-1 px-4 py-6">{links()}</nav>
        <div className="border-t border-white/[0.08] p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-indigo-400/20 bg-indigo-500/10 text-xs font-semibold text-indigo-200">
              {(user.displayName || user.email || "U").slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium text-zinc-300">{user.displayName || "PitchMate member"}</span>
              <span className="block truncate text-[11px] text-zinc-500">{user.email}</span>
            </span>
          </div>
          {logoutError && <p role="alert" className="mb-2 text-xs text-rose-400">{logoutError}</p>}
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-300">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="relative z-10 min-w-0 flex-1 md:ml-64">
        <header className="glass-surface sticky top-0 z-30 flex h-16 items-center justify-between rounded-none border-x-0 border-t-0 bg-[#090719]/65 px-4 backdrop-blur-2xl md:px-8">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold md:hidden">
            <Sparkles className="h-5 w-5 text-indigo-400" /> PitchMate AI
          </Link>
          <div className="hidden text-sm text-zinc-400 md:block">Your AI career workspace</div>
          <button
            type="button"
            className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-900 md:hidden"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="ml-auto mr-2 flex min-w-0 items-center gap-2 md:ml-0 md:mr-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-indigo-400/20 bg-indigo-500/10 text-xs font-semibold text-indigo-200">
              {(user.displayName || user.email || "U").slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden max-w-48 truncate text-sm text-zinc-400 sm:block">{user.displayName || user.email}</span>
          </div>
        </header>

        {menuOpen && (
          <div className="glass-surface fixed inset-x-0 top-16 z-20 rounded-none border-x-0 border-t-0 bg-[#090719]/95 p-4 md:hidden">
            <nav className="space-y-1">{links(() => setMenuOpen(false))}</nav>
            {logoutError && <p role="alert" className="mt-3 text-sm text-rose-400">{logoutError}</p>}
            <button onClick={handleLogout} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-300">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        )}
        <main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
