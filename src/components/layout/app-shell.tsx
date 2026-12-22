"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const navigation = [
  { href: "/dashboard", label: "Dashboard", code: "DB" },
  { href: "/students", label: "Students", code: "ST" },
  { href: "/fee-collection", label: "Fee collection", code: "FC" },
  { href: "/payments", label: "Payments & receipts", code: "PY" },
  { href: "/billing", label: "Monthly billing", code: "BL" },
  { href: "/reports", label: "Reports", code: "RP" },
  { href: "/settings", label: "Settings", code: "SE" },
];

export function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <div className="app-shell">
      {drawerOpen && (
        <button
          aria-label="Close navigation"
          className="drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <aside
        aria-label="Main navigation"
        className={`sidebar ${drawerOpen ? "sidebar-open" : ""}`}
      >
        <Link
          className="brand"
          href="/dashboard"
          onClick={() => setDrawerOpen(false)}
        >
          <span className="brand-mark">S</span>
          <span className="brand-copy">
            <strong>School Fee</strong>
            <small>Management system</small>
          </span>
        </Link>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="nav-list">
          {navigation.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`nav-link ${active ? "nav-link-active" : ""}`}
                href={item.href}
                key={item.href}
                onClick={() => setDrawerOpen(false)}
              >
                <span className="nav-code">{item.code}</span>
                <span>{item.label}</span>
                {active && <span className="nav-active-mark" />}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <span className="sidebar-bottom-mark">i</span>
          <div>
            <strong>Session workspace</strong>
            <small>No active session</small>
          </div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              aria-expanded={drawerOpen}
              aria-label="Open navigation"
              className="menu-button"
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <span className="breadcrumb-divider">/</span>
              <strong>
                {navigation.find((item) => item.href === pathname)?.label ??
                  "Overview"}
              </strong>
            </div>
          </div>
          <div className="topbar-right">
            <span className="session-chip">
              <span className="session-chip-dot" />
              No session selected
            </span>
            <span className="avatar" aria-label="Account not configured">
              —
            </span>
          </div>
        </header>
        <main className="content-area">{children}</main>
        <footer className="app-footer">
          <span>School Fee Management System</span>
          <span>Session-based records · INR</span>
        </footer>
      </div>
    </div>
  );
}
