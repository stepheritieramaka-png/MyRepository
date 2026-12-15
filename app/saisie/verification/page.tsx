"use client"

import { useState } from "react"
import { Eye, CheckCircle, AlertTriangle, Search, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"

interface VerificationData {
  id: number
  matricule: string
  nom: string
  prenom: string
  moyenne: number
  mention: string
  decision: string
  rang: number
  details: {
    total: number
    admis: number
    nonAdmis: number
    tauxReussite: number
  }
}

const mockVerificationData: VerificationData[] = [
  {
    id: 1,
    matricule: "2025-BAC-001",
    nom: "RAKOTOARISOA",
    prenom: "Jean",
    moyenne: 14.29,
    mention: "Bien",
    decision: "Admis",
    rang: 45,
    details: { total: 100, admis: 78, nonAdmis: 22, tauxReussite: 78 },
  },
  {
    id: 2,
    matricule: "2025-BAC-002",
    nom: "ANDRIANAIVO",
    prenom: "Marie",
    moyenne: 16.5,
    mention: "Tres Bien",
    decision: "Admis",
    rang: 12,
    details: { total: 100, admis: 78, nonAdmis: 22, tauxReussite: 78 },
  },
  {
    id: 3,
    matricule: "2025-BAC-003",
    nom: "RAZAFINDRABE",
    prenom: "Hery",
    moyenne: 8.29,
    mention: "Insuffisant",
    decision: "Non Admis",
    rang: null,
    details: { total: 100, admis: 78, nonAdmis: 22, tauxReussite: 78 },
  },
  {
    id: 4,
    matricule: "2025-BAC-004",
    nom: "RASOANAIVO",
    prenom: "Noro",
    moyenne: 10.0,
    mention: "Passable",
    decision: "Admis",
    rang: 72,
    details: { total: 100, admis: 78, nonAdmis: 22, tauxReussite: 78 },
  },
]

export default function SaisieVerificationPage() {
  const [selectedExam, setSelectedExam] = useState("BAC")
  const [selectedSession, setSelectedSession] = useState("2025")
  const [search, setSearch] = useState("")
  const [verified, setVerified] = useState(false)

  const filteredData = mockVerificationData.filter(
    (d) =>
      !search ||
      d.matricule.toLowerCase().includes(search.toLowerCase()) ||
      d.nom.toLowerCase().includes(search.toLowerCase()) ||
      d.prenom.toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    total: mockVerificationData.length,
    admis: mockVerificationData.filter((d) => d.decision === "Admis").length,
    nonAdmis: mockVerificationData.filter((d) => d.decision === "Non Admis").length,
    moyenne: mockVerificationData.reduce((acc, d) => acc + d.moyenne, 0) / mockVerificationData.length,
  }

  const handleValidate = () => {
    if (confirm("Etes-vous sur de vouloir valider ces resultats ? Cette action sera enregistree dans le journal d'audit.")) {
      setVerified(true)
      alert("Resultats valides avec succes !")
    }
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Verification et Apercu</h1>
          <p className="mt-1 text-muted-foreground">Verifiez les moyennes, mentions et decisions avant validation</p>
        </div>
        <Button onClick={handleValidate} disabled={verified}>
          <CheckCircle className="mr-2 h-4 w-4" />
          {verified ? "Valide" : "Valider les resultats"}
        </Button>
      </div>

      {/* Session Selection */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Examen</Label>
            <Select value={selectedExam} onValueChange={setSelectedExam}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BAC">BAC</SelectItem>
                <SelectItem value="BEPC">BEPC</SelectItem>
                <SelectItem value="CEPE">CEPE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Session</Label>
            <Select value={selectedSession} onValueChange={setSelectedSession}>
              <SelectTrigger className="w-32 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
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
              <p className="text-xs text-muted-foreground">Non Admis</p>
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
              <p className="text-xs text-muted-foreground">Moyenne generale</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Success Rate */}
      <Card className="mb-6 border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Taux de reussite</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Candidats admis</span>
              <span className="font-semibold">{((stats.admis / stats.total) * 100).toFixed(1)}%</span>
            </div>
            <Progress value={(stats.admis / stats.total) * 100} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Verification Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Apercu des resultats</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Matricule</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Nom</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">Prenom</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Moyenne</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Mention</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Decision</th>
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-foreground">Rang</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((data) => (
                  <tr key={data.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{data.matricule}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{data.nom}</td>
                    <td className="px-4 py-3 text-foreground">{data.prenom}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-semibold ${data.moyenne >= 10 ? "text-secondary" : "text-destructive"}`}>
                        {data.moyenne.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="outline">{data.mention}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge className={data.decision === "Admis" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                        {data.decision}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center text-muted-foreground">
                      {data.rang ? `#${data.rang}` : "-"}
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                      Aucun resultat trouve.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
