"use client"

import { useState } from "react"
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

const mockPublications: Publication[] = [
  { id: "PUB-001", examen: "BAC", session: 2024, region: "National", datePublication: "2024-07-15", heurePublication: "08:00", statut: "publiee", candidats: 125000, bloquee: true, publiePar: "Admin Systeme" },
  { id: "PUB-002", examen: "BEPC", session: 2024, region: "National", datePublication: "2024-07-10", heurePublication: "10:00", statut: "publiee", candidats: 185000, bloquee: true, publiePar: "Admin Systeme" },
  { id: "PUB-003", examen: "CEPE", session: 2024, region: "National", datePublication: "2024-07-05", heurePublication: "08:00", statut: "publiee", candidats: 320000, bloquee: true, publiePar: "Admin Systeme" },
  { id: "PUB-004", examen: "BAC", session: 2025, region: "Analamanga", datePublication: "2025-07-15", heurePublication: "08:00", statut: "programmee", candidats: 45000, bloquee: false },
  { id: "PUB-005", examen: "BAC", session: 2025, region: "Vakinankaratra", datePublication: "2025-07-15", heurePublication: "08:00", statut: "programmee", candidats: 28000, bloquee: false },
  { id: "PUB-006", examen: "BEPC", session: 2025, region: "National", datePublication: "2025-07-10", heurePublication: "10:00", statut: "en_attente", candidats: 195000, bloquee: false },
]

const statutConfig = {
  programmee: { label: "Programmee", color: "bg-primary text-primary-foreground", icon: Clock },
  publiee: { label: "Publiee", color: "bg-success text-success-foreground", icon: CheckCircle2 },
  annulee: { label: "Annulee", color: "bg-destructive text-destructive-foreground", icon: AlertCircle },
  en_attente: { label: "En attente", color: "bg-warning text-warning-foreground", icon: Clock },
}

export default function PublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>(mockPublications)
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

  const filteredPublications = publications.filter(pub => {
    if (filterExamen !== "all" && pub.examen !== filterExamen) return false
    if (filterStatut !== "all" && pub.statut !== filterStatut) return false
    return true
  })

  const handleToggleBlock = (id: string) => {
    setPublications(prev => prev.map(pub => 
      pub.id === id ? { ...pub, bloquee: !pub.bloquee } : pub
    ))
  }

  const handleToggleVisibility = (id: string) => {
    setPublications(prev => prev.map(pub => 
      pub.id === id ? { 
        ...pub, 
        statut: pub.statut === "publiee" ? "programmee" : "publiee" 
      } : pub
    ))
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
              <Dialog>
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
                      <Button variant="outline">Annuler</Button>
                      <Button className="bg-primary hover:bg-primary/90">
                        Programmer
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
                              <Button size="sm" variant="outline" className="h-8">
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
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
    </div>
  )
}
