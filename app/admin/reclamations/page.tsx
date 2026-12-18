"use client"

import { useState, useEffect, useCallback } from "react"
import { MessageSquare, Search, Filter, Clock, CheckCircle, XCircle, AlertCircle, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Reclamation {
  id: string
  type: "note" | "decision" | "diplome" | "autre"
  candidat: string
  matricule: string
  examen: string
  session: string
  motif: string
  description: string
  statut: "en_attente" | "en_cours" | "resolue" | "rejetee"
  statutDb: string
  idDb: string
  date: string
  reponse?: string
}

const TYPE_FROM_DB: Record<string, Reclamation["type"]> = {
  NOTE: "note",
  DECISION: "decision",
  DIPLOME: "diplome",
  AUTRE: "autre",
}

const STATUT_FROM_DB: Record<string, Reclamation["statut"]> = {
  EN_ATTENTE: "en_attente",
  EN_COURS: "en_cours",
  RESOLUE: "resolue",
  REJETEE: "rejetee",
}

function getTypeBadge(type: Reclamation["type"]) {
  const config = {
    note: { label: "Note", color: "bg-primary text-primary-foreground" },
    decision: { label: "Decision", color: "bg-secondary text-secondary-foreground" },
    diplome: { label: "Diplome", color: "bg-amber-500 text-white" },
    autre: { label: "Autre", color: "bg-muted text-muted-foreground" },
  }
  const { label, color } = config[type]
  return <Badge className={color}>{label}</Badge>
}

function getStatusBadge(statut: Reclamation["statut"]) {
  const config = {
    en_attente: { label: "En attente", color: "bg-muted text-muted-foreground", icon: Clock },
    en_cours: { label: "En cours", color: "bg-primary text-primary-foreground", icon: AlertCircle },
    resolue: { label: "Resolue", color: "bg-green-600 text-white", icon: CheckCircle },
    rejetee: { label: "Rejetee", color: "bg-destructive text-destructive-foreground", icon: XCircle },
  }
  const { label, color, icon: Icon } = config[statut]
  return (
    <Badge className={color}>
      <Icon className="mr-1 h-3 w-3" />
      {label}
    </Badge>
  )
}

export default function AdminReclamationsPage() {
  const [reclamations, setReclamations] = useState<Reclamation[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterStatut, setFilterStatut] = useState("all")
  const [selectedReclamation, setSelectedReclamation] = useState<Reclamation | null>(null)
  const [response, setResponse] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/reclamations?all=1")
      const data = res.ok ? await res.json() : []
      setReclamations(
        (Array.isArray(data) ? data : []).map((r: any) => ({
          id: r.id.slice(0, 8).toUpperCase(),
          idDb: r.id,
          type: TYPE_FROM_DB[r.type] || "autre",
          candidat: `${r.candidat?.prenom || ""} ${r.candidat?.nom || ""}`.trim() || "-",
          matricule: r.candidat?.matricule || "-",
          examen: "-",
          session: "-",
          motif: r.motif || "-",
          description: r.description || "",
          statut: STATUT_FROM_DB[r.statut] || "en_attente",
          statutDb: r.statut,
          date: r.date ? new Date(r.date).toLocaleDateString("fr-FR") : "-",
          reponse: r.reponse || undefined,
        }))
      )
    } catch {
      setReclamations([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = reclamations.filter((r) => {
    const matchSearch =
      !search ||
      r.candidat.toLowerCase().includes(search.toLowerCase()) ||
      r.matricule.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === "all" || r.type === filterType
    const matchStatut = filterStatut === "all" || r.statut === filterStatut
    return matchSearch && matchType && matchStatut
  })

  const handleRespond = async () => {
    if (!selectedReclamation) return
    const res = await fetch(`/api/reclamations/${selectedReclamation.idDb}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reponse: response, statut: "RESOLUE" }),
    })
    if (res.ok) {
      alert("Réponse envoyée au candidat")
      setSelectedReclamation(null)
      setResponse("")
      load()
    } else {
      alert("Erreur lors de l'envoi de la réponse")
    }
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Gestion des Reclamations</h1>
        <p className="mt-1 text-muted-foreground">Traitez les reclamations des candidats</p>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{reclamations.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{reclamations.filter((r) => r.statut === "en_attente").length}</p>
              <p className="text-xs text-muted-foreground">En attente</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{reclamations.filter((r) => r.statut === "en_cours").length}</p>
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
              <p className="text-2xl font-bold text-foreground">{reclamations.filter((r) => r.statut === "resolue").length}</p>
              <p className="text-xs text-muted-foreground">Resolues</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Type</Label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="note">Note</SelectItem>
                <SelectItem value="decision">Decision</SelectItem>
                <SelectItem value="diplome">Diplome</SelectItem>
                <SelectItem value="autre">Autre</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Statut</Label>
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="en_attente">En attente</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="resolue">Resolue</SelectItem>
                <SelectItem value="rejetee">Rejetee</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm">Rechercher</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Candidat, matricule ou ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reclamations List */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Liste des Reclamations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">ID</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Candidat</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Matricule</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Type</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Motif</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((reclamation) => (
                  <tr key={reclamation.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{reclamation.id}</td>
                    <td className="px-6 py-3 font-medium text-foreground">{reclamation.candidat}</td>
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{reclamation.matricule}</td>
                    <td className="px-6 py-3">{getTypeBadge(reclamation.type)}</td>
                    <td className="px-6 py-3 max-w-xs truncate text-muted-foreground">{reclamation.motif}</td>
                    <td className="px-6 py-3">{getStatusBadge(reclamation.statut)}</td>
                    <td className="px-6 py-3 text-muted-foreground">{reclamation.date}</td>
                    <td className="px-6 py-3 text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedReclamation(reclamation)
                              setResponse(reclamation.reponse || "")
                            }}
                          >
                            <ExternalLink className="mr-1 h-3.5 w-3.5" />
                            Voir
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Reclamation {reclamation.id}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 pt-4">
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <Label className="text-xs text-muted-foreground">Candidat</Label>
                                <p className="font-medium">{reclamation.candidat}</p>
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Matricule</Label>
                                <p className="font-mono text-sm">{reclamation.matricule}</p>
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Examen</Label>
                                <p>{reclamation.examen} - Session {reclamation.session}</p>
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Date</Label>
                                <p>{reclamation.date}</p>
                              </div>
                            </div>
                            <div>
                              <Label>Motif</Label>
                              <p className="font-medium">{reclamation.motif}</p>
                            </div>
                            <div>
                              <Label>Description</Label>
                              <p className="text-sm text-muted-foreground">{reclamation.description}</p>
                            </div>
                            {reclamation.reponse && (
                              <div className="rounded-lg bg-muted p-4">
                                <Label className="text-xs text-muted-foreground">Reponse envoyee</Label>
                                <p className="text-sm mt-1">{reclamation.reponse}</p>
                              </div>
                            )}
                            {!reclamation.reponse && (
                              <div className="space-y-2">
                                <Label>Reponse</Label>
                                <Textarea
                                  placeholder="Ecrivez votre reponse au candidat..."
                                  value={response}
                                  onChange={(e) => setResponse(e.target.value)}
                                  rows={4}
                                />
                                <div className="flex justify-end gap-2">
                                  <Button variant="outline" onClick={() => setSelectedReclamation(null)}>
                                    Annuler
                                  </Button>
                                  <Button onClick={handleRespond} disabled={!response}>
                                    Envoyer la reponse
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-muted-foreground">
                      {loading ? "Chargement..." : "Aucune reclamation trouvee."}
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
