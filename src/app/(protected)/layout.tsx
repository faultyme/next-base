import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Dashboard | Next Base",
};

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/");
  }

  return children;
}
