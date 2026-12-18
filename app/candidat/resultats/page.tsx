"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, Download, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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

export default function CandidatResultatsPage() {
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterExam, setFilterExam] = useState("all")
  const [filterYear, setFilterYear] = useState("all")

  useEffect(() => {
    fetch("/api/candidat")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setResults(data?.candidat?.resultats || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const years = useMemo(
    () => [...new Set(results.map((r) => String(r.exam?.year)))].sort((a, b) => Number(b) - Number(a)),
    [results]
  )

  const filteredResults = results.filter((r) => {
    const matchSearch =
      !search ||
      (r.exam?.type || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.exam?.nom || "").toLowerCase().includes(search.toLowerCase())
    const matchExam = filterExam === "all" || r.exam?.type === filterExam
    const matchYear = filterYear === "all" || String(r.exam?.year) === filterYear
    return matchSearch && matchExam && matchYear
  })

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Mes Résultats</h1>
        <p className="text-muted-foreground">Consultez tous vos résultats d'examens</p>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-sm">Rechercher</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Examen, session..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm">Examen</label>
            <Select value={filterExam} onValueChange={setFilterExam}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                {["CEPE", "BEPC", "BAC", "CAP", "CONCOURS"].map((t) => (
                  <SelectItem key={t} value={t}>{t === "CONCOURS" ? "Concours" : t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm">Année</label>
            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger className="w-32 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" disabled>
            <Download className="mr-2 h-4 w-4" />
            Exporter
          </Button>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Liste des Résultats</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Examen</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Moyenne</TableHead>
                <TableHead>Mention</TableHead>
                <TableHead>Décision</TableHead>
                <TableHead>Rang</TableHead>
                <TableHead>Code Vérification</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResults.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.exam?.type} {r.exam?.year}</TableCell>
                  <TableCell>{r.exam?.session === "RATTRAPAGE" ? "Rattrapage" : "Normale"}</TableCell>
                  <TableCell>{r.moyenne?.toFixed(2)}</TableCell>
                  <TableCell>{MENTION_LABELS[r.mention] || "-"}</TableCell>
                  <TableCell>
                    <Badge className={r.decision === "ADMIS" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                      {DECISION_LABELS[r.decision] || r.decision}
                    </Badge>
                  </TableCell>
                  <TableCell>{r.rang ?? "-"}</TableCell>
                  <TableCell className="font-mono text-xs">{r.codeVerification}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{r.exam?.published ? "Publié" : "Non publié"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredResults.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="px-6 py-10 text-center text-muted-foreground">
                    Aucun résultat trouvé.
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
