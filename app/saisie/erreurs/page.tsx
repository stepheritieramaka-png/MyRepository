"use client"

import { useState } from "react"
import { AlertTriangle, Send, CheckCircle, Clock, XCircle, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Signalement {
  id: string
  matricule: string
  candidat: string
  type: "note" | "decision" | "coefficient" | "autre"
  description: string
  statut: "envoye" | "en_cours" | "traite"
  date: string
  reponse?: string
}

const mockSignalements: Signalement[] = [
  {
    id: "SIG-001",
    matricule: "2025-BAC-001",
    candidat: "RAKOTOARISOA Jean",
    type: "note",
    description: "Note en Mathematiques suspecte - should be 14 instead of 12",
    statut: "traite",
    date: "2025-10-14",
    reponse: "Verification effectuee - note correcte",
  },
  {
    id: "SIG-002",
    matricule: "2025-BAC-002",
    candidat: "ANDRIANAIVO Marie",
    type: "decision",
    description: "Decision incoherente avec la moyenne affichee",
    statut: "en_cours",
    date: "2025-10-15",
  },
]

function getTypeBadge(type: Signalement["type"]) {
  const config = {
    note: { label: "Note", color: "bg-primary text-primary-foreground" },
    decision: { label: "Decision", color: "bg-secondary text-secondary-foreground" },
    coefficient: { label: "Coefficient", color: "bg-amber-500 text-white" },
    autre: { label: "Autre", color: "bg-muted text-muted-foreground" },
  }
  const { label, color } = config[type]
  return <Badge className={color}>{label}</Badge>
}

function getStatusBadge(statut: Signalement["statut"]) {
  const config = {
    envoye: { label: "Envoye", color: "bg-muted text-muted-foreground", icon: Clock },
    en_cours: { label: "En cours", color: "bg-primary text-primary-foreground", icon: AlertTriangle },
    traite: { label: "Traite", color: "bg-green-600 text-white", icon: CheckCircle },
  }
  const { label, color, icon: Icon } = config[statut]
  return (
    <Badge className={color}>
      <Icon className="mr-1 h-3 w-3" />
      {label}
    </Badge>
  )
}

export default function SaisieErreursPage() {
  const [search, setSearch] = useState("")
  const [newSignalement, setNewSignalement] = useState({
    matricule: "",
    type: "note" as Signalement["type"],
    description: "",
  })
  const [dialogOpen, setDialogOpen] = useState(false)

  const filtered = mockSignalements.filter(
    (s) =>
      !search ||
      s.candidat.toLowerCase().includes(search.toLowerCase()) ||
      s.matricule.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = () => {
    if (newSignalement.matricule && newSignalement.description) {
      alert("Signalement envoye a l'administrateur")
      setDialogOpen(false)
      setNewSignalement({ matricule: "", type: "note", description: "" })
    }
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Signalement d'Erreurs</h1>
          <p className="mt-1 text-muted-foreground">Signalez les erreurs constatees apres publication</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <AlertTriangle className="mr-2 h-4 w-4" />
              Nouveau Signalement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Signaler une erreur</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Matricule du candidat</Label>
                <Input
                  placeholder="2025-BAC-12345"
                  value={newSignalement.matricule}
                  onChange={(e) => setNewSignalement({ ...newSignalement, matricule: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Type d'erreur</Label>
                <Select
                  value={newSignalement.type}
                  onValueChange={(value: Signalement["type"]) => setNewSignalement({ ...newSignalement, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="note">Note</SelectItem>
                    <SelectItem value="decision">Decision</SelectItem>
                    <SelectItem value="coefficient">Coefficient</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Description de l'erreur</Label>
                <Textarea
                  placeholder="Decrivez l'erreur constatee..."
                  value={newSignalement.description}
                  onChange={(e) => setNewSignalement({ ...newSignalement, description: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={!newSignalement.matricule || !newSignalement.description}>
                  <Send className="mr-2 h-4 w-4" />
                  Envoyer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{mockSignalements.length}</p>
              <p className="text-xs text-muted-foreground">Total signalements</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{mockSignalements.filter((s) => s.statut === "en_cours").length}</p>
              <p className="text-xs text-muted-foreground">En cours</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-600/10 text-green-600">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{mockSignalements.filter((s) => s.statut === "traite").length}</p>
              <p className="text-xs text-muted-foreground">Traites</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Rechercher un signalement</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Candidat ou matricule..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signalements List */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Historique des signalements</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">ID</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Candidat</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Matricule</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Type</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Description</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((signalement) => (
                  <tr key={signalement.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{signalement.id}</td>
                    <td className="px-6 py-3 font-medium text-foreground">{signalement.candidat}</td>
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{signalement.matricule}</td>
                    <td className="px-6 py-3">{getTypeBadge(signalement.type)}</td>
                    <td className="px-6 py-3 max-w-xs truncate text-muted-foreground">{signalement.description}</td>
                    <td className="px-6 py-3">{getStatusBadge(signalement.statut)}</td>
                    <td className="px-6 py-3 text-muted-foreground">{signalement.date}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                      Aucun signalement trouve.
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
