"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? (user.role === "user" ? "/career" : "/dashboard") : "/login");
  }, [loading, user, router]);

  return (
    <div className="relative z-10 grid min-h-screen place-items-center text-muted">
      Opening HireFlow…
    </div>
  );
}
