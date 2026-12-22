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

export default function BottomNav() {
  const pathname = usePathname();
  if (hidden.some((p) => pathname.startsWith(p))) return null;

  return (
    <>
      <div className="h-20" />
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-500/30 bg-background pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-xl md:max-w-4xl">
          {tabs.map((tab) => {
            const active = tab.href === "/"
              ? pathname === "/" || pathname.startsWith("/outlet")
              : pathname.startsWith(tab.href);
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
    </>
  );
}