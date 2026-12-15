"use client"

import { useMemo } from "react"
import { Users, CheckCircle, FileText, Shield, TrendingUp, Clock, AlertTriangle, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getExamStats, mockDiplomaRequests } from "@/lib/mock-data"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts"

export default function AdminDashboardPage() {
  const bacStats = useMemo(() => getExamStats("BAC", 2025), [])
  const bepcStats = useMemo(() => getExamStats("BEPC", 2025), [])
  const cepeStats = useMemo(() => getExamStats("CEPE", 2025), [])

  const totalCandidats = bacStats.totalCandidats + bepcStats.totalCandidats + cepeStats.totalCandidats
  const totalAdmis = bacStats.totalAdmis + bepcStats.totalAdmis + cepeStats.totalAdmis
  const pendingDiplomas = mockDiplomaRequests.filter((d) => d.status === "En attente" || d.status === "En traitement").length

  const examCompare = [
    { name: "BAC", taux: bacStats.tauxReussite, candidats: bacStats.totalCandidats },
    { name: "BEPC", taux: bepcStats.tauxReussite, candidats: bepcStats.totalCandidats },
    { name: "CEPE", taux: cepeStats.tauxReussite, candidats: cepeStats.totalCandidats },
  ]

  const recentActivities = [
    { action: "Publication des resultats BAC 2025", time: "Il y a 2 heures", type: "success" as const },
    { action: "Import de 12 450 notes BEPC", time: "Il y a 5 heures", type: "info" as const },
    { action: "Nouvelle demande de diplome DR-005", time: "Il y a 8 heures", type: "info" as const },
    { action: "Tentative de connexion suspecte bloquee", time: "Il y a 12 heures", type: "warning" as const },
    { action: "Mise a jour du systeme de securite", time: "Il y a 1 jour", type: "info" as const },
  ]

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Tableau de Bord</h1>
          <p className="mt-1 text-muted-foreground">Vue d{"'"}ensemble de la plateforme ExamNation</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Importer des Notes
          </Button>
          <Button size="sm">
            <TrendingUp className="mr-2 h-4 w-4" />
            Publier les Resultats
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashCard icon={Users} label="Total Candidats" value={totalCandidats.toLocaleString("fr-FR")} sub="Session 2025" color="text-primary" />
        <DashCard icon={CheckCircle} label="Total Admis" value={totalAdmis.toLocaleString("fr-FR")} sub={`Taux global: ${totalCandidats > 0 ? ((totalAdmis / totalCandidats) * 100).toFixed(1) : 0}%`} color="text-secondary" />
        <DashCard icon={FileText} label="Demandes Diplomes" value={mockDiplomaRequests.length.toString()} sub={`${pendingDiplomas} en attente`} color="text-accent" />
        <DashCard icon={Shield} label="Securite" value="0 incident" sub="Derniere analyse: il y a 2h" color="text-primary" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base font-semibold">Comparaison des Examens - Session 2025</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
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
                  formatter={(value: number) => [`${value.toFixed(1)}%`, "Taux de reussite"]}
                />
                <Bar dataKey="taux" fill="hsl(215, 70%, 38%)" radius={[6, 6, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base font-semibold">Activite Recente</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col">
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
            <CardTitle className="text-base font-semibold">Demandes de Diplomes Recentes</CardTitle>
            <Badge variant="outline">{mockDiplomaRequests.length} demandes</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">ID</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Candidat</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Examen</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                </tr>
              </thead>
              <tbody>
                {mockDiplomaRequests.map((req) => (
                  <tr key={req.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{req.id}</td>
                    <td className="px-6 py-3 font-medium text-foreground">{req.prenom} {req.nom}</td>
                    <td className="px-6 py-3 text-muted-foreground">{req.examType} {req.session}</td>
                    <td className="px-6 py-3 text-muted-foreground">{req.dateRequest}</td>
                    <td className="px-6 py-3">
                      <Badge variant={
                        req.status === "Prêt" ? "default" :
                        req.status === "En traitement" ? "secondary" :
                        "outline"
                      } className={
                        req.status === "Prêt" ? "bg-secondary text-secondary-foreground" :
                        req.status === "En traitement" ? "bg-primary text-primary-foreground" :
                        req.status === "Livré" ? "bg-muted text-muted-foreground" : ""
                      }>
                        {req.status}
                      </Badge>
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
