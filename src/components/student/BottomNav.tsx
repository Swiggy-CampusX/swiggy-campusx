"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home", icon: "\u{1F3E0}" },
  { href: "/orders", label: "Orders", icon: "\u{1F9FE}" },
  { href: "/rewards", label: "Rewards", icon: "\u2B50" },
  { href: "/profile", label: "Profile", icon: "\u{1F464}" },
];

const hidden = ["/login", "/merchant", "/admin", "/delivery", "/api"];

function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/" || pathname.startsWith("/outlet")
    : pathname.startsWith(href);
}

// Phones: tab bar at the bottom of the screen
export default function BottomNav() {
  const pathname = usePathname();
  if (hidden.some((p) => pathname.startsWith(p))) return null;

  return (
    <div className="md:hidden">
      <div className="h-20" />
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-500/30 bg-background pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-xl">
          {tabs.map((tab) => {
            const active = isActive(pathname, tab.href);
            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 py-2 text-xs font-medium ${active ? "text-orange-500" : "opacity-60"}`}
                >
                  <span className="text-xl">{tab.icon}</span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

// Laptops: navigation bar at the top of the page
export function TopNav() {
  const pathname = usePathname();
  if (hidden.some((p) => pathname.startsWith(p))) return null;

  return (
    <header className="sticky top-0 z-50 hidden h-16 border-b border-gray-200 bg-white md:block">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-brand-dark">
          Swiggy CampusX
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-2">
            {tabs.map((tab) => {
              const active = isActive(pathname, tab.href);
              return (
                <li key={tab.href}>
                  <Link
                    href={tab.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-4 py-2 font-bold ${active ? "bg-orange-50 text-brand-dark" : "text-gray-600 hover:bg-surface"}`}
                  >
                    {tab.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
