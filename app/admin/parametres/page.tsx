"use client"

import { useState } from "react"
import { Save, Globe, Bell, Database, Mail, Shield, BookOpen, Plus, Trash2, Building } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const initialBacSeries = [
  { code: "A", name: "Serie A (Litteraire)" },
  { code: "A4", name: "Serie A4 (Litteraire - Mathematiques)" },
  { code: "B", name: "Serie B (Economique)" },
  { code: "C", name: "Serie C (Scientifique)" },
  { code: "D", name: "Serie D (Scientifique - SVT)" },
  { code: "S", name: "Serie S (Scientifique)" },
  { code: "G1", name: "Serie G1 (Gestion - Comptabilite)" },
  { code: "G2", name: "Serie G2 (Gestion - Management)" },
  { code: "G3", name: "Serie G3 (Gestion - Informatique)" },
  { code: "GE", name: "Serie GE (Gestion - Enseignement)" },
  { code: "GM", name: "Serie GM (Gestion - Marketing)" },
  { code: "GC", name: "Serie GC (Gestion - Commerce)" },
]

const initialEtablissements = [
  { code: "LYC001", name: "Lycée Antananarivo" },
  { code: "LYC002", name: "Lycée Diego Suarez" },
  { code: "LYC003", name: "Lycée Mahajanga" },
  { code: "LYC004", name: "Lycée Joffre" },
  { code: "LYC005", name: "Lycée Antsirabe" },
  { code: "CEP001", name: "Ecole Primaire Antananarivo" },
  { code: "CEP002", name: "Ecole Primaire Mahajanga" },
]

