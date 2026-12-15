"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GraduationCap, Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
    typeCompte: "candidat",
    matricule: "",
    serie: "",
    lienParente: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!formData.nom || !formData.prenom || !formData.email || !formData.telephone) {
      setError("Veuillez remplir tous les champs obligatoires.")
      return
    }
    if (!formData.email.includes("@")) {
      setError("Email invalide.")
      return
    }
    if (!formData.motDePasse || !formData.confirmerMotDePasse) {
      setError("Veuillez remplir tous les champs.")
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
    if (formData.typeCompte === "candidat" && !formData.matricule) {
      setError("Veuillez saisir votre matricule.")
      return
    }
    if (formData.typeCompte === "candidat" && !formData.serie) {
      setError("Veuillez sélectionner votre série.")
      return
    }
    if (formData.typeCompte === "tuteur" && !formData.lienParente) {
      setError("Veuillez indiquer votre lien de parenté.")
      return
    }

    setLoading(true)

    // Simulation d'inscription
    setTimeout(() => {
      setLoading(false)
      setSuccess("Inscription réussie !")
      setTimeout(() => {
        router.push("/candidat/login")
      }, 1000)
    }, 1500)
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
            Créez votre compte pour accéder à vos résultats et services personnalisés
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
            <div className="flex flex-col gap-2">
              <Label htmlFor="typeCompte">Type de compte</Label>
              <Select value={formData.typeCompte} onValueChange={(v) => setFormData({ ...formData, typeCompte: v })}>
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="candidat">Candidat</SelectItem>
                  <SelectItem value="tuteur">Tuteur (Parent)</SelectItem>
                </SelectContent>
              </Select>
            </div>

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
              <Label htmlFor="telephone">Téléphone *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="telephone"
                  type="tel"
                  placeholder="+261 34 XX XXX XX"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  className="pl-9 bg-background"
                />
              </div>
            </div>

            {formData.typeCompte === "candidat" && (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="matricule">Matricule *</Label>
                  <Input
                    id="matricule"
                    placeholder="2025-BAC-A-001"
                    value={formData.matricule}
                    onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                    className="bg-background font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Ex: 2025-BAC-A-001 pour le BAC série A
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="serie">Série (pour BAC uniquement) *</Label>
                  <Select value={formData.serie} onValueChange={(v) => setFormData({ ...formData, serie: v })}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Sélectionnez votre série" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Série A (Littéraire)</SelectItem>
                      <SelectItem value="A4">Série A4 (Littéraire - Mathématiques)</SelectItem>
                      <SelectItem value="B">Série B (Économique)</SelectItem>
                      <SelectItem value="C">Série C (Scientifique)</SelectItem>
                      <SelectItem value="D">Série D (Scientifique - SVT)</SelectItem>
                      <SelectItem value="S">Série S (Scientifique)</SelectItem>
                      <SelectItem value="G1">Série G1 (Gestion - Comptabilité)</SelectItem>
                      <SelectItem value="G2">Série G2 (Gestion - Management)</SelectItem>
                      <SelectItem value="G3">Série G3 (Gestion - Informatique)</SelectItem>
                      <SelectItem value="GE">Série GE (Gestion - Enseignement)</SelectItem>
                      <SelectItem value="GM">Série GM (Gestion - Marketing)</SelectItem>
                      <SelectItem value="GC">Série GC (Gestion - Commerce)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {formData.typeCompte === "tuteur" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="lienParente">Lien de parenté *</Label>
                <Select value={formData.lienParente} onValueChange={(v) => setFormData({ ...formData, lienParente: v })}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Sélectionnez votre lien" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pere">Père</SelectItem>
                    <SelectItem value="mere">Mère</SelectItem>
                    <SelectItem value="tuteur">Tuteur légal</SelectItem>
                    <SelectItem value="grand_parent">Grand-parent</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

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
