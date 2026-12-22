import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import BottomNav, { TopNav } from "@/components/student/BottomNav";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Swiggy CampusX", template: "%s \u00B7 Swiggy CampusX" },
  description: "Campus food discovery and preordering",
};

export const viewport: Viewport = { themeColor: "#fc8019" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col"><TopNav />{children}<BottomNav /></body>
    </html>
  );
}