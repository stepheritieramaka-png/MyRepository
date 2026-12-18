"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar, Clock, Play, Pause, CheckCircle2, AlertCircle, Plus, Settings, Lock, Unlock, Eye, EyeOff } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Publication {
  id: string
  examId: string
  examen: string
  session: number
  region: string
  datePublication: string
  heurePublication: string
  statut: "programmee" | "publiee" | "annulee" | "en_attente"
  candidats: number
  bloquee: boolean
  publiePar?: string
}

const STATUT_FROM_DB: Record<string, Publication["statut"]> = {
  PROGRAMMEE: "programmee",
  PUBLIEE: "publiee",
  ANNULEE: "annulee",
  EN_ATTENTE: "en_attente",
}

const STATUT_TO_DB: Record<string, string> = {
  programmee: "PROGRAMMEE",
  publiee: "PUBLIEE",
  annulee: "ANNULEE",
  en_attente: "EN_ATTENTE",
}

const statutConfig = {
  programmee: { label: "Programmee", color: "bg-primary text-primary-foreground", icon: Clock },
  publiee: { label: "Publiee", color: "bg-success text-success-foreground", icon: CheckCircle2 },
  annulee: { label: "Annulee", color: "bg-destructive text-destructive-foreground", icon: AlertCircle },
  en_attente: { label: "En attente", color: "bg-warning text-warning-foreground", icon: Clock },
}

