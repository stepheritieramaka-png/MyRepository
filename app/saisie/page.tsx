"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Save, Upload, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

interface Matiere {
  id: string
  nom: string
  coefficient: number
  ordre: number
}

interface NoteEntry {
  id: string
  matricule: string
  nom: string
  prenom: string
  centreExamen: string | null
  region: string | null
  notes: Record<string, number>
  moyenne: number
  decision: string
  mention: string | null
}

interface ExamOption {
  id: string
  type: string
  session: string
  year: number
  nom: string
  published: boolean
}

const EXAM_TYPES = ["CEPE", "BEPC", "BAC", "CAP", "CONCOURS"]
const SESSIONS = [
  { value: "NORMALE", label: "Normale" },
  { value: "RATTRAPAGE", label: "Rattrapage" },
]

export default function SaisiePage() {
  const router = useRouter()
  const [exams, setExams] = useState<ExamOption[]>([])
  const [matieres, setMatieres] = useState<Matiere[]>([])
  const [entries, setEntries] = useState<NoteEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [saveSummary, setSaveSummary] = useState("")
  const [search, setSearch] = useState("")

  const [selectedType, setSelectedType] = useState("BAC")
  const [selectedSession, setSelectedSession] = useState("NORMALE")
  const [selectedYear, setSelectedYear] = useState("")
  const [examId, setExamId] = useState("")

  const years = useMemo(() => [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a), [exams])

  // Charger la liste des examens
  useEffect(() => {
    fetch("/api/exams")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setExams(data)
          if (data.length > 0 && !selectedYear) setSelectedYear(String(data[0].year))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Résoudre l'examen correspondant aux filtres
  useEffect(() => {
    const match = exams.find(
      (e) => e.type === selectedType && e.session === selectedSession && e.year === parseInt(selectedYear)
    )
    setExamId(match?.id || "")
    setMatieres([])
    setEntries([])
  }, [exams, selectedType, selectedSession, selectedYear])

  // Charger les notes de l'examen sélectionné
  const loadNotes = useCallback(() => {
    if (!examId) return
    setLoadingNotes(true)
    fetch(`/api/notes?examId=${examId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setMatieres(data.matieres || [])
          setEntries(
            (data.results || []).map((r: any) => ({
              id: r.id,
              matricule: r.matricule,
              nom: r.nom,
              prenom: r.prenom,
              centreExamen: r.centreExamen,
              region: r.region,
              notes: r.notes || {},
              moyenne: r.moyenne,
              decision: r.decision,
              mention: r.mention,
            }))
          )
        }
      })
      .catch(() => {})
      .finally(() => setLoadingNotes(false))
  }, [examId])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const filteredEntries = entries.filter(
    (e) =>
      !search ||
      e.matricule.toLowerCase().includes(search.toLowerCase()) ||
      e.nom.toLowerCase().includes(search.toLowerCase()) ||
      e.prenom.toLowerCase().includes(search.toLowerCase())
  )

  const handleNoteChange = (id: string, matiereId: string, value: string) => {
    const numValue = value === "" ? 0 : parseFloat(value)
    if (isNaN(numValue)) return
    setEntries(
      entries.map((entry) => {
        if (entry.id !== id) return entry
        const updatedNotes = { ...entry.notes, [matiereId]: Math.min(20, Math.max(0, numValue)) }
        const totalCoeff = matieres.reduce((s, m) => s + m.coefficient, 0)
        const total = matieres.reduce((s, m) => s + (updatedNotes[m.id] || 0) * m.coefficient, 0)
        const moyenne = Math.round((total / totalCoeff) * 100) / 100
        let mention = "Insuffisant"
        if (moyenne >= 16) mention = "TRES_BIEN"
        else if (moyenne >= 14) mention = "BIEN"
        else if (moyenne >= 12) mention = "ASSEZ_BIEN"
        else if (moyenne >= 10) mention = "PASSABLE"
        return { ...entry, notes: updatedNotes, moyenne, mention }
      })
    )
  }

  const handleSave = async () => {
    if (!examId || saving) return
    setSaving(true)
    setSaveError("")
    setSaveSummary("")
    try {
      const payload = {
        examId,
        entries: entries.map((e) => ({ matricule: e.matricule, notes: e.notes })),
      }
      const res = await fetch("/api/results/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setSaveError(data.error || "Erreur lors de l'enregistrement")
      } else {
        setSaveSummary(`${data.results?.success ?? 0} résultats enregistrés, ${data.results?.errors ?? 0} erreurs`)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
        loadNotes()
      }
    } catch {
      setSaveError("Erreur réseau")
    } finally {
      setSaving(false)
    }
  }

  const mentionLabel = (m: string | null) => {
    switch (m) {
      case "TRES_BIEN": return "Très Bien"
      case "BIEN": return "Bien"
      case "ASSEZ_BIEN": return "Assez Bien"
      case "PASSABLE": return "Passable"
      default: return "-"
    }
  }

  const decisionBadge = (d: string) => {
    const colors: Record<string, string> = {
      ADMIS: "bg-secondary/10 text-secondary",
      AJOURNE: "bg-amber-100 text-amber-700",
      NON_ADMIS: "bg-destructive/10 text-destructive",
    }
    return colors[d] || "bg-muted text-muted-foreground"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Saisie des Notes</h1>
          <p className="mt-1 text-muted-foreground">Saisissez manuellement les notes des candidats</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={() => router.push("/saisie/import")}>
            <Upload className="mr-2 h-4 w-4" />
            Importer Fichier
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving || !examId || entries.length === 0}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Enregistrement..." : saved ? "Enregistré" : "Enregistrer"}
          </Button>
        </div>
      </div>

      {saveSummary && (
        <div className="mb-4 rounded-lg border border-secondary/30 bg-secondary/10 px-4 py-3 text-sm text-secondary">
          {saveSummary}
        </div>
      )}
      {saveError && (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {saveError}
        </div>
      )}

      {/* Session Selection */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Examen</Label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-40 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXAM_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t === "CONCOURS" ? "Concours" : t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Session</Label>
            <Select value={selectedSession} onValueChange={setSelectedSession}>
              <SelectTrigger className="w-40 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SESSIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Année</Label>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32 bg-background">
                <SelectValue placeholder="Année" />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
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
              {selectedType} - {SESSIONS.find((s) => s.value === selectedSession)?.label} - {selectedYear}
            </CardTitle>
            <Badge variant="outline">{filteredEntries.length} candidats</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!examId ? (
            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
              Aucun examen trouvé pour cette combinaison type / session / année.
            </p>
          ) : loadingNotes ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : entries.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
              Aucun résultat pour cet examen. Importez un fichier ou saisissez les notes.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Matricule</th>
                    <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Nom</th>
                    <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Prenom</th>
                    {matieres.map((m) => (
                      <th key={m.id} scope="col" className="px-3 py-3 text-center font-semibold text-foreground text-xs">
                        {m.nom} (coef {m.coefficient})
                      </th>
                    ))}
                    <th scope="col" className="px-3 py-3 text-center font-semibold text-foreground">Moyenne</th>
                    <th scope="col" className="px-3 py-3 text-center font-semibold text-foreground">Mention</th>
                    <th scope="col" className="px-3 py-3 text-center font-semibold text-foreground">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry) => (
                    <tr key={entry.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                      <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{entry.matricule}</td>
                      <td className="px-4 py-2 font-medium text-foreground">{entry.nom}</td>
                      <td className="px-4 py-2 text-foreground">{entry.prenom}</td>
                      {matieres.map((m) => (
                        <td key={m.id} className="px-2 py-2">
                          <Input
                            type="number"
                            min={0}
                            max={20}
                            step={0.25}
                            className="h-8 w-16 text-center text-xs"
                            value={entry.notes[m.id] ?? ""}
                            onChange={(e) => handleNoteChange(entry.id, m.id, e.target.value)}
                          />
                        </td>
                      ))}
                      <td className="px-3 py-2 text-center font-semibold text-foreground">
                        {entry.moyenne.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-center text-xs text-muted-foreground">
                        {mentionLabel(entry.mention)}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${decisionBadge(entry.decision)}`}>
                          {entry.decision === "ADMIS" ? "Admis" : entry.decision === "AJOURNE" ? "Ajourné" : "Non admis"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
