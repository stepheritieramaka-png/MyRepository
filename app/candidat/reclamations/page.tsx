"use client"

import { useState, useEffect, useMemo } from "react"
import { Plus, Search, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "Envoyé",
  EN_COURS: "En cours",
  RESOLUE: "Traité",
  REJETEE: "Rejeté",
}

const TYPE_LABELS: Record<string, string> = {
  NOTE: "Note",
  DECISION: "Décision",
  DIPLOME: "Diplôme",
  AUTRE: "Autre",
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR") : "-")

export default function CandidatReclamationsPage() {
  const [reclamations, setReclamations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [addReclamationOpen, setAddReclamationOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [formData, setFormData] = useState({
    type: "",
    motif: "",
    description: "",
  })

  const load = () => {
    fetch("/api/reclamations")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setReclamations(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filteredReclamations = useMemo(
    () =>
      reclamations.filter((r) => {
        const matchSearch =
          !search ||
          (TYPE_LABELS[r.type] || r.type || "").toLowerCase().includes(search.toLowerCase()) ||
          (r.motif || "").toLowerCase().includes(search.toLowerCase())
        const statusFr = STATUS_LABELS[r.statut] || r.statut
        const matchStatus = filterStatus === "all" || statusFr === filterStatus || r.statut === filterStatus
        return matchSearch && matchStatus
      }),
    [reclamations, search, filterStatus]
  )

  const handleSubmit = async () => {
    if (!formData.type || !formData.motif.trim() || !formData.description.trim()) {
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
          type: formData.type,
          motif: formData.motif,
          description: formData.description,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || "Erreur lors de l'envoi")
      } else {
        setAddReclamationOpen(false)
        setFormData({ type: "", motif: "", description: "" })
        load()
      }
    } catch {
      setSubmitError("Erreur réseau")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Réclamations</h1>
          <p className="text-muted-foreground">Signalez des erreurs sur vos résultats</p>
        </div>
        <Dialog open={addReclamationOpen} onOpenChange={setAddReclamationOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle Réclamation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Signaler une Erreur</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex flex-col gap-2">
                <Label>Type de réclamation</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NOTE">Note</SelectItem>
                    <SelectItem value="DECISION">Décision</SelectItem>
                    <SelectItem value="DIPLOME">Diplôme</SelectItem>
                    <SelectItem value="AUTRE">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Motif</Label>
                <Input
                  placeholder="Ex: Erreur de calcul de moyenne"
                  value={formData.motif}
                  onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Décrivez l'erreur en détail..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              {submitError && (
                <p className="text-sm text-destructive">{submitError}</p>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAddReclamationOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? "Envoi..." : "Envoyer la réclamation"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-sm">Rechercher</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Type, motif..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm">Statut</label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="Envoyé">Envoyé</SelectItem>
                <SelectItem value="En cours">En cours</SelectItem>
                <SelectItem value="Traité">Traité</SelectItem>
                <SelectItem value="Rejeté">Rejeté</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reclamations Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Historique des Réclamations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Motif</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date Demande</TableHead>
                <TableHead>Réponse</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReclamations.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{TYPE_LABELS[r.type] || r.type}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{r.motif}</TableCell>
                  <TableCell>
                    <Badge className={r.statut === "RESOLUE" ? "bg-secondary text-secondary-foreground" : "bg-muted"}>
                      {STATUS_LABELS[r.statut] || r.statut}
                    </Badge>
                  </TableCell>
                  <TableCell>{fmtDate(r.date)}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {r.reponse || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                      <AlertTriangle className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredReclamations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                    Aucune réclamation trouvée.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
