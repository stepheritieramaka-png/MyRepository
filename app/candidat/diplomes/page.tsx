"use client"

import { useState, useEffect, useMemo } from "react"
import { Plus, Search, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  EN_TRAITEMENT: "En traitement",
  PRET: "Prêt",
  LIVRE: "Livré",
  ANNULEE: "Annulée",
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR") : "-")

export default function CandidatDiplomesPage() {
  const [diplomes, setDiplomes] = useState<any[]>([])
  const [admisResults, setAdmisResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [addDiplomaOpen, setAddDiplomaOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [formData, setFormData] = useState({
    resultId: "",
    adresse: "",
    ville: "",
    codePostal: "",
    telephone: "",
  })

  const load = () => {
    fetch("/api/candidat")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.candidat) {
          setDiplomes(data.candidat.demandeDiplomes || [])
          setAdmisResults(
            (data.candidat.resultats || []).filter((r: any) => r.decision === "ADMIS" && r.exam?.published)
          )
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filteredDiplomas = diplomes.filter((d) => {
    const matchSearch =
      !search ||
      (d.exam?.type || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.codeSuivi || "").toLowerCase().includes(search.toLowerCase())
    const statusFr = STATUS_LABELS[d.status] || d.status
    const matchStatus = filterStatus === "all" || statusFr === filterStatus || d.status === filterStatus
    return matchSearch && matchStatus
  })

  const selectedResult = useMemo(
    () => admisResults.find((r) => r.id === formData.resultId),
    [admisResults, formData.resultId]
  )

  const handleSubmit = async () => {
    if (!formData.resultId || !formData.adresse || !formData.ville || !formData.telephone) {
      setSubmitError("Veuillez sélectionner un examen et remplir adresse, ville et téléphone.")
      return
    }
    setSubmitting(true)
    setSubmitError("")
    try {
      const res = await fetch("/api/diplomes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: selectedResult.exam.id,
          resultId: selectedResult.id,
          adresseLivraison: formData.adresse,
          ville: formData.ville,
          codePostal: formData.codePostal,
          telephone: formData.telephone,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || "Erreur lors de l'envoi")
      } else {
        setAddDiplomaOpen(false)
        setFormData({ resultId: "", adresse: "", ville: "", codePostal: "", telephone: "" })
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
          <h1 className="text-2xl font-bold text-foreground">Diplômes</h1>
          <p className="text-muted-foreground">Gérez vos demandes de diplômes</p>
        </div>
        <Dialog open={addDiplomaOpen} onOpenChange={setAddDiplomaOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle Demande
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Demander un Diplôme</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex flex-col gap-2">
                <Label>Examen admis</Label>
                <Select value={formData.resultId} onValueChange={(v) => setFormData({ ...formData, resultId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez un examen" />
                  </SelectTrigger>
                  <SelectContent>
                    {admisResults.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.exam?.type} {r.exam?.year} — moyenne {r.moyenne?.toFixed(2)}
                      </SelectItem>
                    ))}
                    {admisResults.length === 0 && (
                      <SelectItem value="none" disabled>Aucun examen admis publié</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Adresse de livraison</Label>
                <Input
                  placeholder="Votre adresse complète"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Ville</Label>
                  <Input
                    placeholder="Votre ville"
                    value={formData.ville}
                    onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Code Postal</Label>
                  <Input
                    placeholder="Code postal"
                    value={formData.codePostal}
                    onChange={(e) => setFormData({ ...formData, codePostal: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Téléphone</Label>
                <Input
                  placeholder="+XX XX XXX XX XX"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                />
              </div>
              {submitError && (
                <p className="text-sm text-destructive">{submitError}</p>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAddDiplomaOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? "Envoi..." : "Envoyer la demande"}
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
                placeholder="Examen, code de suivi..."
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
                <SelectItem value="En attente">En attente</SelectItem>
                <SelectItem value="En traitement">En traitement</SelectItem>
                <SelectItem value="Prêt">Prêt</SelectItem>
                <SelectItem value="Livré">Livré</SelectItem>
                <SelectItem value="Annulée">Annulée</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Diplomas Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Demandes de Diplôme</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Examen</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Code de Suivi</TableHead>
                <TableHead>Livraison</TableHead>
                <TableHead>Date Demande</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDiplomas.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.exam?.type} {d.exam?.year}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{STATUS_LABELS[d.status] || d.status}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{d.codeSuivi}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {d.ville}{d.dateLivraison ? ` — ${fmtDate(d.dateLivraison)}` : ""}
                  </TableCell>
                  <TableCell>{fmtDate(d.dateDemande)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                      <FileText className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredDiplomas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                    Aucune demande de diplôme trouvée.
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
