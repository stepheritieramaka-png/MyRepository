"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, FileText, Upload, Clock, CheckCircle2, XCircle, Search, MessageSquare } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface Reclamation {
  id: string
  type: string
  sujet: string
  statut: "en_attente" | "en_cours" | "resolue" | "rejetee"
  dateCreation: string
  dateMAJ: string
  description: string
  reponse?: string
}

const TYPE_API_MAP: Record<string, string> = {
  erreur_note: "NOTE",
  erreur_identite: "AUTRE",
  note_manquante: "NOTE",
  erreur_moyenne: "NOTE",
  erreur_mention: "DECISION",
  probleme_diplome: "DIPLOME",
  autre: "AUTRE",
}

const STATUT_UI_MAP: Record<string, Reclamation["statut"]> = {
  EN_ATTENTE: "en_attente",
  EN_COURS: "en_cours",
  RESOLUE: "resolue",
  REJETEE: "rejetee",
}

const statutConfig = {
  en_attente: { label: "En attente", color: "bg-warning text-warning-foreground", icon: Clock },
  en_cours: { label: "En cours", color: "bg-primary text-primary-foreground", icon: MessageSquare },
  resolue: { label: "Resolue", color: "bg-success text-success-foreground", icon: CheckCircle2 },
  rejetee: { label: "Rejetee", color: "bg-destructive text-destructive-foreground", icon: XCircle }
}

