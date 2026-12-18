"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, GraduationCap, Building2, Lightbulb, TrendingUp, BookOpen, MapPin, Star, ChevronRight } from "lucide-react"

interface OrientationResult {
  matricule: string
  nom: string
  prenom: string
  examen: string
  moyenne: number
  mention: string
  filieres: Filiere[]
  etablissements: Etablissement[]
  conseils: string[]
}

interface Filiere {
  nom: string
  domaine: string
  compatibilite: number
  debouches: string[]
  description: string
}

interface Etablissement {
  nom: string
  ville: string
  type: string
  filieres: string[]
  note: number
}

const mockOrientationData: OrientationResult = {
  matricule: "BAC2024-001234",
  nom: "RAKOTO",
  prenom: "Jean",
  examen: "BAC",
  moyenne: 14.5,
  mention: "Assez Bien",
  filieres: [
    {
      nom: "Informatique et Genie Logiciel",
      domaine: "Sciences et Technologies",
      compatibilite: 92,
      debouches: ["Developpeur", "Chef de projet IT", "Data Scientist", "Architecte logiciel"],
      description: "Formation complete en programmation, bases de donnees, et genie logiciel."
    },
    {
      nom: "Genie Civil",
      domaine: "Sciences et Technologies",
      compatibilite: 85,
      debouches: ["Ingenieur BTP", "Conducteur de travaux", "Urbaniste"],
      description: "Conception et realisation d'ouvrages de construction et d'infrastructures."
    },
    {
      nom: "Sciences Economiques et Gestion",
      domaine: "Economie et Commerce",
      compatibilite: 78,
      debouches: ["Economiste", "Gestionnaire", "Analyste financier", "Entrepreneur"],
      description: "Etude des mecanismes economiques et techniques de gestion."
    },
    {
      nom: "Droit et Sciences Politiques",
      domaine: "Sciences Juridiques",
      compatibilite: 72,
      debouches: ["Avocat", "Magistrat", "Juriste d'entreprise", "Diplomate"],
      description: "Formation juridique complete avec specialisation possible."
    }
  ],
  etablissements: [
    {
      nom: "Universite Polytechnique Nationale",
      ville: "Capitale",
      type: "Public",
      filieres: ["Informatique", "Genie Civil", "Electronique"],
      note: 4.5
    },
    {
      nom: "Institut Superieur de Technologie",
      ville: "Capitale",
      type: "Public",
      filieres: ["Informatique", "Reseaux", "Maintenance"],
      note: 4.2
    },
    {
      nom: "ISCAM - Institut Superieur de la Communication",
      ville: "Capitale",
      type: "Prive",
      filieres: ["Marketing", "Communication", "Gestion"],
      note: 4.3
    },
    {
      nom: "Universite Regionale",
      ville: "Region 2",
      type: "Public",
      filieres: ["Informatique", "Mathematiques", "Physique"],
      note: 4.0
    }
  ],
  conseils: [
    "Avec une moyenne de 14.5/20, vous avez un excellent profil pour les filieres scientifiques et technologiques.",
    "Vos notes en mathematiques (16/20) et en physique (15/20) indiquent une forte aptitude pour l'ingenierie.",
    "Considerez les concours d'entree aux grandes ecoles qui correspondent a votre niveau.",
    "Renforcez votre anglais technique qui sera essentiel dans les filieres technologiques.",
    "Participez aux journees portes ouvertes des etablissements pour mieux comprendre les formations."
  ]
}

export function OrientationModule() {
  const [matricule, setMatricule] = useState("")
  const [examen, setExamen] = useState("")
  const [session, setSession] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<OrientationResult | null>(null)

  const handleSearch = async () => {
    if (!matricule || !examen || !session) return
    
    setIsLoading(true)
    // Simulation API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    setResult(mockOrientationData)
    setIsLoading(false)
  }

  return (
    <div className="space-y-6">
      {/* Search Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Rechercher mon orientation
          </CardTitle>
          <CardDescription>
            Entrez vos informations pour obtenir des recommandations personnalisees
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="examen">Type d&apos;examen</Label>
              <Select value={examen} onValueChange={setExamen}>
                <SelectTrigger>
                  <SelectValue placeholder="Selectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BAC">Baccalaureat (BAC)</SelectItem>
                  <SelectItem value="BEPC">BEPC</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="session">Session</Label>
              <Select value={session} onValueChange={setSession}>
                <SelectTrigger>
                  <SelectValue placeholder="Selectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2023">2023</SelectItem>
                  <SelectItem value="2022">2022</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="matricule">Numero matricule</Label>
              <Input
                id="matricule"
                placeholder="Ex: BAC2024-001234"
                value={matricule}
                onChange={(e) => setMatricule(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={handleSearch} 
                className="w-full bg-primary hover:bg-primary/90"
                disabled={isLoading || !matricule || !examen || !session}
              >
                {isLoading ? "Analyse en cours..." : "Obtenir mon orientation"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Profile Summary */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
                    <GraduationCap className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{result.prenom} {result.nom}</h3>
                    <p className="text-muted-foreground">Matricule: {result.matricule}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="text-center px-4 py-2 bg-card rounded-lg">
                    <p className="text-2xl font-bold text-primary">{result.moyenne}/20</p>
                    <p className="text-xs text-muted-foreground">Moyenne</p>
                  </div>
                  <div className="text-center px-4 py-2 bg-card rounded-lg">
                    <Badge className="bg-success text-success-foreground">{result.mention}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">Mention</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="filieres" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="filieres" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Filieres
              </TabsTrigger>
              <TabsTrigger value="etablissements" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Etablissements
              </TabsTrigger>
              <TabsTrigger value="conseils" className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4" />
                Conseils
              </TabsTrigger>
            </TabsList>

            {/* Filieres Tab */}
            <TabsContent value="filieres" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {result.filieres.map((filiere, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{filiere.nom}</CardTitle>
                          <Badge variant="outline" className="mt-1">{filiere.domaine}</Badge>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-primary">{filiere.compatibilite}%</span>
                          <p className="text-xs text-muted-foreground">Compatibilite</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Progress value={filiere.compatibilite} className="h-2" />
                      <p className="text-sm text-muted-foreground">{filiere.description}</p>
                      <div>
                        <p className="text-sm font-medium mb-2">Debouches :</p>
                        <div className="flex flex-wrap gap-1">
                          {filiere.debouches.map((debouche, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {debouche}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button variant="outline" className="w-full mt-2" size="sm">
                        En savoir plus <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Etablissements Tab */}
            <TabsContent value="etablissements" className="space-y-4">
              <div className="grid gap-4">
                {result.etablissements.map((etab, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <Building2 className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{etab.nom}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3" />
                              {etab.ville}
                              <Badge variant={etab.type === "Public" ? "default" : "secondary"} className="ml-2">
                                {etab.type}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {etab.filieres.map((f, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {f}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-warning text-warning" />
                            <span className="font-semibold">{etab.note}</span>
                            <span className="text-muted-foreground text-sm">/5</span>
                          </div>
                          <Button size="sm">
                            Voir details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Conseils Tab */}
            <TabsContent value="conseils" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Conseils personnalises
                  </CardTitle>
                  <CardDescription>
                    Recommandations basees sur votre profil et vos resultats
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    {result.conseils.map((conseil, index) => (
                      <li key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-primary">{index + 1}</span>
                        </div>
                        <p className="text-sm">{conseil}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  )
}
