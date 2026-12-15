"use client"

import { useState } from "react"
import { Search, Filter, Download, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"

export default function CandidatResultatsPage() {
  const [search, setSearch] = useState("")
  const [filterExam, setFilterExam] = useState("all")
  const [filterYear, setFilterYear] = useState("all")

  const mockResults = [
    {
      id: 1,
      examen: "BAC",
      session: "2025",
      serie: "A",
      moyenne: 14.5,
      mention: "Bien",
      decision: "Admis",
      rang: 15,
      datePublication: "15/07/2025",
      codeVerification: "ABC123",
    },
    {
      id: 2,
      examen: "BEPC",
      session: "2022",
      serie: "-",
      moyenne: 12.8,
      mention: "Assez Bien",
      decision: "Admis",
      rang: 42,
      datePublication: "10/08/2022",
      codeVerification: "XYZ789",
    },
  ]

  const filteredResults = mockResults.filter((result) => {
    const matchSearch =
      !search ||
      result.examen.toLowerCase().includes(search.toLowerCase()) ||
      result.serie.toLowerCase().includes(search.toLowerCase())
    const matchExam = filterExam === "all" || result.examen === filterExam
    const matchYear = filterYear === "all" || result.session === filterYear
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
                placeholder="Examen, série..."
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
                <SelectItem value="BAC">BAC</SelectItem>
                <SelectItem value="BEPC">BEPC</SelectItem>
                <SelectItem value="CEPE">CEPE</SelectItem>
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
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2022">2022</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline">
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
                <TableHead>Série</TableHead>
                <TableHead>Moyenne</TableHead>
                <TableHead>Mention</TableHead>
                <TableHead>Décision</TableHead>
                <TableHead>Rang</TableHead>
                <TableHead>Code Vérification</TableHead>
                <TableHead>Date Publication</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResults.map((result) => (
                <TableRow key={result.id}>
                  <TableCell className="font-medium">{result.examen}</TableCell>
                  <TableCell>{result.session}</TableCell>
                  <TableCell>{result.serie || "-"}</TableCell>
                  <TableCell>{result.moyenne.toFixed(2)}</TableCell>
                  <TableCell>{result.mention}</TableCell>
                  <TableCell>
                    <Badge className={result.decision === "Admis" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                      {result.decision}
                    </Badge>
                  </TableCell>
                  <TableCell>{result.rang}</TableCell>
                  <TableCell className="font-mono">{result.codeVerification}</TableCell>
                  <TableCell>{result.datePublication}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredResults.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="px-6 py-10 text-center text-muted-foreground">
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
