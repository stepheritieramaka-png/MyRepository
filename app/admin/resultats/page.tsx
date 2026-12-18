"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import { Upload, Search, Download, Eye, Lock, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface DbResult {
  id: string
  moyenne: number
  decision: string
  mention: string | null
  rang: number | null
  codeVerification: string
  candidat: { matricule: string; nom: string; prenom: string }
  exam: { id: string; type: string; year: number; nom: string }
}

const DECISION_LABELS: Record<string, string> = {
  ADMIS: "Admis",
  AJOURNE: "Second Tour",
  NON_ADMIS: "Ajourné",
}

const MENTION_LABELS: Record<string, string> = {
  TRES_BIEN: "Très Bien",
  BIEN: "Bien",
  ASSEZ_BIEN: "Assez Bien",
  PASSABLE: "Passable",
  INSUFFISANT: "Insuffisant",
}

export default function AdminResultatsPage() {
  const [examType, setExamType] = useState<string>("BAC")
  const [session, setSession] = useState("2025")
  const [search, setSearch] = useState("")
  const [showImport, setShowImport] = useState(false)
  const [importDone, setImportDone] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState("")
  const [importResults, setImportResults] = useState<any>(null)
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [allResults, setAllResults] = useState<DbResult[]>([])
  const [exams, setExams] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/results?all=1")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setAllResults(data))
      .catch(() => {})
    fetch("/api/exams")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setExams(data))
      .catch(() => {})
  }, [])

  const currentExam = useMemo(
    () => exams.find((e) => e.type === examType && e.year === parseInt(session)),
    [exams, examType, session]
  )

  const filteredResults = useMemo(() => {
    return allResults
      .filter((r) => r.exam.type === examType && r.exam.year === parseInt(session))
      .filter((r) =>
        !search ||
        r.candidat.matricule.toLowerCase().includes(search.toLowerCase()) ||
        r.candidat.nom.toLowerCase().includes(search.toLowerCase()) ||
        r.candidat.prenom.toLowerCase().includes(search.toLowerCase())
      )
      .slice(0, 25)
  }, [allResults, examType, session, search])

  async function handleImport() {
    if (!file) {
      setImportError("Veuillez sélectionner un fichier")
      return
    }

    setImporting(true)
    setImportError("")
    setImportDone(false)
    setImportResults(null)

    const formData = new FormData()
    formData.append('file', file)
    if (currentExam?.id) formData.append('examId', currentExam.id)
    else {
      setImportError("Aucun examen trouvé pour ce type et cette session")
      setImporting(false)
      return
    }

    try {
      const response = await fetch('/api/import-notes', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        setImportResults(data.results)
        setImportDone(true)
      } else {
        setImportError(data.error || "Erreur lors de l'import")
      }
    } catch (error) {
      setImportError("Erreur de connexion au serveur")
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestion des Resultats</h1>
          <p className="mt-1 text-sm text-muted-foreground">Importez, gerez et publiez les resultats d{"'"}examens</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={() => window.open('/import-template.csv', '_blank')}>
            <Download className="mr-2 h-4 w-4" />
            Telecharger Template CSV
          </Button>
          <Button size="sm" onClick={() => setShowImport(!showImport)}>
            <Upload className="mr-2 h-4 w-4" />
            Importer des Notes
          </Button>
        </div>
      </div>

      {/* Import Section */}
      {showImport && (
        <Card className="mb-6 border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Importation de Notes</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {importDone ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 rounded-lg bg-secondary/10 p-4">
                  <CheckCircle className="h-6 w-6 text-secondary" />
                  <div>
                    <p className="font-semibold text-foreground">Import reussi</p>
                    <p className="text-sm text-muted-foreground">{importResults?.success} notes importees avec succes, {importResults?.errors} erreurs.</p>
                  </div>
                </div>
                {importResults?.details && importResults.details.filter((d: any) => d.status === 'error').length > 0 && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                    <p className="font-semibold text-destructive mb-2">Erreurs ({importResults.details.filter((d: any) => d.status === 'error').length})</p>
                    <div className="max-h-40 overflow-y-auto text-sm">
                      {importResults.details.filter((d: any) => d.status === 'error').map((d: any, idx: number) => (
                        <div key={idx} className="py-1 text-muted-foreground">{d.matricule}: {d.error}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/50 p-10">
                  <div className="text-center w-full max-w-md">
                    <Upload className="mx-auto h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-3 text-sm font-medium text-foreground">Deposez votre fichier ici</p>
                    <p className="mt-1 text-xs text-muted-foreground">Formats acceptes : .csv (max 50 Mo)</p>
                    <div className="mt-4 w-full">
                      <input
                        type="file"
                        accept=".csv"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="w-full text-sm border border-border rounded-md p-2 bg-background"
                      />
                    </div>
                    {file && <p className="mt-2 text-sm text-primary">Fichier selectionne: {file.name}</p>}
                  </div>
                </div>
                {importError && (
                  <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4">
                    <XCircle className="h-6 w-6 text-destructive" />
                    <p className="text-sm text-destructive">{importError}</p>
                  </div>
                )}
                <Button 
                  onClick={handleImport} 
                  disabled={!file || importing}
                  className="w-full"
                >
                  {importing ? 'Import en cours...' : 'Importer'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Examen</Label>
            <Select value={examType} onValueChange={setExamType}>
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
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Session</Label>
            <Select value={session} onValueChange={setSession}>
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
                placeholder="Nom, prenom ou matricule..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              Resultats {examType} - Session {session}
            </CardTitle>
            <Badge variant="outline">{filteredResults.length} resultats affiches</Badge>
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
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Moyenne</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Mention</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Decision</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Rang</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((r, idx) => (
                  <tr key={r.id} className={`border-b border-border last:border-b-0 ${idx % 2 === 0 ? "" : "bg-muted/10"}`}>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.candidat.matricule}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{r.candidat.nom}</td>
                    <td className="px-4 py-3 text-foreground">{r.candidat.prenom}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-semibold ${r.moyenne >= 10 ? "text-secondary" : "text-destructive"}`}>
                        {r.moyenne.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="outline" className="text-xs">{MENTION_LABELS[r.mention || ""] || "-"}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge className={r.decision === "ADMIS" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                        {DECISION_LABELS[r.decision] || r.decision}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center text-muted-foreground">{r.rang ?? "-"}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Eye className="h-3.5 w-3.5" />
                          <span className="sr-only">Voir</span>
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Lock className="h-3.5 w-3.5" />
                          <span className="sr-only">Verrouiller</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
