import { Activity, LogOut, UserRound } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-clinic-50 text-clinic-700"
        : "text-slate-600 hover:bg-slate-50 hover:text-ink"
    }`;

  return (
    <main className="min-h-screen bg-[#f6f8f7] text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-clinic-600 text-white">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-semibold">KidneyCare</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/evaluate" className={navLinkClass}>
              Evaluate
            </NavLink>
            <NavLink to="/history" className={navLinkClass}>
              History
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-sm text-slate-600 sm:flex">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              <span>{user?.full_name}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <Outlet />
    </main>
  );
}
