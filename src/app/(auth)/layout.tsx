import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in | Next Base",
  description: "Sign in or create your account with Next Base.",
};

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getCurrentSession();

  if (session) {
    redirect("/dashboard");
  }

  return children;
}
