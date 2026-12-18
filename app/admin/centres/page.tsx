"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { 
  Building2, User, Plus, Search, Edit, Trash2, Link2, 
  MapPin, Phone, Mail, FileText, Download, History
} from "lucide-react"

// Donnees de demonstration - Presidents
const presidentsData = [
  { 
    id: "PRE001", 
    nom: "RAKOTO", 
    prenom: "Jean-Baptiste", 
    telephone: "+261 72 00 11 22", 
    email: "jb.rakoto@education.mg",
    grade: "Inspecteur General",
    region: "Analamanga",
    centreActuel: "Centre Andohalo",
    statut: "actif"
  },
  { 
    id: "PRE002", 
    nom: "ANDRIANARISOA", 
    prenom: "Marie", 
    telephone: "+261 72 33 44 55", 
    email: "m.andrianarisoa@education.mg",
    grade: "Inspecteur",
    region: "Vakinankaratra",
    centreActuel: "Centre de Toamasina",
    statut: "actif"
  },
  { 
    id: "PRE003", 
    nom: "RAJAONARISON", 
    prenom: "Pierre", 
    telephone: "+261 72 66 77 88", 
    email: "p.rajaonarison@education.mg",
    grade: "Directeur Academique",
    region: "Alaotra Mangoro",
    centreActuel: null,
    statut: "disponible"
  },
  { 
    id: "PRE004", 
    nom: "RANDRIAMIHARISOA", 
    prenom: "Sophie", 
    telephone: "+261 72 99 00 11", 
    email: "s.randriamiharisoa@education.mg",
    grade: "Inspecteur",
    region: "Atsimo-Atsinanana",
    centreActuel: "Centre de Fianarantsoa",
    statut: "actif"
  },
]

// Donnees de demonstration - Centres
const centresData = [
  { 
    id: "CEN001", 
    numero: "001", 
    nom: "Centre Andohalo", 
    localisation: "Avenue de l'Independance, Antananarivo",
    region: "Analamanga",
    typeExamen: "BAC",
    capacite: 500,
    presidentId: "PRE001",
    statut: "actif"
  },
  { 
    id: "CEN002", 
    numero: "002", 
    nom: "Centre de Toamasina", 
    localisation: "Rue Principale, Toamasina",
    region: "Vakinankaratra",
    typeExamen: "BEPC",
    capacite: 350,
    presidentId: "PRE002",
    statut: "actif"
  },
  { 
    id: "CEN003", 
    numero: "003", 
    nom: "Centre Lycee Technique", 
    localisation: "Quartier Andafiavaratra, Antananarivo",
    region: "Analamanga",
    typeExamen: "CAP",
    capacite: 200,
    presidentId: null,
    statut: "sans_president"
  },
  { 
    id: "CEN004", 
    numero: "004", 
    nom: "Centre de Fianarantsoa", 
    localisation: "Centre-ville, Fianarantsoa",
    region: "Atsimo-Atsinanana",
    typeExamen: "CEPE",
    capacite: 400,
    presidentId: "PRE004",
    statut: "actif"
  },
]

// Historique des affectations
const historiqueAffectations = [
  { id: 1, presidentId: "PRE001", presidentNom: "RAKOTO Jean-Baptiste", centreNom: "Centre Andohalo", dateDebut: "01/09/2024", dateFin: null, session: "2025" },
  { id: 2, presidentId: "PRE002", presidentNom: "ANDRIANARISOA Marie", centreNom: "Centre de Toamasina", dateDebut: "01/09/2024", dateFin: null, session: "2025" },
  { id: 3, presidentId: "PRE001", presidentNom: "RAKOTO Jean-Baptiste", centreNom: "Centre Lycee Technique", dateDebut: "01/09/2023", dateFin: "30/08/2024", session: "2024" },
  { id: 4, presidentId: "PRE003", presidentNom: "RAJAONARISON Pierre", centreNom: "Centre de Bambari", dateDebut: "01/09/2023", dateFin: "30/08/2024", session: "2024" },
]

const regions = [
  "Analamanga", "Vakinankaratra", "Haute Matsiatra", "Atsinanana", "Boeny",
  "Alaotra Mangoro", "Atsimo-Atsinanana", "Androy", "Anosy", "Menabe",
  "Melaky", "Diana", "Sava", "Itasy", "Amoron'i Mania", "Atsimo-Andrefana",
  "Ihorombe", "Vatovavy"
]

