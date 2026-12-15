"use client"

import { useState } from "react"
import { Plus, Edit, Trash2, Calendar, Users, CheckCircle, XCircle, Clock, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Session {
  id: number
  name: string
  examType: string
  sessionType: string
  year: string
  startDate: string
  endDate: string
  status: "Active" | "Inactive" | "Close"
  candidates: number
  published: boolean
}

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: 1,
      name: "BAC 2025 - Session Normale",
      examType: "BAC",
      sessionType: "normale",
      year: "2025",
      startDate: "2025-06-15",
      endDate: "2025-07-15",
      status: "Active",
      candidates: 12500,
      published: false,
    },
    {
      id: 2,
      name: "BEPC 2025 - Session Normale",
      examType: "BEPC",
      sessionType: "normale",
      year: "2025",
      startDate: "2025-07-01",
      endDate: "2025-07-31",
      status: "Active",
      candidates: 25000,
      published: false,
    },
    {
      id: 3,
      name: "CEPE 2025 - Session Normale",
      examType: "CEPE",
      sessionType: "normale",
      year: "2025",
      startDate: "2025-06-01",
      endDate: "2025-06-30",
      status: "Close",
      candidates: 45000,
      published: true,
    },
    {
      id: 4,
      name: "BAC 2024 - Session Rattrapage",
      examType: "BAC",
      sessionType: "rattrapage",
      year: "2024",
      startDate: "2024-09-01",
      endDate: "2024-09-30",
      status: "Close",
      candidates: 3500,
      published: true,
    },
  ])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSession, setEditingSession] = useState<Session | null>(null)
  const [formData, setFormData] = useState({
    examType: "",
    sessionType: "normale",
    year: "2025",
    startDate: "",
    endDate: "",
    status: "Active" as "Active" | "Inactive" | "Close",
  })

  const handleCreate = () => {
    const newSession: Session = {
      id: Math.max(...sessions.map(s => s.id)) + 1,
      name: `${formData.examType} ${formData.year} - Session ${formData.sessionType === "normale" ? "Normale" : "Rattrapage"}`,
      examType: formData.examType,
      sessionType: formData.sessionType,
      year: formData.year,
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: formData.status,
      candidates: 0,
      published: false,
    }
    setSessions([...sessions, newSession])
    setIsDialogOpen(false)
    resetForm()
  }

  const handleEdit = (session: Session) => {
    setEditingSession(session)
    setFormData({
      examType: session.examType,
      sessionType: session.sessionType,
      year: session.year,
      startDate: session.startDate,
      endDate: session.endDate,
      status: session.status,
    })
    setIsDialogOpen(true)
  }

  const handleUpdate = () => {
    if (editingSession) {
      setSessions(sessions.map(s => 
        s.id === editingSession.id 
          ? { 
              ...s, 
              examType: formData.examType,
              sessionType: formData.sessionType,
              year: formData.year,
              startDate: formData.startDate,
              endDate: formData.endDate,
              status: formData.status,
              name: `${formData.examType} ${formData.year} - Session ${formData.sessionType === "normale" ? "Normale" : "Rattrapage"}`,
            }
          : s
      ))
      setEditingSession(null)
      setIsDialogOpen(false)
      resetForm()
    }
  }

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette session ?")) {
      setSessions(sessions.filter(s => s.id !== id))
    }
  }

  const handleToggleStatus = (id: number) => {
    setSessions(sessions.map(s => 
      s.id === id 
        ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
        : s
    ))
  }

  const resetForm = () => {
    setFormData({
      examType: "",
      sessionType: "normale",
      year: "2025",
      startDate: "",
      endDate: "",
      status: "Active",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>
      case "Inactive":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Inactive</Badge>
      case "Close":
        return <Badge className="bg-gray-500 hover:bg-gray-600">Close</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPublishedBadge = (published: boolean) => {
    return published 
      ? <Badge className="bg-blue-500 hover:bg-blue-600">Publié</Badge>
      : <Badge variant="outline">Non publié</Badge>
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Gestion des Sessions</h1>
          <p className="mt-1 text-muted-foreground">Créer et gérer les sessions d'examens</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) {
            setEditingSession(null)
            resetForm()
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingSession(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle Session
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {editingSession ? "Modifier la Session" : "Créer une Nouvelle Session"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="examType">Type d'examen</Label>
                <Select 
                  value={formData.examType} 
                  onValueChange={(value) => setFormData({ ...formData, examType: value })}
                >
                  <SelectTrigger id="examType">
                    <SelectValue placeholder="Sélectionner l'examen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CEPE">CEPE</SelectItem>
                    <SelectItem value="BEPC">BEPC</SelectItem>
                    <SelectItem value="BAC">BAC</SelectItem>
                    <SelectItem value="CAP">CAP</SelectItem>
                    <SelectItem value="Concours">Concours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sessionType">Type de session</Label>
                <Select 
                  value={formData.sessionType} 
                  onValueChange={(value) => setFormData({ ...formData, sessionType: value as "normale" | "rattrapage" })}
                >
                  <SelectTrigger id="sessionType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normale">Session Normale</SelectItem>
                    <SelectItem value="rattrapage">Session de Rattrapage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="year">Année académique</Label>
                <Select 
                  value={formData.year} 
                  onValueChange={(value) => setFormData({ ...formData, year: value })}
                >
                  <SelectTrigger id="year">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2026">2026</SelectItem>
                    <SelectItem value="2027">2027</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input 
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">Date de fin</Label>
                <Input 
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Statut</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({ ...formData, status: value as "Active" | "Inactive" | "Close" })}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="Close">Close</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={editingSession ? handleUpdate : handleCreate}
                disabled={!formData.examType || !formData.startDate || !formData.endDate}
              >
                {editingSession ? "Modifier" : "Créer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessions.length}</div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions Actives</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessions.filter(s => s.status === "Active").length}</div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions Inactives</CardTitle>
            <XCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessions.filter(s => s.status === "Inactive").length}</div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidats</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessions.reduce((sum, s) => sum + s.candidates, 0).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border bg-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Liste des Sessions</CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="active">Actives</SelectItem>
                  <SelectItem value="inactive">Inactives</SelectItem>
                  <SelectItem value="close">Close</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom de la Session</TableHead>
                <TableHead>Type d'Examen</TableHead>
                <TableHead>Année</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Publication</TableHead>
                <TableHead>Candidats</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className="font-medium">{session.name}</TableCell>
                  <TableCell>{session.examType}</TableCell>
                  <TableCell>{session.year}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{new Date(session.startDate).toLocaleDateString('fr-FR')}</div>
                      <div className="text-muted-foreground">
                        au {new Date(session.endDate).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(session.status)}</TableCell>
                  <TableCell>{getPublishedBadge(session.published)}</TableCell>
                  <TableCell>{session.candidates.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(session)}
                        title="Modifier"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleStatus(session.id)}
                        title={session.status === "Active" ? "Désactiver" : "Activer"}
                      >
                        {session.status === "Active" ? (
                          <XCircle className="h-4 w-4 text-yellow-500" />
                        ) : (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(session.id)}
                        title="Supprimer"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