const subjectsBySeries: Record<string, { id: number; name: string; coefficient: number }[]> = {
  "default": [
    { id: 1, name: "Mathematiques", coefficient: 5 },
    { id: 2, name: "Physique-Chimie", coefficient: 4 },
    { id: 3, name: "SVT", coefficient: 3 },
    { id: 4, name: "Francais", coefficient: 4 },
    { id: 5, name: "Histoire-Geographie", coefficient: 3 },
    { id: 6, name: "Anglais", coefficient: 3 },
    { id: 7, name: "Philosophie", coefficient: 4 },
  ],
  "A": [
    { id: 1, name: "Philosophie", coefficient: 7 },
    { id: 2, name: "Francais", coefficient: 5 },
    { id: 3, name: "Histoire-Geographie", coefficient: 5 },
    { id: 4, name: "Anglais", coefficient: 3 },
    { id: 5, name: "Langue Vivante 2", coefficient: 2 },
    { id: 6, name: "Mathematiques", coefficient: 2 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "A4": [
    { id: 1, name: "Philosophie", coefficient: 6 },
    { id: 2, name: "Francais", coefficient: 5 },
    { id: 3, name: "Histoire-Geographie", coefficient: 4 },
    { id: 4, name: "Anglais", coefficient: 3 },
    { id: 5, name: "Mathematiques", coefficient: 4 },
    { id: 6, name: "Langue Vivante 2", coefficient: 2 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "B": [
    { id: 1, name: "Mathematiques", coefficient: 5 },
    { id: 2, name: "Economie", coefficient: 5 },
    { id: 3, name: "Francais", coefficient: 4 },
    { id: 4, name: "Histoire-Geographie", coefficient: 4 },
    { id: 5, name: "Anglais", coefficient: 3 },
    { id: 6, name: "Philosophie", coefficient: 3 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "C": [
    { id: 1, name: "Mathematiques", coefficient: 7 },
    { id: 2, name: "Physique-Chimie", coefficient: 6 },
    { id: 3, name: "SVT", coefficient: 4 },
    { id: 4, name: "Francais", coefficient: 3 },
    { id: 5, name: "Anglais", coefficient: 2 },
    { id: 6, name: "Philosophie", coefficient: 2 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "D": [
    { id: 1, name: "Mathematiques", coefficient: 5 },
    { id: 2, name: "Physique-Chimie", coefficient: 5 },
    { id: 3, name: "SVT", coefficient: 6 },
    { id: 4, name: "Francais", coefficient: 3 },
    { id: 5, name: "Anglais", coefficient: 2 },
    { id: 6, name: "Philosophie", coefficient: 2 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "S": [
    { id: 1, name: "Mathematiques", coefficient: 7 },
    { id: 2, name: "Physique-Chimie", coefficient: 6 },
    { id: 3, name: "SVT", coefficient: 5 },
    { id: 4, name: "Francais", coefficient: 3 },
    { id: 5, name: "Anglais", coefficient: 2 },
    { id: 6, name: "Philosophie", coefficient: 2 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "G1": [
    { id: 1, name: "Comptabilite Generale", coefficient: 6 },
    { id: 2, name: "Analyse Financiere", coefficient: 5 },
    { id: 3, name: "Mathematiques", coefficient: 4 },
    { id: 4, name: "Francais", coefficient: 3 },
    { id: 5, name: "Anglais", coefficient: 3 },
    { id: 6, name: "Droit", coefficient: 3 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "G2": [
    { id: 1, name: "Management", coefficient: 5 },
    { id: 2, name: "Marketing", coefficient: 4 },
    { id: 3, name: "Comptabilite", coefficient: 4 },
    { id: 4, name: "Mathematiques", coefficient: 3 },
    { id: 5, name: "Francais", coefficient: 3 },
    { id: 6, name: "Anglais", coefficient: 3 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "G3": [
    { id: 1, name: "Informatique", coefficient: 6 },
    { id: 2, name: "Algorithmique", coefficient: 5 },
    { id: 3, name: "Mathematiques", coefficient: 4 },
    { id: 4, name: "Francais", coefficient: 3 },
    { id: 5, name: "Anglais", coefficient: 3 },
    { id: 6, name: "Philosophie", coefficient: 2 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "GE": [
    { id: 1, name: "Pedagogie", coefficient: 5 },
    { id: 2, name: "Psychologie", coefficient: 4 },
    { id: 3, name: "Mathematiques", coefficient: 3 },
    { id: 4, name: "Francais", coefficient: 4 },
    { id: 5, name: "Anglais", coefficient: 3 },
    { id: 6, name: "Education Physique", coefficient: 2 },
    { id: 7, name: "Philosophie", coefficient: 2 },
  ],
  "GM": [
    { id: 1, name: "Marketing", coefficient: 5 },
    { id: 2, name: "Communication", coefficient: 4 },
    { id: 3, name: "Comptabilite", coefficient: 3 },
    { id: 4, name: "Mathematiques", coefficient: 3 },
    { id: 5, name: "Francais", coefficient: 3 },
    { id: 6, name: "Anglais", coefficient: 3 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
  "GC": [
    { id: 1, name: "Commerce", coefficient: 5 },
    { id: 2, name: "Gestion", coefficient: 4 },
    { id: 3, name: "Economie", coefficient: 3 },
    { id: 4, name: "Mathematiques", coefficient: 3 },
    { id: 5, name: "Francais", coefficient: 3 },
    { id: 6, name: "Anglais", coefficient: 3 },
    { id: 7, name: "Education Physique", coefficient: 2 },
  ],
}

export default function AdminParametresPage() {
  const [saved, setSaved] = useState(false)
  const [selectedExam, setSelectedExam] = useState("BAC")
  const [selectedSeries, setSelectedSeries] = useState("A")
  const [bacSeries, setBacSeries] = useState(initialBacSeries)
  const [etablissements, setEtablissements] = useState(initialEtablissements)
  const [subjects, setSubjects] = useState(subjectsBySeries["A"] || subjectsBySeries["default"])
  const [addSeriesOpen, setAddSeriesOpen] = useState(false)
  const [newSeriesCode, setNewSeriesCode] = useState("")
  const [newSeriesName, setNewSeriesName] = useState("")
  const [addEtablissementOpen, setAddEtablissementOpen] = useState(false)
  const [newEtablissementName, setNewEtablissementName] = useState("")
  const [newEtablissementType, setNewEtablissementType] = useState("LYC")

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleSeriesChange(series: string) {
    setSelectedSeries(series)
    setSubjects(subjectsBySeries[series] || subjectsBySeries["default"])
  }

  function handleAddSeries() {
    if (newSeriesCode.trim() && newSeriesName.trim()) {
      setBacSeries([...bacSeries, { code: newSeriesCode.toUpperCase(), name: newSeriesName }])
      setSelectedSeries(newSeriesCode.toUpperCase())
      setNewSeriesCode("")
      setNewSeriesName("")
      setAddSeriesOpen(false)
    }
  }

  function handleAddEtablissement() {
    if (newEtablissementName.trim()) {
      const code = `${newEtablissementType}${String(etablissements.length + 1).padStart(3, '0')}`
      setEtablissements([...etablissements, { code, name: newEtablissementName }])
      setNewEtablissementName("")
      setAddEtablissementOpen(false)
    }
  }

  function handleDeleteSeries(code: string) {
    setBacSeries(bacSeries.filter(s => s.code !== code))
  }

  function handleDeleteEtablissement(code: string) {
    setEtablissements(etablissements.filter(e => e.code !== code))
  }

  function addSubject() {
    const newId = Math.max(...subjects.map(s => s.id)) + 1
    setSubjects([...subjects, { id: newId, name: "", coefficient: 1 }])
  }

  function removeSubject(id: number) {
    setSubjects(subjects.filter(s => s.id !== id))
  }

  function updateSubject(id: number, field: string, value: string | number) {
    setSubjects(subjects.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  function getMatriculeFormat(exam: string, series?: string): string {
    if (exam === "BAC" && series) {
      return `2025-BAC-${series}-001`
    } else if (exam === "BEPC") {
      return `2025-BEPC-001`
    } else if (exam === "CEPE") {
      return `2025-CEPE-001`
    }
    return `2025-XXX-001`
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Parametres</h1>
          <p className="mt-1 text-muted-foreground">Configuration generale de la plateforme</p>
        </div>
        <Button onClick={handleSave} disabled={saved}>
          <Save className="mr-2 h-4 w-4" />
          {saved ? "Enregistre" : "Enregistrer"}
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="session">Configuration Session</TabsTrigger>
          <TabsTrigger value="etablissements-series">Etablissements & Series</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="database">Base de Donnees</TabsTrigger>
          <TabsTrigger value="security">Securite</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Parametres Generaux</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-6 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Nom de la plateforme</Label>
                  <Input defaultValue="ExamNation" className="bg-background" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Langue par defaut</Label>
                  <Select defaultValue="fr">
                    <SelectTrigger className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Francais</SelectItem>
                      <SelectItem value="mg">Malagasy</SelectItem>
                      <SelectItem value="en">Anglais</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Session active</Label>
                  <Select defaultValue="2025">
                    <SelectTrigger className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2025">2025</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Fuseau horaire</Label>
                  <Input defaultValue="Indian/Antananarivo (UTC+3)" className="bg-background" readOnly />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="session" className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">Configuration de Session</CardTitle>
                </div>
                <Select value={selectedExam} onValueChange={(value) => { setSelectedExam(value); if (value !== "BAC") setSelectedSeries(""); }}>
                  <SelectTrigger className="w-48 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BAC">BAC</SelectItem>
                    <SelectItem value="BEPC">BEPC</SelectItem>
                    <SelectItem value="CEPE">CEPE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {selectedExam === "BAC" && (
                <div className="mb-6">
                  <Label className="mb-3 text-base font-semibold">Selection de la Serie - BAC</Label>
                  <Select value={selectedSeries} onValueChange={handleSeriesChange}>
                    <SelectTrigger className="w-full bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {bacSeries.map((serie) => (
                        <SelectItem key={serie.code} value={serie.code}>
                          {serie.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="mb-6">
                <Label className="mb-3 text-base font-semibold">Matieres et Coefficients - {selectedExam}{selectedExam === "BAC" && selectedSeries ? ` - Serie ${selectedSeries}` : ""}</Label>
                <div className="space-y-3">
                  {subjects.map((subject) => (
                    <div key={subject.id} className="flex items-center gap-3">
                      <Input
                        value={subject.name}
                        onChange={(e) => updateSubject(subject.id, "name", e.target.value)}
                        placeholder="Nom de la matiere"
                        className="flex-1 bg-background"
                      />
                      <div className="flex items-center gap-2">
                        <Label className="text-sm whitespace-nowrap">Coef:</Label>
                        <Input
                          type="number"
                          min="1"
                          max="10"
                          value={subject.coefficient}
                          onChange={(e) => updateSubject(subject.id, "coefficient", parseInt(e.target.value) || 1)}
                          className="w-20 bg-background"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeSubject(subject.id)}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addSubject}
                  className="mt-4"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter une matiere
                </Button>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <Label className="text-base font-semibold">Parametres de la session</Label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label>Session</Label>
                    <Select defaultValue="normale">
                      <SelectTrigger className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normale">Session Normale</SelectItem>
                        <SelectItem value="rattrapage">Session de Rattrapage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Annee</Label>
                    <Select defaultValue="2025">
                      <SelectTrigger className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2025">2025</SelectItem>
                        <SelectItem value="2026">2026</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Moyenne d'admission</Label>
                  <Input type="number" defaultValue="10" step="0.5" min="0" max="20" className="bg-background w-32" />
                </div>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <Label className="text-base font-semibold">Format du Matricule</Label>
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-sm font-mono text-primary">
                    Format: {getMatriculeFormat(selectedExam, selectedExam === "BAC" ? selectedSeries : undefined)}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {selectedExam === "BAC" && selectedSeries 
                      ? `Format pour la serie ${selectedSeries} du BAC : ANNEE-BAC-SERIE-NUMERO`
                      : selectedExam === "BAC"
                      ? "Veuillez selectionner une serie pour voir le format de matricule"
                      : `Format pour ${selectedExam} : ANNEE-${selectedExam}-NUMERO`
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="etablissements-series" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Gestion des Series */}
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Series du BAC</CardTitle>
                  </div>
                  <Dialog open={addSeriesOpen} onOpenChange={setAddSeriesOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Ajouter une serie</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="flex flex-col gap-2">
                          <Label>Code de la serie</Label>
                          <Input
                            placeholder="Ex: H"
                            value={newSeriesCode}
                            onChange={(e) => setNewSeriesCode(e.target.value)}
                            maxLength={3}
                            className="uppercase"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label>Nom de la serie</Label>
                          <Input
                            placeholder="Ex: Serie H (Histoire)"
                            value={newSeriesName}
                            onChange={(e) => setNewSeriesName(e.target.value)}
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setAddSeriesOpen(false)}>
                            Annuler
                          </Button>
                          <Button onClick={handleAddSeries}>
                            Ajouter
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bacSeries.map((serie) => (
                      <TableRow key={serie.code}>
                        <TableCell className="font-mono">{serie.code}</TableCell>
                        <TableCell>{serie.name}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteSeries(serie.code)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Gestion des Etablissements */}
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Building className="h-5 w-5 text-primary" />
                    <CardTitle className="text-base">Etablissements</CardTitle>
                  </div>
                  <Dialog open={addEtablissementOpen} onOpenChange={setAddEtablissementOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Ajouter un etablissement</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="flex flex-col gap-2">
                          <Label>Type d'etablissement</Label>
                          <Select value={newEtablissementType} onValueChange={setNewEtablissementType}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="LYC">Lycée</SelectItem>
                              <SelectItem value="CEP">Ecole Primaire</SelectItem>
                              <SelectItem value="COL">College</SelectItem>
                              <SelectItem value="UNV">Universite</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label>Nom de l'etablissement</Label>
                          <Input
                            placeholder="Ex: Lycée Fianarantsoa"
                            value={newEtablissementName}
                            onChange={(e) => setNewEtablissementName(e.target.value)}
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setAddEtablissementOpen(false)}>
                            Annuler
                          </Button>
                          <Button onClick={handleAddEtablissement}>
                            Ajouter
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Nom</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {etablissements.map((etab) => (
                      <TableRow key={etab.code}>
                        <TableCell className="font-mono">{etab.code}</TableCell>
                        <TableCell>{etab.name}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteEtablissement(etab.code)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Notifications</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Notifications par email</p>
                  <p className="text-xs text-muted-foreground">Recevoir des alertes par email en cas d{"'"}evenements importants</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Notifications SMS</p>
                  <p className="text-xs text-muted-foreground">Alertes critiques de securite par SMS</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Rapport quotidien</p>
                  <p className="text-xs text-muted-foreground">Resume quotidien des activites de la plateforme</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Configuration Email</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Serveur SMTP</Label>
                  <Input defaultValue="smtp.education.mg" className="bg-background" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Port</Label>
                  <Input defaultValue="587" className="bg-background" />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Email expediteur</Label>
                  <Input defaultValue="noreply@examnation.mg" className="bg-background" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Nom expediteur</Label>
                  <Input defaultValue="ExamNation - Plateforme Nationale" className="bg-background" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database" className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Base de Donnees</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Sauvegarde automatique</p>
                  <p className="text-xs text-muted-foreground">Sauvegarde quotidienne automatique a 01h00</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Retention des logs</p>
                  <p className="text-xs text-muted-foreground">Duree de conservation des journaux d{"'"}audit</p>
                </div>
                <Select defaultValue="365">
                  <SelectTrigger className="w-40 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="90">90 jours</SelectItem>
                    <SelectItem value="180">180 jours</SelectItem>
                    <SelectItem value="365">1 an</SelectItem>
                    <SelectItem value="730">2 ans</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Securite</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Authentification a deux facteurs obligatoire</p>
                  <p className="text-xs text-muted-foreground">Forcer le 2FA pour tous les administrateurs</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Expiration de session</p>
                  <p className="text-xs text-muted-foreground">Duree avant deconnexion automatique</p>
                </div>
                <Select defaultValue="30">
                  <SelectTrigger className="w-40 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 heure</SelectItem>
                    <SelectItem value="120">2 heures</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Bloquer apres 5 tentatives echouees</p>
                  <p className="text-xs text-muted-foreground">Protection contre les attaques par force brute</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
