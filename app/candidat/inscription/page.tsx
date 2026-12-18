"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GraduationCap, Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle, CheckCircle, Hash, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

export default function CandidatInscriptionPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    motDePasse: "",
    confirmerMotDePasse: "",
    matricule: "",
    codeVerification: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!formData.nom || !formData.prenom || !formData.email || !formData.telephone ||
        !formData.motDePasse || !formData.confirmerMotDePasse ||
        !formData.matricule || !formData.codeVerification) {
      setError("Veuillez remplir tous les champs obligatoires.")
      return
    }
    if (!formData.email.includes("@")) {
      setError("Email invalide.")
      return
    }
    if (formData.motDePasse.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.")
      return
    }
    if (formData.motDePasse !== formData.confirmerMotDePasse) {
      setError("Les mots de passe ne correspondent pas.")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/auth/candidat/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: formData.nom,
          prenom: formData.prenom,
          email: formData.email,
          telephone: formData.telephone,
          password: formData.motDePasse,
          matricule: formData.matricule,
          codeVerification: formData.codeVerification,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Inscription impossible.")
        setLoading(false)
        return
      }

      setSuccess("Inscription réussie ! Redirection vers la connexion...")
      setTimeout(() => {
        router.push("/candidat/login")
      }, 1500)
    } catch {
      setError("Erreur de connexion au serveur. Réessayez.")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
      <Card className="w-full max-w-lg border-border bg-card">
        <CardHeader className="space-y-2 text-center">
          <img
            src="/logo.png"
            alt="ExamNation Logo"
            className="mx-auto mb-4 h-16 w-auto"
          />
          <CardTitle className="text-2xl font-bold">Inscription Candidat</CardTitle>
          <CardDescription>
            Créez votre compte avec votre matricule et le code de vérification de votre relevé de résultats
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="mb-4 bg-secondary text-secondary-foreground">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="nom">Nom *</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="nom"
                    placeholder="RAKOTOARISOA"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="pl-9 bg-background"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="prenom">Prénom *</Label>
                <Input
                  id="prenom"
                  placeholder="Jean"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  className="bg-background"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="matricule">Matricule *</Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="matricule"
                    placeholder="BAC2025000001"
                    value={formData.matricule}
                    onChange={(e) => setFormData({ ...formData, matricule: e.target.value.toUpperCase() })}
                    className="pl-9 bg-background font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="codeVerification">Code de vérification *</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="codeVerification"
                    placeholder="XXXX-XXXX-XXXX"
                    value={formData.codeVerification}
                    onChange={(e) => setFormData({ ...formData, codeVerification: e.target.value.toUpperCase() })}
                    className="pl-9 bg-background font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="jean@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-9 bg-background"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="telephone">Téléphone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="telephone"
                  type="tel"
                  placeholder="+XX XX XXX XX XX"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  className="pl-9 bg-background"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="motDePasse">Mot de passe *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="motDePasse"
                  type={showPassword ? "text" : "password"}
                  placeholder="•••••••••"
                  value={formData.motDePasse}
                  onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
                  className="pl-9 bg-background"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Minimum 6 caractères</p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="confirmerMotDePasse">Confirmer le mot de passe *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirmerMotDePasse"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="•••••••••"
                  value={formData.confirmerMotDePasse}
                  onChange={(e) => setFormData({ ...formData, confirmerMotDePasse: e.target.value })}
                  className="pl-9 bg-background"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Inscription..." : "S'inscrire"}
            </Button>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Déjà inscrit ? </span>
              <Link href="/candidat/login" className="text-primary hover:underline">
                Se connecter
              </Link>
            </div>

            <div className="mt-4 text-center text-xs text-muted-foreground">
              <Link href="/" className="hover:underline">
                ← Retour à l'accueil
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
