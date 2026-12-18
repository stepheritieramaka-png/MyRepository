"use client"

import { useEffect, useState } from "react"
import { SaisieSidebar } from "@/components/saisie/saisie-sidebar"
import { usePathname, useRouter } from "next/navigation"

export default function SaisieLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const isLoginPage = pathname === "/saisie/login" || pathname === "/saisie/mot-de-passe-oublie"
  const [authorized, setAuthorized] = useState(isLoginPage)

  useEffect(() => {
    if (isLoginPage) return
    fetch("/api/auth/me")
      .then((r) => {
        if (!r.ok) {
          router.push(`/saisie/login?redirect=${encodeURIComponent(pathname)}`)
        } else {
          setAuthorized(true)
        }
      })
      .catch(() => router.push("/saisie/login"))
  }, [isLoginPage, pathname, router])

  if (isLoginPage) {
    return <div className="min-h-screen bg-muted/40">{children}</div>
  }

  if (!authorized) {
    return <div className="flex min-h-screen items-center justify-center bg-muted/40">Chargement...</div>
  }

  return (
    <div className="flex min-h-screen">
      <SaisieSidebar />
      <main className="flex-1 overflow-auto bg-background">{children}</main>
    </div>
  )
}
