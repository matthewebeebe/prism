"use client";

import dynamic from "next/dynamic";
import { ReactNode } from "react";

const AuthProvider = dynamic(
  () => import("@/components/auth/AuthProvider").then((m) => m.AuthProvider),
  { ssr: false }
);

export function ClientAuthProvider({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
