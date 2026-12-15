"use client"

import { useState } from "react"
import { Plus, Search, Filter, AlertTriangle, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

export default function CandidatReclamationsPage() {
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [addReclamationOpen, setAddReclamationOpen] = useState(false)
  const [formData, setFormData] = useState({
    examen: "",
    session: "",
    type: "",
    description: "",
  })

  const mockReclamations = [
    {
      id: 1,
      examen: "BAC",
      session: "2025",
      type: "Note",
      statut: "Traité",
      dateDemande: "18/07/2025",
      reponse: "Votre réclamation a été traitée. La note a été corrigée.",
    },
  ]

  const filteredReclamations = mockReclamations.filter((reclamation) => {
    const matchSearch =
      !search ||
      reclamation.examen.toLowerCase().includes(search.toLowerCase()) ||
      reclamation.type.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || reclamation.statut === filterStatus
    return matchSearch && matchStatus
  })

  const handleSubmit = () => {
    alert("Réclamation envoyée avec succès !")
    setAddReclamationOpen(false)
    setFormData({
      examen: "",
      session: "",
      type: "",
      description: "",
    })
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
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Examen</Label>
                  <Select value={formData.examen} onValueChange={(v) => setFormData({ ...formData, examen: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BAC">BAC</SelectItem>
                      <SelectItem value="BEPC">BEPC</SelectItem>
                      <SelectItem value="CEPE">CEPE</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Session</Label>
                  <Select value={formData.session} onValueChange={(v) => setFormData({ ...formData, session: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2025">2025</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                      <SelectItem value="2023">2023</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Type d'erreur</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Note">Note</SelectItem>
                    <SelectItem value="Décision">Décision</SelectItem>
                    <SelectItem value="Coefficient">Coefficient</SelectItem>
                    <SelectItem value="Autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Décrivez l'erreur en détail..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAddReclamationOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit}>
                  Envoyer la réclamation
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
                placeholder="Examen, type..."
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
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            Exporter
          </Button>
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
                <TableHead>Examen</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date Demande</TableHead>
                <TableHead>Réponse</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReclamations.map((reclamation) => (
                <TableRow key={reclamation.id}>
                  <TableCell className="font-medium">{reclamation.examen}</TableCell>
                  <TableCell>{reclamation.session}</TableCell>
                  <TableCell>{reclamation.type}</TableCell>
                  <TableCell>
                    <Badge className={reclamation.statut === "Traité" ? "bg-secondary text-secondary-foreground" : "bg-muted"}>
                      {reclamation.statut}
                    </Badge>
                  </TableCell>
                  <TableCell>{reclamation.dateDemande}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {reclamation.reponse || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <AlertTriangle className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredReclamations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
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
