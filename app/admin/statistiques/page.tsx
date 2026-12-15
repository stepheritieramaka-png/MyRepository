"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getExamStats } from "@/lib/mock-data"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts"

const COLORS = ["hsl(215, 70%, 38%)", "hsl(145, 55%, 38%)", "hsl(38, 90%, 52%)", "hsl(0, 72%, 51%)"]

export default function AdminStatistiquesPage() {
  const bacStats = useMemo(() => getExamStats("BAC", 2025), [])
  const bepcStats = useMemo(() => getExamStats("BEPC", 2025), [])
  const cepeStats = useMemo(() => getExamStats("CEPE", 2025), [])

  const comparison = [
    { name: "BAC", taux: bacStats.tauxReussite, candidats: bacStats.totalCandidats, admis: bacStats.totalAdmis },
    { name: "BEPC", taux: bepcStats.tauxReussite, candidats: bepcStats.totalCandidats, admis: bepcStats.totalAdmis },
    { name: "CEPE", taux: cepeStats.tauxReussite, candidats: cepeStats.totalCandidats, admis: cepeStats.totalAdmis },
  ]

  const mentionAllExams = [
    { name: "Tres Bien", value: bacStats.mentionTresBien + bepcStats.mentionTresBien + cepeStats.mentionTresBien },
    { name: "Bien", value: bacStats.mentionBien + bepcStats.mentionBien + cepeStats.mentionBien },
    { name: "Assez Bien", value: bacStats.mentionAssezBien + bepcStats.mentionAssezBien + cepeStats.mentionAssezBien },
    { name: "Passable", value: bacStats.mentionPassable + bepcStats.mentionPassable + cepeStats.mentionPassable },
  ]

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Statistiques Administratives</h1>
        <p className="mt-1 text-muted-foreground">Vue consolidee de tous les examens - Session 2025</p>
      </div>

      {/* Comparison */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Taux de Reussite par Examen</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={comparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 18%, 88%)" />
                <XAxis dataKey="name" fontSize={13} tick={{ fill: "hsl(215, 12%, 50%)" }} />
                <YAxis fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} unit="%" />
                <Tooltip
                  contentStyle={{ background: "hsl(0, 0%, 100%)", border: "1px solid hsl(214, 18%, 88%)", borderRadius: "8px", fontSize: 13 }}
                  formatter={(value: number) => [`${value.toFixed(1)}%`, "Taux"]}
                />
                <Bar dataKey="taux" fill="hsl(215, 70%, 38%)" radius={[6, 6, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Repartition des Mentions (tous examens)</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={mentionAllExams}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  fontSize={11}
                >
                  {mentionAllExams.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(0, 0%, 100%)", border: "1px solid hsl(214, 18%, 88%)", borderRadius: "8px", fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Evolution */}
      <Card className="mb-6 border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Evolution du Taux de Reussite - BAC (5 dernieres annees)</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={bacStats.evolutionAnnuelle}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 18%, 88%)" />
              <XAxis dataKey="year" fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} />
              <YAxis fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} unit="%" />
              <Tooltip
                contentStyle={{ background: "hsl(0, 0%, 100%)", border: "1px solid hsl(214, 18%, 88%)", borderRadius: "8px", fontSize: 13 }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, "Taux"]}
              />
              <Line type="monotone" dataKey="taux" stroke="hsl(215, 70%, 38%)" strokeWidth={3} dot={{ fill: "hsl(215, 70%, 38%)", r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Regional */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Taux de Reussite par Region - BAC 2025</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={bacStats.regionales} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 18%, 88%)" />
              <XAxis type="number" fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} unit="%" />
              <YAxis dataKey="region" type="category" fontSize={11} width={130} tick={{ fill: "hsl(215, 12%, 50%)" }} />
              <Tooltip
                contentStyle={{ background: "hsl(0, 0%, 100%)", border: "1px solid hsl(214, 18%, 88%)", borderRadius: "8px", fontSize: 13 }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, "Taux"]}
              />
              <Bar dataKey="tauxReussite" fill="hsl(145, 55%, 38%)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