export default function PublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [filterExamen, setFilterExamen] = useState("all")
  const [filterStatut, setFilterStatut] = useState("all")
  const [newPub, setNewPub] = useState({
    examen: "",
    session: "2025",
    region: "",
    datePublication: "",
    heurePublication: "08:00",
    candidats: ""
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/publications?all=1")
      const data = res.ok ? await res.json() : []
      setPublications(
        (Array.isArray(data) ? data : []).map((p: any) => ({
          id: p.id,
          examId: p.examId,
          examen: p.exam?.type || "-",
          session: p.exam?.year || 0,
          region: p.region,
          datePublication: p.datePublication ? new Date(p.datePublication).toISOString().slice(0, 10) : "-",
          heurePublication: p.heurePublication || "-",
          statut: STATUT_FROM_DB[p.statut] || "en_attente",
          candidats: p.candidats || 0,
          bloquee: !!p.bloquee,
          publiePar: p.publiePar,
        }))
      )
    } catch {
      setPublications([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filteredPublications = publications.filter(pub => {
    if (filterExamen !== "all" && pub.examen !== filterExamen) return false
    if (filterStatut !== "all" && pub.statut !== filterStatut) return false
    return true
  })

  const patchPublication = async (id: string, data: any) => {
    const res = await fetch(`/api/publications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (res.ok) load()
    else alert("Erreur lors de la mise à jour")
  }

  const handleToggleBlock = (id: string) => {
    const pub = publications.find((p) => p.id === id)
    if (pub) patchPublication(id, { bloquee: !pub.bloquee })
  }

  const handleToggleVisibility = (id: string) => {
    const pub = publications.find((p) => p.id === id)
    if (!pub) return
    patchPublication(id, { statut: pub.statut === "publiee" ? "PROGRAMMEE" : "PUBLIEE" })
  }

  const handleCreate = async () => {
    if (!newPub.examen || !newPub.region || !newPub.datePublication) {
      alert("Examen, région et date requis")
      return
    }
    setSaving(true)
    try {
      // Résoudre l'examen correspondant
      const examsRes = await fetch("/api/exams")
      const exams = examsRes.ok ? await examsRes.json() : []
      const exam = (Array.isArray(exams) ? exams : []).find(
        (e: any) => e.type === newPub.examen && e.year === parseInt(newPub.session)
      )
      if (!exam) {
        alert("Aucun examen trouvé pour ce type et cette session")
        return
      }
      const res = await fetch("/api/publications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: exam.id,
          region: newPub.region,
          datePublication: newPub.datePublication,
          heurePublication: newPub.heurePublication,
          candidats: parseInt(newPub.candidats) || 0,
          statut: "PROGRAMMEE",
        }),
      })
      if (res.ok) {
        setDialogOpen(false)
        setNewPub({ examen: "", session: "2025", region: "", datePublication: "", heurePublication: "08:00", candidats: "" })
        load()
      } else {
        const d = await res.json().catch(() => ({}))
        alert(d.error || "Erreur lors de la création")
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Gestion des Publications</h1>
        <p className="mt-1 text-muted-foreground">Programmez et gerez la publication des resultats</p>
      </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{publications.filter(p => p.statut === "programmee").length}</p>
                  <p className="text-sm text-muted-foreground">Programmees</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{publications.filter(p => p.statut === "publiee").length}</p>
                  <p className="text-sm text-muted-foreground">Publiees</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{publications.filter(p => p.statut === "en_attente").length}</p>
                  <p className="text-sm text-muted-foreground">En attente</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Lock className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{publications.filter(p => p.bloquee).length}</p>
                  <p className="text-sm text-muted-foreground">Bloquees</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Actions */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="space-y-2 w-full md:w-48">
                <Label>Examen</Label>
                <Select value={filterExamen} onValueChange={setFilterExamen}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="CEPE">CEPE</SelectItem>
                    <SelectItem value="BEPC">BEPC</SelectItem>
                    <SelectItem value="BAC">BAC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 w-full md:w-48">
                <Label>Statut</Label>
                <Select value={filterStatut} onValueChange={setFilterStatut}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="programmee">Programmee</SelectItem>
                    <SelectItem value="publiee">Publiee</SelectItem>
                    <SelectItem value="en_attente">En attente</SelectItem>
                    <SelectItem value="annulee">Annulee</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1" />
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle Publication
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Programmer une Publication</DialogTitle>
                    <DialogDescription>
                      Configurez les parametres de la nouvelle publication
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Examen</Label>
                        <Select value={newPub.examen} onValueChange={(v) => setNewPub({...newPub, examen: v})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CEPE">CEPE</SelectItem>
                            <SelectItem value="BEPC">BEPC</SelectItem>
                            <SelectItem value="BAC">BAC</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Session</Label>
                        <Select value={newPub.session} onValueChange={(v) => setNewPub({...newPub, session: v})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2025">2025</SelectItem>
                            <SelectItem value="2026">2026</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Region</Label>
                      <Select value={newPub.region} onValueChange={(v) => setNewPub({...newPub, region: v})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner la region" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="National">National (toutes regions)</SelectItem>
                          <SelectItem value="Analamanga">Analamanga</SelectItem>
                          <SelectItem value="Vakinankaratra">Vakinankaratra</SelectItem>
                          <SelectItem value="Haute Matsiatra">Haute Matsiatra</SelectItem>
                          <SelectItem value="Atsinanana">Atsinanana</SelectItem>
                          <SelectItem value="Boeny">Boeny</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Date de publication</Label>
                        <Input 
                          type="date" 
                          value={newPub.datePublication}
                          onChange={(e) => setNewPub({...newPub, datePublication: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Heure</Label>
                        <Input 
                          type="time" 
                          value={newPub.heurePublication}
                          onChange={(e) => setNewPub({...newPub, heurePublication: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Nombre de candidats (estimation)</Label>
                      <Input 
                        type="number" 
                        placeholder="Ex: 45000"
                        value={newPub.candidats}
                        onChange={(e) => setNewPub({...newPub, candidats: e.target.value})}
                      />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                      <Button className="bg-primary hover:bg-primary/90" onClick={handleCreate} disabled={saving}>
                        {saving ? "Enregistrement..." : "Programmer"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Publications Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des Publications</CardTitle>
            <CardDescription>
              Gerez les publications programmees et publiees
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Examen</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Date/Heure</TableHead>
                    <TableHead>Candidats</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Bloquee</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPublications.map((pub) => {
                    const config = statutConfig[pub.statut]
                    const StatusIcon = config.icon
                    return (
                      <TableRow key={pub.id}>
                        <TableCell className="font-mono text-xs">{pub.id}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{pub.examen} {pub.session}</Badge>
                        </TableCell>
                        <TableCell>{pub.region}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">{pub.datePublication}</span>
                            <span className="text-xs text-muted-foreground">{pub.heurePublication}</span>
                          </div>
                        </TableCell>
                        <TableCell>{pub.candidats.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={config.color}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {pub.bloquee ? (
                              <Lock className="h-4 w-4 text-destructive" />
                            ) : (
                              <Unlock className="h-4 w-4 text-muted-foreground" />
                            )}
                            <Switch 
                              checked={pub.bloquee}
                              onCheckedChange={() => handleToggleBlock(pub.id)}
                              disabled={pub.statut !== "publiee"}
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {pub.statut === "programmee" && (
                              <Button size="sm" variant="outline" className="h-8" onClick={() => patchPublication(pub.id, { statut: "PUBLIEE" })}>
                                <Play className="h-3 w-3 mr-1" />
                                Publier
                              </Button>
                            )}
                            {pub.statut === "publiee" && (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8"
                                onClick={() => handleToggleVisibility(pub.id)}
                              >
                                <EyeOff className="h-3 w-3 mr-1" />
                                Masquer
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <Settings className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {filteredPublications.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                        {loading ? "Chargement..." : "Aucune publication trouvée."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
    </div>
  )
}
