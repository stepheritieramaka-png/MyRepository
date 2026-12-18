"use client"

import { useState, useEffect } from "react"
import { Upload, CheckCircle, XCircle, AlertTriangle, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"

interface ImportRow {
  id: number
  matricule: string
  status: "valide" | "erreur"
  errors: string[]
}

export default function SaisieImportPage() {
  const [exams, setExams] = useState<any[]>([])
  const [examId, setExamId] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState("")
  const [fileUploaded, setFileUploaded] = useState(false)
  const [importRows, setImportRows] = useState<ImportRow[]>([])
  const [importSummary, setImportSummary] = useState<{ success: number; errors: number; total: number } | null>(null)

  useEffect(() => {
    fetch("/api/exams")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setExams(data)
          if (data.length > 0) setExamId(data[0].id)
        }
      })
      .catch(() => {})
  }, [])

  const selectedExam = exams.find((e) => e.id === examId)

  const handleFileUpload = async () => {
    if (!file) {
      setImportError("Veuillez sélectionner un fichier")
      return
    }
    if (!examId) {
      setImportError("Veuillez sélectionner un examen")
      return
    }

    setImporting(true)
    setImportError("")

    const formData = new FormData()
    formData.append("file", file)
    formData.append("examId", examId)

    try {
      const response = await fetch("/api/import-notes", {
        method: "POST",
        body: formData,
      })
      const data = await response.json()

      if (response.ok) {
        const details = data.results?.details || []
        const rows: ImportRow[] = details.map((d: any, idx: number) => ({
          id: idx + 1,
          matricule: d.matricule || "-",
          status: d.status === "success" ? "valide" : "erreur",
          errors: d.error ? [d.error] : [],
        }))
        setImportRows(rows)
        setImportSummary({
          success: data.results?.success ?? 0,
          errors: (data.results?.errors ?? 0),
          total: data.results?.total ?? rows.length,
        })
        setFileUploaded(true)
      } else {
        setImportError(data.error || "Erreur lors de l'import")
      }
    } catch {
      setImportError("Erreur de connexion au serveur")
    } finally {
      setImporting(false)
    }
  }

  const stats = {
    total: importSummary?.total ?? importRows.length,
    valide: importSummary?.success ?? importRows.filter((r) => r.status === "valide").length,
    erreur: importSummary?.errors ?? importRows.filter((r) => r.status === "erreur").length,
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Import de Fichier</h1>
        <p className="mt-1 text-muted-foreground">
          Importez un fichier CSV de notes pour un examen
          {selectedExam ? ` — ${selectedExam.type} ${selectedExam.session === "RATTRAPAGE" ? "(Rattrapage)" : ""} ${selectedExam.year}` : ""}
        </p>
      </div>

      {/* Exam Selection */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm">Examen</Label>
            <Select value={examId} onValueChange={setExamId}>
              <SelectTrigger className="w-80 bg-background">
                <SelectValue placeholder="Sélectionnez un examen" />
              </SelectTrigger>
              <SelectContent>
                {exams.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.type} {e.session === "RATTRAPAGE" ? "(Rattrapage)" : ""} {e.year} — {e.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {!fileUploaded ? (
        /* Upload Section */
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Format du fichier CSV attendu</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="mb-4 text-sm text-muted-foreground">
              Première ligne = en-tête. Ensuite une ligne par candidat :{" "}
              <code className="rounded bg-muted px-1 text-xs">matricule;note_matiere1;note_matiere2;...</code>{" "}
              — les notes correspondent à l'ordre des matières de l'examen, séparées par <code className="rounded bg-muted px-1 text-xs">;</code> ou <code className="rounded bg-muted px-1 text-xs">,</code>.
            </p>
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/50 p-10">
              <Upload className="mb-4 h-12 w-12 text-muted-foreground/40" />
              <p className="mb-2 text-sm font-medium text-foreground">Déposez votre fichier ici</p>
              <p className="mb-4 text-xs text-muted-foreground">Formats acceptés : .csv (max 50 Mo)</p>
              <div className="w-full max-w-md">
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full text-sm border border-border rounded-md p-2 bg-background"
                />
                {file && <p className="mt-2 text-sm text-primary">Fichier sélectionné : {file.name}</p>}
              </div>
              {importError && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-destructive/10 p-3">
                  <XCircle className="h-5 w-5 text-destructive" />
                  <p className="text-sm text-destructive">{importError}</p>
                </div>
              )}
              <Button
                onClick={handleFileUpload}
                disabled={!file || importing || !examId}
                className="mt-4"
              >
                <Upload className="mr-2 h-4 w-4" />
                {importing ? "Import en cours..." : "Importer"}
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open("/import-template.csv", "_blank")}
                className="mt-2"
              >
                <Download className="mr-2 h-4 w-4" />
                Télécharger Template CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Validation Report */
        <>
          {/* Stats */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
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
                  <p className="text-xs text-muted-foreground">Validées</p>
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
          </div>

          {/* Import already applied — results are saved */}
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border px-6 py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Rapport d'import</CardTitle>
                <Badge className="bg-secondary text-secondary-foreground">
                  {stats.valide} résultats enregistrés
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" role="table">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Ligne</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Matricule</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Statut</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Erreur</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importRows.map((row) => (
                      <tr key={row.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{row.id}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{row.matricule}</td>
                        <td className="px-4 py-3">
                          {row.status === "valide" ? (
                            <Badge className="bg-green-600 text-white">Validé</Badge>
                          ) : (
                            <Badge className="bg-destructive text-destructive-foreground">
                              <AlertTriangle className="mr-1 h-3 w-3" /> Erreur
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">
                          {row.errors.join(", ") || "-"}
                        </td>
                      </tr>
                    ))}
                    {importRows.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-muted-foreground">
                          Aucune ligne à afficher.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="mt-4">
            <Button variant="outline" onClick={() => { setFileUploaded(false); setImportRows([]); setImportSummary(null); setFile(null) }}>
              Nouvel import
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
