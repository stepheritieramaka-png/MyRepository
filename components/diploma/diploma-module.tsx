"use client"

import { useState, useEffect } from "react"
import { FileText, Search, Send, CheckCircle, Clock, Truck, Package, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

const STATUS_STEPS = ["EN_ATTENTE", "EN_TRAITEMENT", "PRET", "LIVRE"]
const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  EN_TRAITEMENT: "En traitement",
  PRET: "Prêt",
  LIVRE: "Livré",
  ANNULEE: "Annulée",
}

function getStatusBadge(status: string) {
  switch (status) {
    case "EN_ATTENTE":
      return <Badge variant="outline" className="border-accent text-accent"><Clock className="mr-1 h-3 w-3" />En attente</Badge>
    case "EN_TRAITEMENT":
      return <Badge className="bg-primary text-primary-foreground"><Package className="mr-1 h-3 w-3" />En traitement</Badge>
    case "PRET":
      return <Badge className="bg-secondary text-secondary-foreground"><CheckCircle className="mr-1 h-3 w-3" />Prêt</Badge>
    case "LIVRE":
      return <Badge variant="outline" className="border-muted-foreground text-muted-foreground"><Truck className="mr-1 h-3 w-3" />Livré</Badge>
    default:
      return <Badge variant="outline">{STATUS_LABELS[status] || status}</Badge>
  }
}

