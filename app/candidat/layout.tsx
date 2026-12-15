"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function CandidatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isAuthPage = pathname === "/candidat/login" || pathname === "/candidat/inscription"

  if (isAuthPage) {
    return <>{children}</>
  }

  const router = useRouter()
  const [user] = useState({
    nom: "RAKOTOARISOA",
    prenom: "Jean",
    email: "jean@example.com",
    matricule: "2025-BAC-A-001",
    serie: "A",
  })

  const handleLogout = () => {
    if (confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
      router.push("/candidat/login")
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card">
        <div className="flex h-full flex-col">
          <div className="p-6 border-b border-border">
            <img src="/logo.png" alt="ExamNation" className="h-8 w-auto mb-4" />
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{user.prenom} {user.nom}</p>
                <p className="text-xs text-muted-foreground">{user.matricule}</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <Link href="/candidat">
              <Button variant="ghost" className="w-full justify-start">
                Tableau de bord
              </Button>
            </Link>
            <Link href="/candidat/resultats">
              <Button variant="ghost" className="w-full justify-start">
                Mes Résultats
              </Button>
            </Link>
            <Link href="/candidat/diplomes">
              <Button variant="ghost" className="w-full justify-start">
                Diplômes
              </Button>
            </Link>
            <Link href="/candidat/reclamations">
              <Button variant="ghost" className="w-full justify-start">
                Réclamations
              </Button>
            </Link>
            <Link href="/candidat/notifications">
              <Button variant="ghost" className="w-full justify-start">
                Notifications
              </Button>
            </Link>
          </nav>
          <div className="p-4 border-t border-border">
            <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">{children}</main>
    </div>
  )
}