const grades = [
  "Inspecteur General", "Directeur Academique", "Inspecteur", 
  "Proviseur", "Directeur d'Ecole", "Conseiller Pedagogique"
]

const typesExamen = ["CEPE", "BEPC", "BAC", "CAP", "Concours"]

export default function AdminCentresPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [presidents, setPresidents] = useState(presidentsData)
  const [centres, setCentres] = useState(centresData)
  const [showNewPresidentDialog, setShowNewPresidentDialog] = useState(false)
  const [showNewCentreDialog, setShowNewCentreDialog] = useState(false)
  const [showAffectationDialog, setShowAffectationDialog] = useState(false)

  const filteredPresidents = presidents.filter(p => 
    p.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.region.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredCentres = centres.filter(c =>
    c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.region.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Gestion des Centres & Presidents</h1>
        <p className="mt-1 text-muted-foreground">
          Gestion des centres d&apos;examen et affectation des presidents de centre
        </p>
      </div>

      <Tabs defaultValue="presidents" className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList className="bg-muted">
                <TabsTrigger value="presidents" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Presidents
                </TabsTrigger>
                <TabsTrigger value="centres" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Centres
                </TabsTrigger>
                <TabsTrigger value="affectations" className="flex items-center gap-2">
                  <Link2 className="h-4 w-4" />
                  Affectations
                </TabsTrigger>
                <TabsTrigger value="historique" className="flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Historique
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64 pl-10 bg-card"
                  />
                </div>
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Exporter
                </Button>
              </div>
            </div>

            {/* Onglet Presidents */}
            <TabsContent value="presidents" className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={showNewPresidentDialog} onOpenChange={setShowNewPresidentDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90">
                      <Plus className="mr-2 h-4 w-4" />
                      Nouveau President
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Ajouter un President de Centre</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Nom</Label>
                          <Input placeholder="Nom" />
                        </div>
                        <div className="space-y-2">
                          <Label>Prenom</Label>
                          <Input placeholder="Prenom" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Telephone</Label>
                          <Input placeholder="+261 XX XX XX XX" />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input type="email" placeholder="email@example.com" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Grade</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Selectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {grades.map(g => (
                                <SelectItem key={g} value={g}>{g}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Region</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Selectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {regions.map(r => (
                                <SelectItem key={r} value={r}>{r}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowNewPresidentDialog(false)}>
                        Annuler
                      </Button>
                      <Button className="bg-primary" onClick={() => setShowNewPresidentDialog(false)}>
                        Enregistrer
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <Card className="border-border">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>ID</TableHead>
                        <TableHead>Nom & Prenom</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Region</TableHead>
                        <TableHead>Centre Actuel</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPresidents.map((president) => (
                        <TableRow key={president.id}>
                          <TableCell className="font-mono text-sm">{president.id}</TableCell>
                          <TableCell className="font-medium">
                            {president.nom} {president.prenom}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col text-sm">
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {president.telephone}
                              </span>
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Mail className="h-3 w-3" /> {president.email}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{president.grade}</TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {president.region}
                            </span>
                          </TableCell>
                          <TableCell>
                            {president.centreActuel || (
                              <span className="text-muted-foreground italic">Non affecte</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={president.statut === "actif" ? "default" : "secondary"}>
                              {president.statut === "actif" ? "Actif" : "Disponible"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-destructive">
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
            </TabsContent>

            {/* Onglet Centres */}
            <TabsContent value="centres" className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={showNewCentreDialog} onOpenChange={setShowNewCentreDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90">
                      <Plus className="mr-2 h-4 w-4" />
                      Nouveau Centre
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Ajouter un Centre d&apos;Examen</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Numero du Centre</Label>
                          <Input placeholder="Ex: 005" />
                        </div>
                        <div className="space-y-2">
                          <Label>Capacite</Label>
                          <Input type="number" placeholder="Ex: 300" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Nom du Centre</Label>
                        <Input placeholder="Nom complet du centre" />
                      </div>
                      <div className="space-y-2">
                        <Label>Localisation</Label>
                        <Input placeholder="Adresse complete" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Region</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Selectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {regions.map(r => (
                                <SelectItem key={r} value={r}>{r}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Type d&apos;Examen</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Selectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {typesExamen.map(t => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowNewCentreDialog(false)}>
                        Annuler
                      </Button>
                      <Button className="bg-primary" onClick={() => setShowNewCentreDialog(false)}>
                        Enregistrer
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <Card className="border-border">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>N.</TableHead>
                        <TableHead>Nom du Centre</TableHead>
                        <TableHead>Localisation</TableHead>
                        <TableHead>Region</TableHead>
                        <TableHead>Type Examen</TableHead>
                        <TableHead>Capacite</TableHead>
                        <TableHead>President</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCentres.map((centre) => {
                        const president = presidents.find(p => p.id === centre.presidentId)
                        return (
                          <TableRow key={centre.id}>
                            <TableCell className="font-mono">{centre.numero}</TableCell>
                            <TableCell className="font-medium">{centre.nom}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {centre.localisation}
                              </span>
                            </TableCell>
                            <TableCell>{centre.region}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{centre.typeExamen}</Badge>
                            </TableCell>
                            <TableCell>{centre.capacite}</TableCell>
                            <TableCell>
                              {president ? (
                                <span>{president.nom} {president.prenom}</span>
                              ) : (
                                <span className="text-destructive italic">Non assigne</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={centre.statut === "actif" ? "default" : "destructive"}>
                                {centre.statut === "actif" ? "Actif" : "Sans President"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon">
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Onglet Affectations */}
            <TabsContent value="affectations" className="space-y-4">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Nouvelle Affectation</CardTitle>
                  <CardDescription>
                    Affecter un president a un centre d&apos;examen
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>President de Centre</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner un president..." />
                        </SelectTrigger>
                        <SelectContent>
                          {presidents.filter(p => p.statut === "disponible").map(p => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.nom} {p.prenom} - {p.region}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Centre d&apos;Examen</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner un centre..." />
                        </SelectTrigger>
                        <SelectContent>
                          {centres.filter(c => c.statut === "sans_president").map(c => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.nom} - {c.typeExamen}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Session</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Session..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2025">2025</SelectItem>
                          <SelectItem value="2026">2026</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Button className="bg-primary hover:bg-primary/90">
                      <Link2 className="mr-2 h-4 w-4" />
                      Affecter
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Affectations actuelles */}
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Affectations Actuelles (Session 2025)</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>President</TableHead>
                        <TableHead>Centre</TableHead>
                        <TableHead>Type Examen</TableHead>
                        <TableHead>Region</TableHead>
                        <TableHead>Date Debut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {historiqueAffectations.filter(a => a.dateFin === null).map((affectation) => {
                        const centre = centres.find(c => c.nom === affectation.centreNom)
                        return (
                          <TableRow key={affectation.id}>
                            <TableCell className="font-medium">{affectation.presidentNom}</TableCell>
                            <TableCell>{affectation.centreNom}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{centre?.typeExamen || "N/A"}</Badge>
                            </TableCell>
                            <TableCell>{centre?.region || "N/A"}</TableCell>
                            <TableCell>{affectation.dateDebut}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm">
                                Modifier
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Onglet Historique */}
            <TabsContent value="historique" className="space-y-4">
              <Card className="border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Historique des Affectations</CardTitle>
                      <CardDescription>
                        Suivi de toutes les affectations passees et actuelles
                      </CardDescription>
                    </div>
                    <Button variant="outline">
                      <FileText className="mr-2 h-4 w-4" />
                      Exporter PDF
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>President</TableHead>
                        <TableHead>Centre</TableHead>
                        <TableHead>Session</TableHead>
                        <TableHead>Date Debut</TableHead>
                        <TableHead>Date Fin</TableHead>
                        <TableHead>Statut</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {historiqueAffectations.map((affectation) => (
                        <TableRow key={affectation.id}>
                          <TableCell className="font-medium">{affectation.presidentNom}</TableCell>
                          <TableCell>{affectation.centreNom}</TableCell>
                          <TableCell>{affectation.session}</TableCell>
                          <TableCell>{affectation.dateDebut}</TableCell>
                          <TableCell>{affectation.dateFin || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={affectation.dateFin ? "secondary" : "default"}>
                              {affectation.dateFin ? "Terminee" : "En cours"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
    </div>
  )
}
