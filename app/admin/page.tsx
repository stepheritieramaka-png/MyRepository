"use client"

import { useEffect, useState } from "react"
import { Users, CheckCircle, FileText, Shield, TrendingUp, Clock, AlertTriangle, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts"

interface ExamStat {
  examType: string
  totalCandidats: number
  totalAdmis: number
  tauxReussite: number
}

interface Diplome {
  id: string
  codeSuivi: string
  status: string
  dateDemande: string
  candidat: { nom: string; prenom: string }
  exam: { type: string; year: number; nom: string }
}

interface AuditLog {
  id: string
  action: string
  createdAt: string
  details: string | null
  user: { nom: string; prenom: string } | null
}

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  EN_TRAITEMENT: "En traitement",
  PRET: "Prêt",
  LIVRE: "Livré",
  ANNULEE: "Annulée",
}

const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Connexion",
  LOGOUT: "Déconnexion",
  CREATE: "Création",
  UPDATE: "Modification",
  DELETE: "Suppression",
  PUBLISH: "Publication",
  IMPORT: "Import",
  EXPORT: "Export",
  VALIDATE: "Validation",
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return "À l'instant"
  if (min < 60) return `Il y a ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `Il y a ${h}h`
  const d = Math.floor(h / 24)
  return `Il y a ${d} jour${d > 1 ? "s" : ""}`
}

export default function AdminDashboardPage() {
  const [exams, setExams] = useState<ExamStat[]>([])
  const [diplomes, setDiplomes] = useState<Diplome[]>([])
  const [activities, setActivities] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch("/api/stats?year=2025").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/diplomes?all=1").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/audit-logs?limit=6").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([stats, dips, logs]) => {
        if (stats?.exams) setExams(stats.exams)
        if (Array.isArray(dips)) setDiplomes(dips.slice(0, 8))
        if (Array.isArray(logs)) setActivities(logs)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const totalCandidats = exams.reduce((s, e) => s + e.totalCandidats, 0)
  const totalAdmis = exams.reduce((s, e) => s + e.totalAdmis, 0)
  const pendingDiplomas = diplomes.filter((d) => d.status === "EN_ATTENTE" || d.status === "EN_TRAITEMENT").length

  const examCompare = exams.slice(0, 4).map((e) => ({
    name: e.examType,
    taux: e.tauxReussite,
    candidats: e.totalCandidats,
  }))

  const recentActivities = activities.map((a) => ({
    action: `${ACTION_LABELS[a.action] || a.action} — ${a.details || a.user ? `${a.user?.prenom || ""} ${a.user?.nom || ""}`.trim() : ""}`.replace(/—\s*$/, ""),
    time: timeAgo(a.createdAt),
    type: "info" as const,
  }))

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
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Tableau de Bord</h1>
          <p className="mt-1 text-muted-foreground">Vue d{"'"}ensemble de la plateforme ExamNation</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={() => (window.location.href = "/admin/resultats")}>
            <Upload className="mr-2 h-4 w-4" />
            Importer des Notes
          </Button>
          <Button size="sm" onClick={() => (window.location.href = "/admin/publications")}>
            <TrendingUp className="mr-2 h-4 w-4" />
            Gérer les Publications
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashCard icon={Users} label="Total Candidats" value={totalCandidats.toLocaleString("fr-FR")} sub="Session 2025" color="text-primary" />
        <DashCard icon={CheckCircle} label="Total Admis" value={totalAdmis.toLocaleString("fr-FR")} sub={`Taux global: ${totalCandidats > 0 ? ((totalAdmis / totalCandidats) * 100).toFixed(1) : 0}%`} color="text-secondary" />
        <DashCard icon={FileText} label="Demandes Diplômes" value={diplomes.length.toString()} sub={`${pendingDiplomas} en attente`} color="text-accent" />
        <DashCard icon={Shield} label="Examens publiés" value={exams.filter((e) => e.tauxReussite > 0).length.toString()} sub="Sur la plateforme" color="text-primary" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base font-semibold">Comparaison des Examens - Session 2025</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {examCompare.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={examCompare}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 18%, 88%)" />
                  <XAxis dataKey="name" fontSize={13} tick={{ fill: "hsl(215, 12%, 50%)" }} />
                  <YAxis fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(0, 0%, 100%)",
                      border: "1px solid hsl(214, 18%, 88%)",
                      borderRadius: "8px",
                      fontSize: 13,
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)}%`, "Taux de réussite"]}
                  />
                  <Bar dataKey="taux" fill="hsl(215, 70%, 38%)" radius={[6, 6, 0, 0]} barSize={60} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">Aucune donnée statistique disponible.</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base font-semibold">Activité Récente</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col">
              {recentActivities.length === 0 && (
                <p className="px-6 py-6 text-sm text-muted-foreground">Aucune activité récente.</p>
              )}
              {recentActivities.map((activity, idx) => (
                <div key={idx} className="flex items-start gap-3 border-b border-border px-6 py-4 last:border-b-0">
                  <div className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${
                    activity.type === "success" ? "bg-secondary/10 text-secondary" :
                    activity.type === "warning" ? "bg-accent/10 text-accent" :
                    "bg-primary/10 text-primary"
                  }`}>
                    {activity.type === "success" ? <CheckCircle className="h-3.5 w-3.5" /> :
                     activity.type === "warning" ? <AlertTriangle className="h-3.5 w-3.5" /> :
                     <Clock className="h-3.5 w-3.5" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Diploma Requests */}
      <Card className="mt-6 border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Demandes de Diplômes Récentes</CardTitle>
            <Badge variant="outline">{diplomes.length} demandes</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Code suivi</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Candidat</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Examen</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {diplomes.map((req) => (
                  <tr key={req.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{req.codeSuivi}</td>
                    <td className="px-6 py-3 font-medium text-foreground">{req.candidat.prenom} {req.candidat.nom}</td>
                    <td className="px-6 py-3 text-muted-foreground">{req.exam.type} {req.exam.year}</td>
                    <td className="px-6 py-3 text-muted-foreground">{new Date(req.dateDemande).toLocaleDateString("fr-FR")}</td>
                    <td className="px-6 py-3">
                      <Badge variant={
                        req.status === "PRET" ? "default" :
                        req.status === "EN_TRAITEMENT" ? "secondary" :
                        "outline"
                      } className={
                        req.status === "PRET" ? "bg-secondary text-secondary-foreground" :
                        req.status === "EN_TRAITEMENT" ? "bg-primary text-primary-foreground" :
                        req.status === "LIVRE" ? "bg-muted text-muted-foreground" : ""
                      }>
                        {STATUS_LABELS[req.status] || req.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {diplomes.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-muted-foreground">Aucune demande de diplôme.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DashCard({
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
      <CardContent className="flex items-start gap-4 p-5">
        <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-muted ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </CardContent>
    </Card>
  )
}
