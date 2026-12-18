"use client"

import { useState, useEffect, useCallback } from "react"
import { CheckCircle, Clock, Package, Truck, Search, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface DiplomeRow {
  id: string
  codeSuivi: string
  matricule: string
  nom: string
  prenom: string
  examType: string
  session: number
  status: "En attente" | "En traitement" | "Prêt" | "Livré" | "Annulée"
  statusDb: string
  dateRequest: string
}

const STATUS_TO_DB: Record<string, string> = {
  "En attente": "EN_ATTENTE",
  "En traitement": "EN_TRAITEMENT",
  "Prêt": "PRET",
  "Livré": "LIVRE",
  "Annulée": "ANNULEE",
}

const STATUS_FROM_DB: Record<string, DiplomeRow["status"]> = {
  EN_ATTENTE: "En attente",
  EN_TRAITEMENT: "En traitement",
  PRET: "Prêt",
  LIVRE: "Livré",
  ANNULEE: "Annulée",
}

const NEXT_STATUS: Record<string, string> = {
  EN_ATTENTE: "EN_TRAITEMENT",
  EN_TRAITEMENT: "PRET",
  PRET: "LIVRE",
}

function getStatusBadge(status: DiplomeRow["status"]) {
  switch (status) {
    case "En attente":
      return <Badge variant="outline" className="border-amber-500 text-amber-600"><Clock className="mr-1 h-3 w-3" />{status}</Badge>
    case "En traitement":
      return <Badge className="bg-primary text-primary-foreground"><Package className="mr-1 h-3 w-3" />{status}</Badge>
    case "Prêt":
      return <Badge className="bg-secondary text-secondary-foreground"><CheckCircle className="mr-1 h-3 w-3" />{status}</Badge>
    case "Livré":
      return <Badge variant="outline" className="border-muted-foreground text-muted-foreground"><Truck className="mr-1 h-3 w-3" />{status}</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default function AdminDiplomesPage() {
  const [rows, setRows] = useState<DiplomeRow[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/diplomes?all=1")
      const data = res.ok ? await res.json() : []
      setRows(
        (Array.isArray(data) ? data : []).map((d: any) => ({
          id: d.id,
          codeSuivi: d.codeSuivi,
          matricule: d.candidat?.matricule || "-",
          nom: d.candidat?.nom || "",
          prenom: d.candidat?.prenom || "",
          examType: d.exam?.type || "-",
          session: d.exam?.year || 0,
          status: STATUS_FROM_DB[d.status] || "En attente",
          statusDb: d.status,
          dateRequest: d.dateDemande ? new Date(d.dateDemande).toLocaleDateString("fr-FR") : "-",
        }))
      )
    } catch {
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const advanceStatus = async (row: DiplomeRow) => {
    const next = NEXT_STATUS[row.statusDb]
    if (!next) return
    const res = await fetch(`/api/diplomes/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    })
    if (res.ok) load()
    else alert("Erreur lors de la mise à jour du statut")
  }

  const filtered = rows.filter((r) => {
    const matchStatus = statusFilter === "all" || STATUS_TO_DB[r.status] === statusFilter || r.status === statusFilter
    const matchSearch =
      !search ||
      r.nom.toLowerCase().includes(search.toLowerCase()) ||
      r.prenom.toLowerCase().includes(search.toLowerCase()) ||
      r.matricule.toLowerCase().includes(search.toLowerCase()) ||
      r.codeSuivi.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  const counts = {
    total: rows.length,
    attente: rows.filter((r) => r.statusDb === "EN_ATTENTE").length,
    traitement: rows.filter((r) => r.statusDb === "EN_TRAITEMENT").length,
    pret: rows.filter((r) => r.statusDb === "PRET").length,
    livre: rows.filter((r) => r.statusDb === "LIVRE").length,
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Demandes de Diplomes</h1>
        <p className="mt-1 text-muted-foreground">Gerez et suivez toutes les demandes de diplomes</p>
      </div>

      {/* Stats Row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{counts.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{counts.attente}</p>
            <p className="text-xs text-muted-foreground">En attente</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{counts.traitement}</p>
            <p className="text-xs text-muted-foreground">En traitement</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-secondary">{counts.pret}</p>
            <p className="text-xs text-muted-foreground">Prets</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-muted-foreground">{counts.livre}</p>
            <p className="text-xs text-muted-foreground">Livres</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Statut</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="EN_ATTENTE">En attente</SelectItem>
                <SelectItem value="EN_TRAITEMENT">En traitement</SelectItem>
                <SelectItem value="PRET">Pret</SelectItem>
                <SelectItem value="LIVRE">Livre</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm">Rechercher</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Nom, prenom ou matricule..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Liste des Demandes</CardTitle>
            <Badge variant="outline">{filtered.length} demandes</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Code suivi</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Candidat</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Matricule</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Examen</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date demande</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((req) => (
                  <tr key={req.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{req.codeSuivi}</td>
                    <td className="px-6 py-3 font-medium text-foreground">{req.prenom} {req.nom}</td>
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{req.matricule}</td>
                    <td className="px-6 py-3 text-muted-foreground">{req.examType} {req.session}</td>
                    <td className="px-6 py-3 text-muted-foreground">{req.dateRequest}</td>
                    <td className="px-6 py-3">{getStatusBadge(req.status)}</td>
                    <td className="px-6 py-3 text-right">
                      {NEXT_STATUS[req.statusDb] && (
                        <Button variant="ghost" size="sm" onClick={() => advanceStatus(req)}>
                          <FileText className="mr-1 h-3.5 w-3.5" />
                          Traiter → {STATUS_FROM_DB[NEXT_STATUS[req.statusDb]]}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                      {loading ? "Chargement..." : "Aucune demande trouvee."}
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
