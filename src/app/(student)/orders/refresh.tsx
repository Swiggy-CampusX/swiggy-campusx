"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// reload order statuses every 5 seconds
export default function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
