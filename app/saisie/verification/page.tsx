"use client"

import { useState, useEffect, useMemo } from "react"
import { Eye, CheckCircle, AlertTriangle, Search, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

const MENTION_LABELS: Record<string, string> = {
  TRES_BIEN: "Très Bien",
  BIEN: "Bien",
  ASSEZ_BIEN: "Assez Bien",
  PASSABLE: "Passable",
  INSUFFISANT: "Insuffisant",
}

const DECISION_LABELS: Record<string, string> = {
  ADMIS: "Admis",
  AJOURNE: "Ajourné",
  NON_ADMIS: "Non admis",
}

export default function SaisieVerificationPage() {
  const [exams, setExams] = useState<any[]>([])
  const [examId, setExamId] = useState("")
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingResults, setLoadingResults] = useState(false)
  const [search, setSearch] = useState("")
  const [validated, setValidated] = useState(false)
  const [validating, setValidating] = useState(false)

  useEffect(() => {
    fetch("/api/exams")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setExams(data)
          const first = data[0]
          if (first) {
            setExamId(first.id)
            setValidated(!!first.published)
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!examId) return
    setLoadingResults(true)
    fetch(`/api/results?all=1&examId=${examId}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setResults(data))
      .catch(() => setResults([]))
      .finally(() => setLoadingResults(false))
    const exam = exams.find((e) => e.id === examId)
    setValidated(!!exam?.published)
  }, [examId])

  const selectedExam = exams.find((e) => e.id === examId)

  const filteredData = results.filter(
    (d) =>
      !search ||
      (d.candidat?.matricule || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.candidat?.nom || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.candidat?.prenom || "").toLowerCase().includes(search.toLowerCase())
  )

  const stats = useMemo(() => {
    const admis = results.filter((d) => d.decision === "ADMIS").length
    const total = results.length
    const avg = total > 0 ? results.reduce((s, d) => s + (d.moyenne || 0), 0) / total : 0
    return { total, admis, nonAdmis: total - admis, moyenne: avg }
  }, [results])

  const handleValidate = async () => {
    if (!examId) return
    if (!confirm("Êtes-vous sûr de vouloir publier ces résultats ? Cette action sera enregistrée dans le journal d'audit.")) {
      return
    }
    setValidating(true)
    try {
      const res = await fetch(`/api/exams/${examId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: true }),
      })
      if (res.ok) {
        setValidated(true)
        setExams((prev) => prev.map((e) => (e.id === examId ? { ...e, published: true } : e)))
      } else {
        const data = await res.json().catch(() => ({}))
        alert(data.error || "Erreur lors de la publication")
      }
    } catch {
      alert("Erreur réseau")
    } finally {
      setValidating(false)
    }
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
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Vérification et Aperçu</h1>
          <p className="mt-1 text-muted-foreground">Vérifiez les moyennes, mentions et décisions avant publication</p>
        </div>
        <Button onClick={handleValidate} disabled={validated || validating || !examId}>
          <CheckCircle className="mr-2 h-4 w-4" />
          {validated ? "Publié" : validating ? "Publication..." : "Publier les résultats"}
        </Button>
      </div>

      {/* Session Selection */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm">Examen</Label>
            <Select value={examId} onValueChange={setExamId}>
              <SelectTrigger className="w-72 bg-background">
                <SelectValue placeholder="Sélectionnez un examen" />
              </SelectTrigger>
              <SelectContent>
                {exams.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.type} {e.session === "RATTRAPAGE" ? "(Rattrapage)" : ""} {e.year} — {e.published ? "Publié" : "Non publié"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-sm">Rechercher</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Matricule, nom ou prénom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total candidats</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-600/10 text-green-600">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.admis}</p>
              <p className="text-xs text-muted-foreground">Admis</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.nonAdmis}</p>
              <p className="text-xs text-muted-foreground">Non admis</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.moyenne.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Moyenne générale</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Success Rate */}
      <Card className="mb-6 border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Taux de réussite{selectedExam ? ` — ${selectedExam.type} ${selectedExam.year}` : ""}</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Candidats admis</span>
              <span className="font-semibold">
                {stats.total > 0 ? ((stats.admis / stats.total) * 100).toFixed(1) : "0"}%
              </span>
            </div>
            <Progress value={stats.total > 0 ? (stats.admis / stats.total) * 100 : 0} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Verification Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Aperçu des résultats</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loadingResults ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Matricule</th>
                    <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Nom</th>
                    <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Prénom</th>
                    <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Moyenne</th>
                    <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Mention</th>
                    <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Décision</th>
                    <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Rang</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((d) => (
                    <tr key={d.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{d.candidat?.matricule}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{d.candidat?.nom}</td>
                      <td className="px-4 py-3 text-foreground">{d.candidat?.prenom}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`font-semibold ${(d.moyenne || 0) >= 10 ? "text-secondary" : "text-destructive"}`}>
                          {(d.moyenne || 0).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline">{MENTION_LABELS[d.mention] || "-"}</Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge className={d.decision === "ADMIS" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                          {DECISION_LABELS[d.decision] || d.decision}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {d.rang ? `#${d.rang}` : "-"}
                      </td>
                    </tr>
                  ))}
                  {filteredData.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                        Aucun résultat trouvé.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