function getStatusStep(status: string) {
  const idx = STATUS_STEPS.indexOf(status)
  return idx === -1 ? 0 : idx + 1
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR") : "-")

export function DiplomaModule() {
  const [activeTab, setActiveTab] = useState("demande")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [codeSuivi, setCodeSuivi] = useState("")
  const [trackingCode, setTrackingCode] = useState("")
  const [tracked, setTracked] = useState<any>(null)
  const [trackedError, setTrackedError] = useState("")
  const [exams, setExams] = useState<any[]>([])

  const [form, setForm] = useState({
    matricule: "",
    codeVerification: "",
    examType: "",
    year: "",
    telephone: "",
    adresse: "",
    ville: "",
    codePostal: "",
    motif: "",
  })

  useEffect(() => {
    fetch("/api/exams")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setExams(data.filter((e) => e.session === "NORMALE")))
      .catch(() => {})
  }, [])

  const years = [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError("")
    setSubmitting(true)
    try {
      const exam = exams.find((x) => x.type === form.examType && String(x.year) === form.year)
      const res = await fetch("/api/diplomes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matricule: form.matricule,
          codeVerification: form.codeVerification,
          examId: exam?.id,
          adresseLivraison: form.adresse,
          ville: form.ville,
          codePostal: form.codePostal,
          telephone: form.telephone,
          documents: form.motif ? [form.motif] : [],
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || "Erreur lors de l'envoi")
      } else {
        setCodeSuivi(data.codeSuivi || "")
        setSubmitted(true)
      }
    } catch {
      setSubmitError("Erreur réseau")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault()
    setTracked(null)
    setTrackedError("")
    if (!trackingCode.trim()) return
    try {
      const res = await fetch(`/api/diplomes?codeSuivi=${encodeURIComponent(trackingCode.trim())}`)
      const data = await res.json()
      if (!res.ok) {
        setTrackedError(data.error || "Demande non trouvée")
      } else {
        setTracked(data)
      }
    } catch {
      setTrackedError("Erreur réseau")
    }
  }

  return (
    <section className="bg-background px-4 py-12 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8 grid w-full grid-cols-2">
            <TabsTrigger value="demande" className="gap-2">
              <FileText className="h-4 w-4" />
              Nouvelle Demande
            </TabsTrigger>
            <TabsTrigger value="suivi" className="gap-2">
              <Search className="h-4 w-4" />
              Suivi de Dossier
            </TabsTrigger>
          </TabsList>

          <TabsContent value="demande">
            {submitted ? (
              <Card className="border-secondary/30 bg-secondary/5">
                <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                  <CheckCircle className="h-16 w-16 text-secondary" />
                  <h3 className="text-2xl font-bold text-foreground">Demande soumise avec succès</h3>
                  <p className="max-w-md text-muted-foreground">
                    Votre demande a été enregistrée. Conservez votre code de suivi pour suivre l'avancement.
                  </p>
                  {codeSuivi && (
                    <p className="font-mono text-sm text-foreground">
                      Code de suivi : <strong>{codeSuivi}</strong>
                    </p>
                  )}
                  <Button variant="outline" onClick={() => { setSubmitted(false); setActiveTab("suivi") }}>
                    Suivre ma demande
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border bg-card">
                <CardHeader className="border-b border-border px-6 py-4">
                  <CardTitle className="text-lg">Formulaire de Demande de Diplôme</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-matricule">Numéro de Matricule</Label>
                        <Input id="d-matricule" placeholder="BAC2025000001" required className="bg-background"
                          value={form.matricule} onChange={(e) => setForm({ ...form, matricule: e.target.value.toUpperCase() })} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-code">Code de vérification</Label>
                        <Input id="d-code" placeholder="XXXX-XXXX-XXXX" required className="bg-background font-mono"
                          value={form.codeVerification} onChange={(e) => setForm({ ...form, codeVerification: e.target.value.toUpperCase() })} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-exam">Type d{"'"}examen</Label>
                        <Select required value={form.examType} onValueChange={(v) => setForm({ ...form, examType: v })}>
                          <SelectTrigger id="d-exam" className="bg-background">
                            <SelectValue placeholder="Sélectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            {[...new Set(exams.map((e) => e.type))].map((t) => (
                              <SelectItem key={t} value={t}>{t === "CONCOURS" ? "Concours" : t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-session">Session (année)</Label>
                        <Select required value={form.year} onValueChange={(v) => setForm({ ...form, year: v })}>
                          <SelectTrigger id="d-session" className="bg-background">
                            <SelectValue placeholder="Année" />
                          </SelectTrigger>
                          <SelectContent>
                            {years.map((y) => (
                              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-adresse">Adresse de livraison</Label>
                        <Input id="d-adresse" placeholder="Votre adresse complète" required className="bg-background"
                          value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-ville">Ville</Label>
                        <Input id="d-ville" placeholder="Votre ville" required className="bg-background"
                          value={form.ville} onChange={(e) => setForm({ ...form, ville: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-cp">Code postal</Label>
                        <Input id="d-cp" placeholder="Code postal" className="bg-background"
                          value={form.codePostal} onChange={(e) => setForm({ ...form, codePostal: e.target.value })} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="d-phone">Numéro de Téléphone</Label>
                        <Input id="d-phone" type="tel" placeholder="+XX XX XXX XX XX" required className="bg-background"
                          value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="d-motif">Motif de la demande (optionnel)</Label>
                      <Textarea id="d-motif" placeholder="Décrivez le motif de votre demande..." className="bg-background" rows={3}
                        value={form.motif} onChange={(e) => setForm({ ...form, motif: e.target.value })} />
                    </div>

                    <div className="rounded-lg border border-border bg-muted/50 p-4">
                      <p className="text-sm text-muted-foreground">
                        <strong>Pièces à fournir :</strong> Copie de la carte d{"'"}identité nationale, Reçu de paiement (le cas échéant), Photo d{"'"}identité récente.
                      </p>
                    </div>

                    {submitError && (
                      <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3">
                        <AlertCircle className="h-5 w-5 text-destructive" />
                        <p className="text-sm text-destructive">{submitError}</p>
                      </div>
                    )}

                    <Button type="submit" size="lg" className="self-start" disabled={submitting}>
                      <Send className="mr-2 h-4 w-4" />
                      {submitting ? "Envoi..." : "Soumettre la Demande"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="suivi">
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="text-lg">Suivi de Demande</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleTrack} className="mb-6 flex gap-3">
                  <Input
                    placeholder="Entrez votre code de suivi (ex: DR-XXXX-XXXX)"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                    required
                    className="bg-background font-mono"
                  />
                  <Button type="submit">
                    <Search className="mr-2 h-4 w-4" />
                    Rechercher
                  </Button>
                </form>

                {trackedError && (
                  <div className="mb-4 flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <p className="text-sm text-foreground">{trackedError}</p>
                  </div>
                )}

                {tracked && (
                  <Card className="border-border">
                    <CardContent className="p-6">
                      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-lg font-semibold text-foreground">
                            {tracked.candidat?.prenom} {tracked.candidat?.nom}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {tracked.exam?.type} {tracked.exam?.year} — {tracked.exam?.nom}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Demande du {fmtDate(tracked.dateDemande)} — Livraison : {tracked.ville}
                          </p>
                        </div>
                        {getStatusBadge(tracked.status)}
                      </div>

                      <div className="mt-6">
                        <div className="flex items-center justify-between">
                          {["En attente", "En traitement", "Prêt", "Livré"].map((step, idx) => {
                            const currentStep = getStatusStep(tracked.status)
                            const isActive = idx + 1 <= currentStep
                            return (
                              <div key={step} className="flex flex-1 flex-col items-center gap-2">
                                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                                  isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground"
                                }`}>
                                  {idx + 1}
                                </div>
                                <span className={`text-center text-xs ${isActive ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                                  {step}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                        <div className="relative mx-4 mt-[-28px] mb-6">
                          <div className="h-0.5 bg-muted" />
                          <div
                            className="absolute left-0 top-0 h-0.5 bg-primary transition-all"
                            style={{ width: `${((getStatusStep(tracked.status) - 1) / 3) * 100}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}
