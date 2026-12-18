"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Trophy, Medal, Award, MapPin, GraduationCap, Star } from "lucide-react"

function getMentionColor(mention: string) {
  const m = mention.toLowerCase()
  if (m.includes("excellent") || m.includes("très bien")) return "bg-amber-500 text-white"
  if (m.includes("bien")) return m.includes("assez") ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"
  if (m.includes("passable")) return "bg-secondary text-secondary-foreground"
  return "bg-muted text-muted-foreground"
}

function getRankIcon(rang: number) {
  if (rang === 1) return <Trophy className="h-6 w-6 text-amber-500" />
  if (rang === 2) return <Medal className="h-6 w-6 text-slate-400" />
  if (rang === 3) return <Award className="h-6 w-6 text-amber-700" />
  return <span className="flex h-6 w-6 items-center justify-center text-sm font-bold text-muted-foreground">{rang}</span>
}

export function PalmaresModule() {
  const [session, setSession] = useState("2025")
  const [examen, setExamen] = useState("BAC")
  const [majorsByExam, setMajorsByExam] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const cacheKey = `${examen}-${session}`
    if (majorsByExam[cacheKey]) return
    setLoading(true)
    fetch(`/api/classement?type=${examen}&year=${session}&limit=10`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setMajorsByExam((prev) => ({ ...prev, [cacheKey]: list }))
      })
      .catch(() => setMajorsByExam((prev) => ({ ...prev, [cacheKey]: [] })))
      .finally(() => setLoading(false))
  }, [examen, session])

  const majors = majorsByExam[`${examen}-${session}`] || []

  return (
    <div className="space-y-8">
      {/* Filtres */}
      <Card className="border-border">
        <CardContent className="flex flex-wrap items-end gap-4 py-6">
          <div className="flex flex-col gap-2">
            <Label>Session</Label>
            <Select value={session} onValueChange={setSession}>
              <SelectTrigger className="w-32 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Onglets par examen */}
      <Tabs value={examen} onValueChange={setExamen}>
        <TabsList className="bg-muted w-full justify-start">
          <TabsTrigger value="BAC" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            BAC
          </TabsTrigger>
          <TabsTrigger value="BEPC" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            BEPC
          </TabsTrigger>
          <TabsTrigger value="CEPE" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            CEPE
          </TabsTrigger>
          <TabsTrigger value="CAP" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            CAP
          </TabsTrigger>
        </TabsList>

        {["BAC", "BEPC", "CEPE", "CAP"].map((exam) => (
          <TabsContent key={exam} value={exam} className="mt-6">
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
                <Star className="h-6 w-6 text-amber-500" />
                Top 10 - {exam} {session}
                <Star className="h-6 w-6 text-amber-500" />
              </h2>
              <p className="text-muted-foreground mt-2">
                Les meilleurs candidats de l&apos;examen {exam} session {session}
              </p>
            </div>

            {loading ? (
              <div className="flex justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : majors.length === 0 ? (
              <Card className="border-border">
                <CardContent className="py-12 text-center text-muted-foreground">
                  Aucun résultat publié pour cet examen et cette session.
                </CardContent>
              </Card>
            ) : (
            <>
            {/* Top 3 mis en avant */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {majors.slice(0, 3).map((major, index) => (
                <Card 
                  key={major.rang}
                  className={`border-2 ${
                    index === 0 ? "border-amber-500 bg-amber-50 dark:bg-amber-950/20 md:order-2 md:scale-105" :
                    index === 1 ? "border-slate-400 bg-slate-50 dark:bg-slate-950/20 md:order-1" :
                    "border-amber-700 bg-orange-50 dark:bg-orange-950/20 md:order-3"
                  }`}
                >
                  <CardContent className="pt-6 text-center">
                    <div className="flex justify-center mb-4">
                      {index === 0 ? (
                        <div className="relative">
                          <Trophy className="h-16 w-16 text-amber-500" />
                          <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">1</span>
                        </div>
                      ) : index === 1 ? (
                        <div className="relative">
                          <Medal className="h-14 w-14 text-slate-400" />
                          <span className="absolute -top-1 -right-1 bg-slate-400 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">2</span>
                        </div>
                      ) : (
                        <div className="relative">
                          <Award className="h-12 w-12 text-amber-700" />
                          <span className="absolute -top-1 -right-1 bg-amber-700 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">3</span>
                        </div>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-foreground">
                      {major.prenom} {major.nom}
                    </h3>
                    <p className="text-3xl font-bold text-primary mt-2">
                      {major.moyenne.toFixed(2)}/20
                    </p>
                    <Badge className={`mt-2 ${getMentionColor(major.mention)}`}>
                      {major.mention}
                    </Badge>
                    <div className="mt-4 text-sm text-muted-foreground space-y-1">
                      <p className="font-medium text-foreground">{major.etablissement}</p>
                      <p className="flex items-center justify-center gap-1">
                        <MapPin className="h-3 w-3" /> {major.region}
                      </p>
                      {major.serie && <p>Serie: {major.serie}</p>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Rangs 4-10 */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Classement 4e - 10e Position</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {majors.slice(3).map((major) => (
                    <div 
                      key={major.rang}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-bold text-lg">
                        {major.rang}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {major.prenom} {major.nom}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {major.sexe === "M" ? "Homme" : "Femme"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {major.etablissement} - {major.region}
                          {major.serie && ` (${major.serie})`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-primary">{major.moyenne.toFixed(2)}</p>
                        <Badge className={`text-xs ${getMentionColor(major.mention)}`}>
                          {major.mention}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            </>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
