"use client"

import { useState, useEffect, useMemo } from "react"
import { AlertTriangle, Send, CheckCircle, Clock, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const TYPE_MAP: Record<string, { label: string; color: string }> = {
  NOTE: { label: "Note", color: "bg-primary text-primary-foreground" },
  DECISION: { label: "Décision", color: "bg-secondary text-secondary-foreground" },
  DIPLOME: { label: "Diplôme", color: "bg-amber-500 text-white" },
  AUTRE: { label: "Autre", color: "bg-muted text-muted-foreground" },
}

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  EN_ATTENTE: { label: "Envoyé", color: "bg-muted text-muted-foreground", icon: Clock },
  EN_COURS: { label: "En cours", color: "bg-primary text-primary-foreground", icon: AlertTriangle },
  RESOLUE: { label: "Traité", color: "bg-green-600 text-white", icon: CheckCircle },
  REJETEE: { label: "Rejeté", color: "bg-destructive text-destructive-foreground", icon: AlertTriangle },
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR") : "-")

export default function SaisieErreursPage() {
  const [signalements, setSignalements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [newSignalement, setNewSignalement] = useState({
    matricule: "",
    codeVerification: "",
    type: "NOTE" as string,
    motif: "",
    description: "",
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")

  const load = () => {
    fetch("/api/reclamations?all=1")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setSignalements(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () =>
      signalements.filter(
        (s) =>
          !search ||
          `${s.candidat?.nom || ""} ${s.candidat?.prenom || ""}`.toLowerCase().includes(search.toLowerCase()) ||
          (s.candidat?.matricule || "").toLowerCase().includes(search.toLowerCase()) ||
          (s.motif || "").toLowerCase().includes(search.toLowerCase())
      ),
    [signalements, search]
  )

  const stats = useMemo(() => ({
    total: signalements.length,
    enCours: signalements.filter((s) => s.statut === "EN_COURS" || s.statut === "EN_ATTENTE").length,
    traites: signalements.filter((s) => s.statut === "RESOLUE").length,
  }), [signalements])

  const handleSubmit = async () => {
    if (!newSignalement.matricule || !newSignalement.codeVerification || !newSignalement.motif || !newSignalement.description) {
      setSubmitError("Veuillez remplir tous les champs.")
      return
    }
    setSubmitting(true)
    setSubmitError("")
    try {
      const res = await fetch("/api/reclamations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: newSignalement.type,
          motif: newSignalement.motif,
          description: newSignalement.description,
          matricule: newSignalement.matricule,
          codeVerification: newSignalement.codeVerification,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || "Erreur lors de l'envoi")
      } else {
        setDialogOpen(false)
        setNewSignalement({ matricule: "", codeVerification: "", type: "NOTE", motif: "", description: "" })
        load()
      }
    } catch {
      setSubmitError("Erreur réseau")
    } finally {
      setSubmitting(false)
    }
  }

  const typeBadge = (type: string) => {
    const t = TYPE_MAP[type] || TYPE_MAP.AUTRE
    return <Badge className={t.color}>{t.label}</Badge>
  }

  const statusBadge = (statut: string) => {
    const s = STATUS_MAP[statut] || STATUS_MAP.EN_ATTENTE
    const Icon = s.icon
    return (
      <Badge className={s.color}>
        <Icon className="mr-1 h-3 w-3" />
        {s.label}
      </Badge>
    )
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Signalement d'Erreurs</h1>
          <p className="mt-1 text-muted-foreground">Réclamations des candidats et signalements d'erreurs</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <AlertTriangle className="mr-2 h-4 w-4" />
              Nouveau Signalement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Signaler une erreur</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Matricule du candidat</Label>
                  <Input
                    placeholder="BAC2025000001"
                    value={newSignalement.matricule}
                    onChange={(e) => setNewSignalement({ ...newSignalement, matricule: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Code de vérification</Label>
                  <Input
                    placeholder="XXXX-XXXX-XXXX"
                    value={newSignalement.codeVerification}
                    onChange={(e) => setNewSignalement({ ...newSignalement, codeVerification: e.target.value.toUpperCase() })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Type d'erreur</Label>
                <Select
                  value={newSignalement.type}
                  onValueChange={(value) => setNewSignalement({ ...newSignalement, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NOTE">Note</SelectItem>
                    <SelectItem value="DECISION">Décision</SelectItem>
                    <SelectItem value="DIPLOME">Diplôme</SelectItem>
                    <SelectItem value="AUTRE">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Motif</Label>
                <Input
                  placeholder="Ex: Erreur de calcul de moyenne"
                  value={newSignalement.motif}
                  onChange={(e) => setNewSignalement({ ...newSignalement, motif: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description de l'erreur</Label>
                <Textarea
                  placeholder="Décrivez l'erreur constatée..."
                  value={newSignalement.description}
                  onChange={(e) => setNewSignalement({ ...newSignalement, description: e.target.value })}
                  rows={4}
                />
              </div>
              {submitError && <p className="text-sm text-destructive">{submitError}</p>}
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={submitting}>
                  <Send className="mr-2 h-4 w-4" />
                  {submitting ? "Envoi..." : "Envoyer"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total signalements</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.enCours}</p>
              <p className="text-xs text-muted-foreground">En cours</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-600/10 text-green-600">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.traites}</p>
              <p className="text-xs text-muted-foreground">Traités</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Rechercher un signalement</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Candidat ou matricule..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signalements List */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Historique des signalements</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Candidat</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Matricule</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Type</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Motif</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3 font-medium text-foreground">
                      {s.candidat ? `${s.candidat.nom} ${s.candidat.prenom}` : "-"}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">
                      {s.candidat?.matricule || "-"}
                    </td>
                    <td className="px-6 py-3">{typeBadge(s.type)}</td>
                    <td className="px-6 py-3 max-w-xs truncate text-muted-foreground">{s.motif}</td>
                    <td className="px-6 py-3">{statusBadge(s.statut)}</td>
                    <td className="px-6 py-3 text-muted-foreground">{fmtDate(s.date)}</td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                      Aucun signalement trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
