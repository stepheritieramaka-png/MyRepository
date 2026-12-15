"use client"

import { useState } from "react"
import { Plus, Search, Filter, Download, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

export default function CandidatDiplomesPage() {
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [addDiplomaOpen, setAddDiplomaOpen] = useState(false)
  const [formData, setFormData] = useState({
    examen: "",
    session: "",
    adresse: "",
    ville: "",
    codePostal: "",
    telephone: "",
    motif: "",
  })

  const mockDiplomas = [
    {
      id: 1,
      examen: "BAC",
      session: "2025",
      serie: "A",
      statut: "En attente",
      dateDemande: "20/07/2025",
      codeSuivi: "DIP-2025-001",
    },
  ]

  const filteredDiplomas = mockDiplomas.filter((diploma) => {
    const matchSearch =
      !search ||
      diploma.examen.toLowerCase().includes(search.toLowerCase()) ||
      diploma.codeSuivi.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || diploma.statut === filterStatus
    return matchSearch && matchStatus
  })

  const handleSubmit = () => {
    alert("Demande de diplôme envoyée avec succès !")
    setAddDiplomaOpen(false)
    setFormData({
      examen: "",
      session: "",
      adresse: "",
      ville: "",
      codePostal: "",
      telephone: "",
      motif: "",
    })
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
                  placeholder="+261 XX XXX XX"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Motif de la demande</Label>
                <Textarea
                  placeholder="Pourquoi avez-vous besoin de ce diplôme ?"
                  value={formData.motif}
                  onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAddDiplomaOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit}>
                  Envoyer la demande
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
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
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
                <TableHead>Session</TableHead>
                <TableHead>Série</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Code de Suivi</TableHead>
                <TableHead>Date Demande</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDiplomas.map((diploma) => (
                <TableRow key={diploma.id}>
                  <TableCell className="font-medium">{diploma.examen}</TableCell>
                  <TableCell>{diploma.session}</TableCell>
                  <TableCell>{diploma.serie || "-"}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{diploma.statut}</Badge>
                  </TableCell>
                  <TableCell className="font-mono">{diploma.codeSuivi}</TableCell>
                  <TableCell>{diploma.dateDemande}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <FileText className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredDiplomas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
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
