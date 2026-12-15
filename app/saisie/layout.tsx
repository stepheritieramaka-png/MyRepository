"use client"

import { SaisieSidebar } from "@/components/saisie/saisie-sidebar"
import { usePathname } from "next/navigation"

export default function SaisieLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLoginPage = pathname === "/saisie/login"

  if (isLoginPage) {
    return <div className="min-h-screen bg-muted/40">{children}</div>
  }

  return (
    <div className="flex min-h-screen">
      <SaisieSidebar />
      <main className="flex-1 overflow-auto bg-background">{children}</main>
    </div>
  )
}
