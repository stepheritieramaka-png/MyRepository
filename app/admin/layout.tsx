"use client"

import { useEffect, useState } from "react"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { usePathname, useRouter } from "next/navigation"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const isLoginPage = pathname === "/admin/login" || pathname === "/admin/mot-de-passe-oublie"
  const [authorized, setAuthorized] = useState(isLoginPage)

  useEffect(() => {
    if (isLoginPage) return
    fetch("/api/auth/me")
      .then((r) => {
        if (!r.ok) {
          router.push(`/admin/login?redirect=${encodeURIComponent(pathname)}`)
        } else {
          setAuthorized(true)
        }
      })
      .catch(() => router.push("/admin/login"))
  }, [isLoginPage, pathname, router])

  if (isLoginPage) {
    return <div className="min-h-screen bg-muted/40">{children}</div>
  }

  if (!authorized) {
    return <div className="flex min-h-screen items-center justify-center bg-muted/40">Chargement...</div>
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-auto bg-background">{children}</main>
    </div>
  )
}
