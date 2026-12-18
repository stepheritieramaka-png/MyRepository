"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { GraduationCap, Hash, KeyRound, Eye, EyeOff, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

function CandidatLoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/candidat"
  const [matricule, setMatricule] = useState("")
  const [codeVerification, setCodeVerification] = useState("")
  const [showCode, setShowCode] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/candidat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matricule, codeVerification }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Identifiants invalides. Veuillez réessayer.")
        setLoading(false)
        return
      }

      router.push(redirect.startsWith("/candidat") ? redirect : "/candidat")
      router.refresh()
    } catch {
      setError("Erreur de connexion au serveur. Réessayez.")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="space-y-2 text-center">
          <img
            src="/logo.png"
            alt="ExamNation Logo"
            className="mx-auto mb-4 h-16 w-auto"
          />
          <CardTitle className="text-2xl font-bold">Espace Candidat</CardTitle>
          <CardDescription>
            Connectez-vous avec votre matricule et votre code de vérification pour accéder à vos résultats
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="matricule">Numéro de matricule</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="matricule"
                  placeholder="Ex: BAC2025000001"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value.toUpperCase())}
                  className="pl-9 bg-background font-mono"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="code">Code de vérification</Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="code"
                  type={showCode ? "text" : "password"}
                  placeholder="XXXX-XXXX-XXXX"
                  value={codeVerification}
                  onChange={(e) => setCodeVerification(e.target.value.toUpperCase())}
                  className="pl-9 pr-9 bg-background font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCode(!showCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Le code de vérification figure sur votre relevé de résultats.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-border bg-muted/50 p-3 text-center text-xs text-muted-foreground">
            <strong>Démo :</strong> matricule BAC2025000001 + code de vérification affiché sur la page de résultats
          </div>

          <div className="mt-4 text-center text-xs text-muted-foreground">
            <Link href="/" className="hover:underline">
              ← Retour à l'accueil
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CandidatLoginPage() {
  return (
    <Suspense>
      <CandidatLoginForm />
    </Suspense>
  )
}
