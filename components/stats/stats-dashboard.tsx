"use client"

import { useState, useEffect } from "react"
import { Users, CheckCircle, TrendingUp, Award, FileText, FileSpreadsheet, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { getExamStats, type ExamStats, type ExamType } from "@/lib/mock-data"
import { StatsCharts } from "@/components/stats/stats-charts"

const bacSeries = [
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

export function StatsDashboard() {
  const [examType, setExamType] = useState<ExamType>("BAC")
  const [session, setSession] = useState("2025")
  const [selectedSeries, setSelectedSeries] = useState("all")
  const [mounted, setMounted] = useState(false)

  const [stats, setStats] = useState<ExamStats>(() => getExamStats(examType, parseInt(session)))
  const [loadingStats, setLoadingStats] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoadingStats(true)
    fetch(`/api/stats?type=${examType}&year=${session}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return
        const found = data?.exams?.find((e: any) => e.examType === examType)
        if (found) {
          setStats({
            examType,
            session: parseInt(session),
            totalCandidats: found.totalCandidats,
            totalAdmis: found.totalAdmis,
            tauxReussite: found.tauxReussite,
            tauxFilles: found.tauxFilles,
            tauxGarcons: found.tauxGarcons,
            mentionTresBien: found.mentionTresBien,
            mentionBien: found.mentionBien,
            mentionAssezBien: found.mentionAssezBien,
            mentionPassable: found.mentionPassable,
            regionales: found.regionales || [],
            evolutionAnnuelle: found.evolutionAnnuelle || [],
            matieresFaibles: found.matieresFaibles || [],
          })
        } else {
          setStats(getExamStats(examType, parseInt(session)))
        }
      })
      .catch(() => {
        if (!cancelled) setStats(getExamStats(examType, parseInt(session)))
      })
      .finally(() => {
        if (!cancelled) setLoadingStats(false)
      })
    return () => { cancelled = true }
  }, [examType, session])

  const handleExamTypeChange = (v: string) => {
    setExamType(v as ExamType)
    if (v !== "BAC") {
      setSelectedSeries("all")
    }
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <section className="bg-background px-4 py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
              <p className="text-muted-foreground">Chargement des statistiques...</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-background px-4 py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium text-foreground">Type d{"'"}examen</Label>
            <Select value={examType} onValueChange={handleExamTypeChange}>
              <SelectTrigger className="w-48 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BAC">Baccalaureat (BAC)</SelectItem>
                <SelectItem value="BEPC">BEPC</SelectItem>
                <SelectItem value="CEPE">CEPE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {examType === "BAC" && (
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground">Serie</Label>
              <Select value={selectedSeries} onValueChange={setSelectedSeries}>
                <SelectTrigger className="w-56 bg-card">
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
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium text-foreground">Session</Label>
            <Select value={session} onValueChange={setSession}>
              <SelectTrigger className="w-36 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-2 ml-auto">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => alert("Export PDF en cours de telechargement...")}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              PDF
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => alert("Export Excel en cours de telechargement...")}
              className="flex items-center gap-2"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
            <Button 
              size="sm"
              className="bg-primary hover:bg-primary/90 flex items-center gap-2"
              onClick={() => alert("Telechargement du rapport complet...")}
            >
              <Download className="h-4 w-4" />
              Rapport Complet
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            icon={Users}
            label="Total Candidats"
            value={stats.totalCandidats.toLocaleString("fr-FR")}
            sub={`${examType}${selectedSeries !== "all" ? ` - Serie ${selectedSeries}` : ""} - Session ${session}`}
            color="text-primary"
          />
          <KPICard
            icon={CheckCircle}
            label="Total Admis"
            value={stats.totalAdmis.toLocaleString("fr-FR")}
            sub={`sur ${stats.totalCandidats.toLocaleString("fr-FR")} candidats`}
            color="text-secondary"
          />
          <KPICard
            icon={TrendingUp}
            label="Taux de Reussite"
            value={`${stats.tauxReussite}%`}
            sub={`Filles: ${stats.tauxFilles}% | Garcons: ${stats.tauxGarcons}%`}
            color="text-accent"
          />
          <KPICard
            icon={Award}
            label="Mentions"
            value={`${stats.mentionTresBien + stats.mentionBien}`}
            sub={`Tres Bien: ${stats.mentionTresBien} | Bien: ${stats.mentionBien}`}
            color="text-primary"
          />
        </div>

        {/* Charts */}
        <StatsCharts stats={stats} selectedSeries={selectedSeries} />
      </div>
    </section>
  )
}

function KPICard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string
  sub: string
  color: string
}) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="flex items-start gap-4 p-6">
        <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-muted ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </CardContent>
    </Card>
  )
}