export function ReclamationModule() {
  const [activeTab, setActiveTab] = useState("nouvelle")
  const [formData, setFormData] = useState({
    matricule: "",
    codeVerification: "",
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    examen: "",
    session: "",
    typeReclamation: "",
    sujet: "",
    description: ""
  })
  const [searchId, setSearchId] = useState("")
  const [searchCode, setSearchCode] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [trackingId, setTrackingId] = useState("")
  const [reclamations, setReclamations] = useState<Reclamation[]>([])
  const [trackingSearched, setTrackingSearched] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError("")
    if (!formData.typeReclamation || !formData.sujet || !formData.description) {
      setSubmitError("Veuillez remplir le type, le sujet et la description.")
      return
    }
    setIsSubmitting(true)
    try {
      const res = await fetch("/api/reclamations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: TYPE_API_MAP[formData.typeReclamation] || "AUTRE",
          motif: formData.sujet,
          description: `${formData.description}\n\n[${formData.examen} ${formData.session}] ${formData.email} ${formData.telephone}`.trim(),
          matricule: formData.matricule,
          codeVerification: formData.codeVerification,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || "Erreur lors de l'envoi")
      } else {
        setSubmitted(true)
      }
    } catch {
      setSubmitError("Erreur réseau")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSearch = async () => {
    if (!searchId || !searchCode) return
    try {
      const res = await fetch(
        `/api/reclamations?matricule=${encodeURIComponent(searchId)}&codeVerification=${encodeURIComponent(searchCode)}`
      )
      const data = await res.json()
      if (!res.ok) {
        setReclamations([])
      } else {
        setReclamations(
          (Array.isArray(data) ? data : []).map((r: any) => ({
            id: r.id.slice(0, 8).toUpperCase(),
            type: r.type,
            sujet: r.motif,
            statut: STATUT_UI_MAP[r.statut] || "en_attente",
            dateCreation: new Date(r.date).toLocaleDateString("fr-FR"),
            dateMAJ: new Date(r.updatedAt).toLocaleDateString("fr-FR"),
            description: r.description,
            reponse: r.reponse || undefined,
          }))
        )
      }
    } catch {
      setReclamations([])
    }
    setTrackingSearched(true)
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
        <TabsTrigger value="nouvelle" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Nouvelle reclamation
        </TabsTrigger>
        <TabsTrigger value="suivi" className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          Suivi de reclamation
        </TabsTrigger>
      </TabsList>

      {/* New Reclamation Tab */}
      <TabsContent value="nouvelle">
        {submitted ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-success/20 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-8 w-8 text-success" />
                </div>
                <h3 className="text-xl font-bold">Réclamation soumise avec succès</h3>
                <p className="text-muted-foreground">
                  Votre réclamation a été enregistrée. Vous pouvez suivre son état dans l'onglet
                  « Suivi de réclamation » avec votre matricule et votre code de vérification.
                </p>
                <div className="flex gap-4 justify-center pt-4">
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    Nouvelle réclamation
                  </Button>
                  <Button onClick={() => { setActiveTab("suivi"); setSearchId(formData.matricule); setSearchCode(formData.codeVerification) }}>
                    Suivre ma réclamation
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-primary" />
                Formulaire de reclamation
              </CardTitle>
              <CardDescription>
                Remplissez tous les champs obligatoires pour soumettre votre reclamation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Identification */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Identification
                  </h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="matricule">Numéro matricule *</Label>
                      <Input
                        id="matricule"
                        required
                        placeholder="Ex: BAC2025000001"
                        value={formData.matricule}
                        onChange={(e) => setFormData({...formData, matricule: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="codeVerification">Code de vérification *</Label>
                      <Input
                        id="codeVerification"
                        required
                        placeholder="XXXX-XXXX-XXXX"
                        value={formData.codeVerification}
                        onChange={(e) => setFormData({...formData, codeVerification: e.target.value.toUpperCase()})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nom">Nom *</Label>
                      <Input
                        id="nom"
                        required
                        placeholder="Votre nom"
                        value={formData.nom}
                        onChange={(e) => setFormData({...formData, nom: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="prenom">Prenom *</Label>
                      <Input
                        id="prenom"
                        required
                        placeholder="Votre prenom"
                        value={formData.prenom}
                        onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        placeholder="votre@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="telephone">Telephone</Label>
                      <Input
                        id="telephone"
                        placeholder="+XX XX XXX XX XX"
                        value={formData.telephone}
                        onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Examen */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Examen concerne
                  </h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="examen">Type d&apos;examen *</Label>
                      <Select 
                        value={formData.examen} 
                        onValueChange={(v) => setFormData({...formData, examen: v})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CEPE">CEPE</SelectItem>
                          <SelectItem value="BEPC">BEPC</SelectItem>
                          <SelectItem value="BAC">Baccalaureat</SelectItem>
                          <SelectItem value="CONCOURS">Concours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="session">Session *</Label>
                      <Select 
                        value={formData.session} 
                        onValueChange={(v) => setFormData({...formData, session: v})}
                      >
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
                  </div>
                </div>

                {/* Reclamation */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Details de la reclamation
                  </h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="typeReclamation">Type de reclamation *</Label>
                      <Select 
                        value={formData.typeReclamation} 
                        onValueChange={(v) => setFormData({...formData, typeReclamation: v})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner le type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="erreur_note">Erreur de note</SelectItem>
                          <SelectItem value="erreur_identite">Erreur d&apos;identite</SelectItem>
                          <SelectItem value="note_manquante">Note manquante</SelectItem>
                          <SelectItem value="erreur_moyenne">Erreur de moyenne</SelectItem>
                          <SelectItem value="erreur_mention">Erreur de mention</SelectItem>
                          <SelectItem value="probleme_diplome">Probleme de diplome</SelectItem>
                          <SelectItem value="autre">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sujet">Sujet *</Label>
                      <Input
                        id="sujet"
                        required
                        placeholder="Resume de votre reclamation"
                        value={formData.sujet}
                        onChange={(e) => setFormData({...formData, sujet: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description detaillee *</Label>
                      <Textarea
                        id="description"
                        required
                        rows={5}
                        placeholder="Decrivez en detail votre reclamation..."
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Pieces jointes */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Pieces justificatives (optionnel)
                  </h4>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Glissez vos fichiers ici ou cliquez pour selectionner
                    </p>
                    <Button type="button" variant="outline" size="sm">
                      Parcourir
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      Formats acceptes: PDF, JPG, PNG (max 5 Mo par fichier)
                    </p>
                  </div>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Important</AlertTitle>
                  <AlertDescription>
                    Le matricule et le code de vérification figurent sur votre relevé de résultats.
                    Assurez-vous que toutes les informations sont correctes avant de soumettre.
                  </AlertDescription>
                </Alert>

                {submitError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{submitError}</AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Envoi en cours..." : "Soumettre la reclamation"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </TabsContent>

      {/* Tracking Tab */}
      <TabsContent value="suivi">
        <div className="space-y-6 max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-primary" />
                Rechercher une reclamation
              </CardTitle>
              <CardDescription>
                Entrez votre numero de reclamation ou matricule pour voir l&apos;etat de vos demandes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  placeholder="Numéro de matricule"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  className="flex-1"
                />
                <Input
                  placeholder="Code de vérification"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                  className="flex-1"
                />
                <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90">
                  Rechercher
                </Button>
              </div>
            </CardContent>
          </Card>

          {trackingSearched && reclamations.length === 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Aucune réclamation trouvée pour ces identifiants.</AlertDescription>
            </Alert>
          )}

          {reclamations.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Vos reclamations</h3>
              {reclamations.map((rec) => {
                const config = statutConfig[rec.statut]
                const StatusIcon = config.icon
                return (
                  <Card key={rec.id}>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{rec.id}</Badge>
                              <Badge className={config.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {config.label}
                              </Badge>
                            </div>
                            <h4 className="font-semibold mt-2">{rec.sujet}</h4>
                            <p className="text-sm text-muted-foreground">Type: {rec.type}</p>
                          </div>
                          <div className="text-sm text-muted-foreground text-right">
                            <p>Cree le: {rec.dateCreation}</p>
                            <p>MAJ: {rec.dateMAJ}</p>
                          </div>
                        </div>
                        <div className="bg-muted/50 p-3 rounded-lg">
                          <p className="text-sm font-medium mb-1">Description:</p>
                          <p className="text-sm text-muted-foreground">{rec.description}</p>
                        </div>
                        {rec.reponse && (
                          <div className="bg-primary/5 border border-primary/20 p-3 rounded-lg">
                            <p className="text-sm font-medium mb-1 text-primary">Reponse:</p>
                            <p className="text-sm">{rec.reponse}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  )
}
