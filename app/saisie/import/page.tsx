"use client"

import { useState } from "react"
import { Upload, CheckCircle, XCircle, AlertTriangle, Download, Eye, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface ImportRow {
  id: number
  matricule: string
  nom: string
  prenom: string
  status: "valide" | "erreur" | "avertissement"
  errors: string[]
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

const etablissements = [
  { code: "LYC001", name: "Lycée Antananarivo" },
  { code: "LYC002", name: "Lycée Diego Suarez" },
  { code: "LYC003", name: "Lycée Mahajanga" },
  { code: "LYC004", name: "Lycée Joffre" },
  { code: "LYC005", name: "Lycée Antsirabe" },
  { code: "CEP001", name: "Ecole Primaire Antananarivo" },
  { code: "CEP002", name: "Ecole Primaire Mahajanga" },
]

const mockImportRows: ImportRow[] = [
  {
    id: 1,
    matricule: "2025-BAC-A-001",
    nom: "RAKOTOARISOA",
    prenom: "Jean",
    status: "valide",
    errors: [],
  },
  {
    id: 2,
    matricule: "2025-BAC-C-001",
    nom: "ANDRIANAIVO",
    prenom: "Marie",
    status: "valide",
    errors: [],
  },
  {
    id: 3,
    matricule: "INVALID-003",
    nom: "RAZAFINDRABE",
    prenom: "Hery",
    status: "erreur",
    errors: ["Format de matricule invalide", "Note en Mathematiques hors limite (25)"],
  },
  {
    id: 4,
    matricule: "2025-BAC-A-002",
    nom: "RASOANAIVO",
    prenom: "Noro",
    status: "avertissement",
    errors: ["Moyenne calculee proche du seuil d'admission"],
  },
  {
    id: 5,
    matricule: "2025-BAC-G1-001",
    nom: "RAHARISON",
    prenom: "Rado",
    status: "erreur",
    errors: ["Candidat deja existe dans la base"],
  },
]

export default function SaisieImportPage() {
  const [selectedExam, setSelectedExam] = useState("BAC")
  const [selectedSession, setSelectedSession] = useState("2025")
  const [selectedSeries, setSelectedSeries] = useState("all")
  const [selectedEtablissement, setSelectedEtablissement] = useState("all")
  const [bacSeries, setBacSeries] = useState(initialBacSeries)
  const [fileUploaded, setFileUploaded] = useState(false)
  const [importRows, setImportRows] = useState<ImportRow[]>([])
  const [selectedRow, setSelectedRow] = useState<ImportRow | null>(null)
  const [addSeriesOpen, setAddSeriesOpen] = useState(false)
  const [newSeriesCode, setNewSeriesCode] = useState("")
  const [newSeriesName, setNewSeriesName] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState("")
  const [importResults, setImportResults] = useState<any>(null)

  const handleFileUpload = async () => {
    if (!file) {
      setImportError("Veuillez sélectionner un fichier")
      return
    }

    setImporting(true)
    setImportError("")

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/import-notes', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        setImportResults(data.results)
        setFileUploaded(true)
        // Convertir les résultats en format ImportRow
        const rows: ImportRow[] = data.results.details.map((d: any, idx: number) => ({
          id: idx + 1,
          matricule: d.matricule,
          nom: "N/A",
          prenom: "N/A",
          status: d.status === 'success' ? 'valide' : 'erreur',
          errors: d.status === 'error' ? [d.error] : []
        }))
        setImportRows(rows)
      } else {
        setImportError(data.error || "Erreur lors de l'import")
      }
    } catch (error) {
      setImportError("Erreur de connexion au serveur")
    } finally {
      setImporting(false)
    }
  }

  const handleValidate = () => {
    alert("Import valide avec succes !")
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

  const stats = {
    total: importRows.length,
    valide: importRows.filter((r) => r.status === "valide").length,
    erreur: importRows.filter((r) => r.status === "erreur").length,
    avertissement: importRows.filter((r) => r.status === "avertissement").length,
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Import de Fichier</h1>
        <p className="mt-1 text-muted-foreground">
          Importez un fichier de notes et validez les donnees
          {selectedExam === "BAC" && selectedSeries !== "all" && ` - Serie ${selectedSeries}`}
          {selectedEtablissement !== "all" && ` - ${etablissements.find(e => e.code === selectedEtablissement)?.name}`}
        </p>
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
        </CardContent>
      </Card>

      {!fileUploaded ? (
        /* Upload Section */
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Selectionner le fichier a importer</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/50 p-10">
              <Upload className="mb-4 h-12 w-12 text-muted-foreground/40" />
              <p className="mb-2 text-sm font-medium text-foreground">Deposez votre fichier ici</p>
              <p className="mb-4 text-xs text-muted-foreground">Formats acceptes : .csv (max 50 Mo)</p>
              <div className="w-full max-w-md">
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full text-sm border border-border rounded-md p-2 bg-background"
                />
                {file && <p className="mt-2 text-sm text-primary">Fichier selectionne: {file.name}</p>}
              </div>
              {importError && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-destructive/10 p-3">
                  <XCircle className="h-5 w-5 text-destructive" />
                  <p className="text-sm text-destructive">{importError}</p>
                </div>
              )}
              <Button 
                onClick={handleFileUpload} 
                disabled={!file || importing}
                className="mt-4"
              >
                <Upload className="mr-2 h-4 w-4" />
                {importing ? 'Import en cours...' : 'Importer'}
              </Button>
              <Button 
                variant="outline"
                onClick={() => window.open('/import-template.csv', '_blank')}
                className="mt-2"
              >
                <Download className="mr-2 h-4 w-4" />
                Telecharger Template CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Validation Report */
        <>
          {/* Stats */}
          <div className="mb-6 grid gap-4 sm:grid-cols-4">
            <Card className="border-border bg-card">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total lignes</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-600/10 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.valide}</p>
                  <p className="text-xs text-muted-foreground">Valides</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <XCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.erreur}</p>
                  <p className="text-xs text-muted-foreground">Erreurs</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border bg-card">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.avertissement}</p>
                  <p className="text-xs text-muted-foreground">Avertissements</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Validation Table */}
          <Card className="mb-6 border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Rapport de Validation</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Exporter rapport
                  </Button>
                  <Button size="sm" onClick={handleValidate} disabled={stats.erreur > 0}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Valider l'import
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" role="table">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Ligne</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Matricule</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Nom</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Prenom</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Statut</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Erreurs</th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importRows.map((row) => (
                      <tr key={row.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{row.id}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{row.matricule}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{row.nom}</td>
                        <td className="px-4 py-3 text-foreground">{row.prenom}</td>
                        <td className="px-4 py-3">
                          {row.status === "valide" && (
                            <Badge className="bg-green-600 text-white">Valide</Badge>
                          )}
                          {row.status === "erreur" && (
                            <Badge className="bg-destructive text-destructive-foreground">Erreur</Badge>
                          )}
                          {row.status === "avertissement" && (
                            <Badge className="bg-amber-500 text-white">Avertissement</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">
                          {row.errors.join(", ")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {row.status !== "valide" && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedRow(row)}>
                                  <Eye className="mr-1 h-3.5 w-3.5" />
                                  Corriger
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Corriger la ligne {row.id}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 pt-4">
                                  <div className="space-y-2">
                                    <Label>Matricule</Label>
                                    <input
                                      type="text"
                                      defaultValue={row.matricule}
                                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Erreurs detectees</Label>
                                    <div className="space-y-1">
                                      {row.errors.map((error, idx) => (
                                        <div key={idx} className="flex items-start gap-2 text-sm text-destructive">
                                          <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                          <span>{error}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex justify-end gap-2 pt-4">
                                    <Button variant="outline" onClick={() => setSelectedRow(null)}>
                                      Annuler
                                    </Button>
                                    <Button onClick={() => setSelectedRow(null)}>
                                      Enregistrer
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
