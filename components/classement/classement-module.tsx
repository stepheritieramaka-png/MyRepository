"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trophy, Medal, Award, TrendingUp, TrendingDown, Minus, Download, FileSpreadsheet, FileText, Building2 } from "lucide-react"

interface Etablissement {
  rang: number
  rangPrecedent: number
  nom: string
  ville?: string
  region: string
  type: "Public" | "Prive"
  candidats: number
  admis: number
  tauxReussite: number
  mentionTB: number
  mentionB: number
  mentionAB: number
}

export function ClassementModule() {
  const [examen, setExamen] = useState("BAC")
  const [session, setSession] = useState("2025")
  const [region, setRegion] = useState("all")
  const [type, setType] = useState("all")
  const [data, setData] = useState<Etablissement[]>([])
  const [loading, setLoading] = useState(true)
  const [years, setYears] = useState<string[]>(["2025", "2024", "2023"])
  const [regions, setRegions] = useState<string[]>([])

  useEffect(() => {
    fetch("/api/exams")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (Array.isArray(d) && d.length) {
          const ys = [...new Set(d.map((e: any) => String(e.year)))].sort((a: string, b: string) => Number(b) - Number(a))
          setYears(ys)
          if (!ys.includes(session)) setSession(ys[0])
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    fetch(`/api/classement/etablissements?type=${examen}&year=${session}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (Array.isArray(d)) {
          setData(d)
          setRegions([...new Set(d.map((e: any) => e.region).filter(Boolean))].sort())
        }
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false))
  }, [examen, session])

  const getRangIcon = (rang: number) => {
    if (rang === 1) return <Trophy className="h-5 w-5 text-yellow-500" />
    if (rang === 2) return <Medal className="h-5 w-5 text-gray-400" />
    if (rang === 3) return <Award className="h-5 w-5 text-amber-600" />
    return <span className="font-bold text-muted-foreground">{rang}</span>
  }

  const getTrendIcon = (current: number, previous: number) => {
    if (current < previous) return <TrendingUp className="h-4 w-4 text-success" />
    if (current > previous) return <TrendingDown className="h-4 w-4 text-destructive" />
    return <Minus className="h-4 w-4 text-muted-foreground" />
  }

  const getTrendText = (current: number, previous: number) => {
    const diff = previous - current
    if (diff > 0) return `+${diff}`
    if (diff < 0) return `${diff}`
    return "="
  }

  const filteredData = data.filter(e => {
    if (region !== "all" && e.region !== region) return false
    if (type !== "all" && e.type !== type) return false
    return true
  })

  const handleExportPDF = () => {
    alert("Export PDF en cours de telechargement...")
  }

  const handleExportExcel = () => {
    alert("Export Excel en cours de telechargement...")
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Filtres de recherche
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="space-y-2">
              <label className="text-sm font-medium">Examen</label>
              <Select value={examen} onValueChange={setExamen}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BAC">Baccalaureat</SelectItem>
                  <SelectItem value="BEPC">BEPC</SelectItem>
                  <SelectItem value="CEPE">CEPE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Session</label>
              <Select value={session} onValueChange={setSession}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Region</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les régions</SelectItem>
                  {regions.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="Public">Public</SelectItem>
                  <SelectItem value="Prive">Prive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button variant="outline" size="icon" onClick={handleExportPDF} title="Exporter PDF">
                <FileText className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleExportExcel} title="Exporter Excel">
                <FileSpreadsheet className="h-4 w-4" />
              </Button>
              <Button className="flex-1 bg-primary hover:bg-primary/90">
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{filteredData.length}</p>
                <p className="text-sm text-muted-foreground">Etablissements classes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {filteredData.length > 0
                    ? (filteredData.reduce((s, e) => s + e.tauxReussite, 0) / filteredData.length).toFixed(1) + "%"
                    : "-"}
                </p>
                <p className="text-sm text-muted-foreground">Taux moyen</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {filteredData.length > 0 ? `${Math.max(...filteredData.map((e) => e.tauxReussite)).toFixed(1)}%` : "-"}
                </p>
                <p className="text-sm text-muted-foreground">Meilleur taux</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Medal className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {filteredData.reduce((s, e) => s + e.mentionTB, 0).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Mentions TB</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ranking Table */}
      <Card>
        <CardHeader>
          <CardTitle>Classement {examen} - Session {session}</CardTitle>
          <CardDescription>
            Classement des etablissements par taux de reussite
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : filteredData.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Aucun établissement classé pour cet examen et cette session.
              </p>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rang</TableHead>
                  <TableHead className="w-16">Evol.</TableHead>
                  <TableHead>Etablissement</TableHead>
                  <TableHead>Ville</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Candidats</TableHead>
                  <TableHead className="text-right">Admis</TableHead>
                  <TableHead className="text-right">Taux</TableHead>
                  <TableHead className="text-right">TB</TableHead>
                  <TableHead className="text-right">B</TableHead>
                  <TableHead className="text-right">AB</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((etab) => (
                  <TableRow key={etab.rang} className={etab.rang <= 3 ? "bg-primary/5" : ""}>
                    <TableCell>
                      <div className="flex items-center justify-center w-8 h-8">
                        {getRangIcon(etab.rang)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(etab.rang, etab.rangPrecedent)}
                        <span className={`text-xs ${
                          etab.rang < etab.rangPrecedent ? "text-success" : 
                          etab.rang > etab.rangPrecedent ? "text-destructive" : "text-muted-foreground"
                        }`}>
                          {getTrendText(etab.rang, etab.rangPrecedent)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{etab.nom}</TableCell>
                    <TableCell>{etab.ville || etab.region}</TableCell>
                    <TableCell>
                      <Badge variant={etab.type === "Public" ? "default" : "secondary"}>
                        {etab.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{etab.candidats.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{etab.admis.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <span className={`font-bold ${
                        etab.tauxReussite >= 90 ? "text-success" :
                        etab.tauxReussite >= 80 ? "text-primary" :
                        etab.tauxReussite >= 70 ? "text-warning" : "text-destructive"
                      }`}>
                        {etab.tauxReussite.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{etab.mentionTB}</TableCell>
                    <TableCell className="text-right">{etab.mentionB}</TableCell>
                    <TableCell className="text-right">{etab.mentionAB}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
