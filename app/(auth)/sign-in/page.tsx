import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Sign in · La Safari Hotel" };

export default function Page() {
  return (
    <Suspense>
      <AuthForm initial="sign-in" />
    </Suspense>
  );
}
