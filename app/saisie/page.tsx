"use client"

import { useState, useMemo } from "react"
import { Save, Upload, CheckCircle, AlertTriangle, Search, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface NoteEntry {
  id: number
  matricule: string
  nom: string
  prenom: string
  notes: Record<string, number>
  moyenne: number
  mention: string
  decision: string
}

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

const subjectsBySeries: Record<string, string[]> = {
  "default": ["Mathematiques", "Physique-Chimie", "SVT", "Francais", "Histoire-Geographie", "Anglais", "Philosophie"],
  "A": ["Philosophie", "Francais", "Histoire-Geographie", "Anglais", "Langue Vivante 2", "Mathematiques", "Education Physique"],
  "A4": ["Philosophie", "Francais", "Histoire-Geographie", "Anglais", "Mathematiques", "Langue Vivante 2", "Education Physique"],
  "B": ["Mathematiques", "Economie", "Francais", "Histoire-Geographie", "Anglais", "Philosophie", "Education Physique"],
  "C": ["Mathematiques", "Physique-Chimie", "SVT", "Francais", "Anglais", "Philosophie", "Education Physique"],
  "D": ["Mathematiques", "Physique-Chimie", "SVT", "Francais", "Anglais", "Philosophie", "Education Physique"],
  "S": ["Mathematiques", "Physique-Chimie", "SVT", "Francais", "Anglais", "Philosophie", "Education Physique"],
  "G1": ["Comptabilite Generale", "Analyse Financiere", "Mathematiques", "Francais", "Anglais", "Droit", "Education Physique"],
  "G2": ["Management", "Marketing", "Comptabilite", "Mathematiques", "Francais", "Anglais", "Education Physique"],
  "G3": ["Informatique", "Algorithmique", "Mathematiques", "Francais", "Anglais", "Philosophie", "Education Physique"],
  "GE": ["Pedagogie", "Psychologie", "Mathematiques", "Francais", "Anglais", "Education Physique", "Philosophie"],
  "GM": ["Marketing", "Communication", "Comptabilite", "Mathematiques", "Francais", "Anglais", "Education Physique"],
  "GC": ["Commerce", "Gestion", "Economie", "Mathematiques", "Francais", "Anglais", "Education Physique"],
}

const coefficientsBySeries: Record<string, Record<string, number>> = {
  "default": { "Mathematiques": 5, "Physique-Chimie": 4, "SVT": 3, "Francais": 4, "Histoire-Geographie": 3, "Anglais": 3, "Philosophie": 4 },
  "A": { "Philosophie": 7, "Francais": 5, "Histoire-Geographie": 5, "Anglais": 3, "Langue Vivante 2": 2, "Mathematiques": 2, "Education Physique": 2 },
  "A4": { "Philosophie": 6, "Francais": 5, "Histoire-Geographie": 4, "Anglais": 3, "Mathematiques": 4, "Langue Vivante 2": 2, "Education Physique": 2 },
  "B": { "Mathematiques": 5, "Economie": 5, "Francais": 4, "Histoire-Geographie": 4, "Anglais": 3, "Philosophie": 3, "Education Physique": 2 },
  "C": { "Mathematiques": 7, "Physique-Chimie": 6, "SVT": 4, "Francais": 3, "Anglais": 2, "Philosophie": 2, "Education Physique": 2 },
  "D": { "Mathematiques": 5, "Physique-Chimie": 5, "SVT": 6, "Francais": 3, "Anglais": 2, "Philosophie": 2, "Education Physique": 2 },
  "S": { "Mathematiques": 7, "Physique-Chimie": 6, "SVT": 5, "Francais": 3, "Anglais": 2, "Philosophie": 2, "Education Physique": 2 },
  "G1": { "Comptabilite Generale": 6, "Analyse Financiere": 5, "Mathematiques": 4, "Francais": 3, "Anglais": 3, "Droit": 3, "Education Physique": 2 },
  "G2": { "Management": 5, "Marketing": 4, "Comptabilite": 4, "Mathematiques": 3, "Francais": 3, "Anglais": 3, "Education Physique": 2 },
  "G3": { "Informatique": 6, "Algorithmique": 5, "Mathematiques": 4, "Francais": 3, "Anglais": 3, "Philosophie": 2, "Education Physique": 2 },
  "GE": { "Pedagogie": 5, "Psychologie": 4, "Mathematiques": 3, "Francais": 4, "Anglais": 3, "Education Physique": 2, "Philosophie": 2 },
  "GM": { "Marketing": 5, "Communication": 4, "Comptabilite": 3, "Mathematiques": 3, "Francais": 3, "Anglais": 3, "Education Physique": 2 },
  "GC": { "Commerce": 5, "Gestion": 4, "Economie": 3, "Mathematiques": 3, "Francais": 3, "Anglais": 3, "Education Physique": 2 },
}

const mockNotes: NoteEntry[] = [
  {
    id: 1,
    matricule: "2025-BAC-A-001",
    nom: "RAKOTOARISOA",
    prenom: "Jean",
    notes: { "Philosophie": 14, "Francais": 13, "Histoire-Geographie": 12, "Anglais": 11, "Langue Vivante 2": 10, "Mathematiques": 8, "Education Physique": 10 },
    moyenne: 10.29,
    mention: "Passable",
    decision: "Admis",
  },
  {
    id: 2,
    matricule: "2025-BAC-C-001",
    nom: "ANDRIANAIVO",
    prenom: "Marie",
    notes: { "Mathematiques": 17, "Physique-Chimie": 16, "SVT": 15, "Francais": 14, "Anglais": 13, "Philosophie": 12, "Education Physique": 11 },
    moyenne: 14.4,
    mention: "Bien",
    decision: "Admis",
  },
  {
    id: 3,
    matricule: "2025-BAC-G1-001",
    nom: "RAZAFINDRABE",
    prenom: "Hery",
    notes: { "Comptabilite Generale": 12, "Analyse Financiere": 11, "Mathematiques": 10, "Francais": 13, "Anglais": 12, "Droit": 9, "Education Physique": 10 },
    moyenne: 11.1,
    mention: "Assez Bien",
    decision: "Admis",
  },
]

export default function SaisiePage() {
  const [selectedExam, setSelectedExam] = useState("BAC")
  const [selectedSession, setSelectedSession] = useState("2025")
  const [selectedSeries, setSelectedSeries] = useState("all")
  const [selectedEtablissement, setSelectedEtablissement] = useState("all")
  const [bacSeries, setBacSeries] = useState(initialBacSeries)
  const [etablissements, setEtablissements] = useState(initialEtablissements)
  const [notes, setNotes] = useState<NoteEntry[]>(mockNotes)
  const [search, setSearch] = useState("")
  const [saved, setSaved] = useState(false)
  const [addEtablissementOpen, setAddEtablissementOpen] = useState(false)
  const [newEtablissementName, setNewEtablissementName] = useState("")
  const [newEtablissementType, setNewEtablissementType] = useState("LYC")
  const [addSeriesOpen, setAddSeriesOpen] = useState(false)
  const [newSeriesCode, setNewSeriesCode] = useState("")
  const [newSeriesName, setNewSeriesName] = useState("")

  const currentSubjects = useMemo(() => {
    if (selectedExam === "BAC" && selectedSeries !== "all") {
      return subjectsBySeries[selectedSeries] || subjectsBySeries["default"]
    }
    return subjectsBySeries["default"]
  }, [selectedExam, selectedSeries])

  const currentCoefficients = useMemo(() => {
    if (selectedExam === "BAC" && selectedSeries !== "all") {
      return coefficientsBySeries[selectedSeries] || coefficientsBySeries["default"]
    }
    return coefficientsBySeries["default"]
  }, [selectedExam, selectedSeries])

  const filteredNotes = notes.filter(
    (n) =>
      !search ||
      n.matricule.toLowerCase().includes(search.toLowerCase()) ||
      n.nom.toLowerCase().includes(search.toLowerCase()) ||
      n.prenom.toLowerCase().includes(search.toLowerCase())
  )

  const handleNoteChange = (id: number, subject: string, value: string) => {
    const numValue = parseFloat(value) || 0
    setNotes(
      notes.map((note) => {
        if (note.id === id) {
          const updatedNotes = { ...note.notes, [subject]: numValue }
          const coeffs = currentCoefficients
          const totalCoeff = Object.values(coeffs).reduce((a, b) => a + b, 0)
          const totalNotes = Object.entries(updatedNotes).reduce((sum, [subj, note]) => {
            return sum + (note * (coeffs[subj] || 1))
          }, 0)
          const moyenne = totalNotes / totalCoeff
          let mention = "Passable"
          if (moyenne >= 16) mention = "Tres Bien"
          else if (moyenne >= 14) mention = "Bien"
          else if (moyenne >= 12) mention = "Assez Bien"
          else if (moyenne >= 10) mention = "Passable"
          else mention = "Insuffisant"

          return {
            ...note,
            notes: updatedNotes,
            moyenne,
            mention,
            decision: moyenne >= 10 ? "Admis" : "Non Admis",
          }
        }
        return note
      })
    )
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleAddEtablissement = () => {
    if (newEtablissementName.trim()) {
      const code = `${newEtablissementType}${String(etablissements.length + 1).padStart(3, '0')}`
      setEtablissements([...etablissements, { code, name: newEtablissementName }])
      setSelectedEtablissement(code)
      setNewEtablissementName("")
      setAddEtablissementOpen(false)
    }
  }

  const handleAddSeries = () => {
    if (newSeriesCode.trim() && newSeriesName.trim()) {
      setBacSeries([...bacSeries, { code: newSeriesCode.toUpperCase(), name: newSeriesName }])
      setSelectedSeries(newSeriesCode.toUpperCase())
      setNewSeriesCode("")
      setNewSeriesName("")
      setAddSeriesOpen(false)
    }
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Saisie des Notes</h1>
          <p className="mt-1 text-muted-foreground">Saisissez manuellement les notes des candidats</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Importer Fichier
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saved}>
            <Save className="mr-2 h-4 w-4" />
            {saved ? "Enregistre" : "Enregistrer"}
          </Button>
        </div>
      </div>

      {/* Session Selection */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Examen</Label>
            <Select value={selectedExam} onValueChange={(v) => { setSelectedExam(v); if (v !== "BAC") setSelectedSeries("all"); }}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BAC">BAC</SelectItem>
                <SelectItem value="BEPC">BEPC</SelectItem>
                <SelectItem value="CEPE">CEPE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {selectedExam === "BAC" && (
            <div className="flex flex-col gap-2">
              <Label className="text-sm">Serie</Label>
              <div className="flex gap-2">
                <Select value={selectedSeries} onValueChange={setSelectedSeries}>
                  <SelectTrigger className="w-56 bg-background">
                    <SelectValue placeholder="Toutes les series" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les series</SelectItem>
                    {bacSeries.map((serie) => (
                      <SelectItem key={serie.code} value={serie.code}>
                        {serie.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Dialog open={addSeriesOpen} onOpenChange={setAddSeriesOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9">
                      <Plus className="h-4 w-4" />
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
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Etablissement</Label>
            <div className="flex gap-2">
              <Select value={selectedEtablissement} onValueChange={setSelectedEtablissement}>
                <SelectTrigger className="w-56 bg-background">
                  <SelectValue placeholder="Tous les etablissements" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les etablissements</SelectItem>
                  {etablissements.map((etab) => (
                    <SelectItem key={etab.code} value={etab.code}>
                      {etab.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={addEtablissementOpen} onOpenChange={setAddEtablissementOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9">
                    <Plus className="h-4 w-4" />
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
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Session</Label>
            <Select value={selectedSession} onValueChange={setSelectedSession}>
              <SelectTrigger className="w-32 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm">Rechercher</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Matricule, nom ou prenom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              {selectedExam}{selectedExam === "BAC" && selectedSeries !== "all" ? ` - Serie ${selectedSeries}` : ""} - Session {selectedSession}
              {selectedEtablissement !== "all" && ` - ${etablissements.find(e => e.code === selectedEtablissement)?.name}`}
            </CardTitle>
            <Badge variant="outline">{filteredNotes.length} candidats</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Matricule</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Nom</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Prenom</th>
                  {currentSubjects.map((subject) => (
                    <th key={subject} scope="col" className="px-3 py-3 text-center font-semibold text-foreground text-xs">
                      {subject}
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3 text-center font-semibold text-foreground">Moyenne</th>
                  <th scope="col" className="px-3 py-3 text-center font-semibold text-foreground">Decision</th>
                </tr>
              </thead>
              <tbody>
                {filteredNotes.map((note) => (
                  <tr key={note.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{note.matricule}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{note.nom}</td>
                    <td className="px-4 py-3 text-foreground">{note.prenom}</td>
                    {currentSubjects.map((subject) => (
                      <td key={subject} className="px-3 py-3">
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          step="0.5"
                          value={note.notes[subject] || ""}
                          onChange={(e) => handleNoteChange(note.id, subject, e.target.value)}
                          className="w-16 h-8 bg-background text-center text-xs"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-3 text-center">
                      <span className={`font-semibold ${note.moyenne >= 10 ? "text-secondary" : "text-destructive"}`}>
                        {note.moyenne.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <Badge className={note.decision === "Admis" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                        {note.decision}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {filteredNotes.length === 0 && (
                  <tr>
                    <td colSpan={currentSubjects.length + 5} className="px-6 py-10 text-center text-muted-foreground">
                      Aucun candidat trouve.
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
