"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Bell, Mail, Smartphone, CheckCircle2, Clock, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface Subscription {
  id: string
  matricule: string
  examen: string
  session: string
  email: string
  telephone: string
  emailActive: boolean
  smsActive: boolean
  statut: "actif" | "envoye" | "erreur"
  dateCreation: string
}

const mockSubscriptions: Subscription[] = [
  {
    id: "SUB-001",
    matricule: "BAC2024-001234",
    examen: "BAC",
    session: "2024",
    email: "jean.rakoto@email.com",
    telephone: "+XX XX XXX XX XX",
    emailActive: true,
    smsActive: true,
    statut: "actif",
    dateCreation: "15/05/2024"
  },
  {
    id: "SUB-002",
    matricule: "BEPC2024-005678",
    examen: "BEPC",
    session: "2024",
    email: "marie.rabe@email.com",
    telephone: "+XX XX XXX XX XX",
    emailActive: true,
    smsActive: false,
    statut: "envoye",
    dateCreation: "10/05/2024"
  }
]

export function NotificationsModule() {
  const [formData, setFormData] = useState({
    matricule: "",
    examen: "",
    session: "",
    email: "",
    telephone: "",
    emailActive: true,
    smsActive: true
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [subscriptions] = useState<Subscription[]>(mockSubscriptions)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1200))
    setIsSubmitting(false)
    setSubmitted(true)
  }

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "actif":
        return <Badge className="bg-primary text-primary-foreground"><Clock className="h-3 w-3 mr-1" />En attente</Badge>
      case "envoye":
        return <Badge className="bg-success text-success-foreground"><CheckCircle2 className="h-3 w-3 mr-1" />Envoye</Badge>
      case "erreur":
        return <Badge className="bg-destructive text-destructive-foreground"><AlertCircle className="h-3 w-3 mr-1" />Erreur</Badge>
      default:
        return null
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Subscription Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            S&apos;inscrire aux notifications
          </CardTitle>
          <CardDescription>
            Recevez vos resultats automatiquement par SMS et/ou email des leur publication officielle.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="text-center space-y-4 py-6">
              <div className="h-16 w-16 rounded-full bg-success/20 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <h3 className="text-xl font-bold">Inscription reussie</h3>
              <p className="text-muted-foreground">
                Vous recevrez vos resultats des leur publication sur les canaux selectionnes.
              </p>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Nouvelle inscription
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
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
                      <SelectItem value="2025">2025</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="matricule">Numero matricule *</Label>
                <Input
                  id="matricule"
                  required
                  placeholder="Ex: BAC2024-001234"
                  value={formData.matricule}
                  onChange={(e) => setFormData({...formData, matricule: e.target.value})}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Mail className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Notification Email</p>
                        <p className="text-xs text-muted-foreground">Recevoir par email</p>
                      </div>
                    </div>
                    <Switch 
                      checked={formData.emailActive}
                      onCheckedChange={(checked) => setFormData({...formData, emailActive: checked})}
                    />
                  </div>
                  {formData.emailActive && (
                    <div className="space-y-2">
                      <Label htmlFor="email">Adresse email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="votre@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center">
                        <Smartphone className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <p className="font-medium">Notification SMS</p>
                        <p className="text-xs text-muted-foreground">Recevoir par SMS</p>
                      </div>
                    </div>
                    <Switch 
                      checked={formData.smsActive}
                      onCheckedChange={(checked) => setFormData({...formData, smsActive: checked})}
                    />
                  </div>
                  {formData.smsActive && (
                    <div className="space-y-2">
                      <Label htmlFor="telephone">Numero de telephone</Label>
                      <Input
                        id="telephone"
                        placeholder="+XX XX XXX XX XX"
                        value={formData.telephone}
                        onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                      />
                    </div>
                  )}
                </div>
              </div>

              <Alert>
                <Bell className="h-4 w-4" />
                <AlertTitle>Comment ca marche ?</AlertTitle>
                <AlertDescription>
                  Des que les resultats de votre examen seront publies officiellement, vous recevrez
                  automatiquement une notification avec votre decision (Admis/Ajourne) et un lien
                  pour consulter vos notes detaillees.
                </AlertDescription>
              </Alert>

              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90"
                disabled={isSubmitting || (!formData.emailActive && !formData.smsActive)}
              >
                {isSubmitting ? "Inscription en cours..." : "S'inscrire aux notifications"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Existing Subscriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Mes inscriptions</CardTitle>
          <CardDescription>
            Historique de vos inscriptions aux notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {subscriptions.length > 0 ? (
            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{sub.examen} - Session {sub.session}</p>
                      {getStatutBadge(sub.statut)}
                    </div>
                    <p className="text-sm text-muted-foreground">Matricule: {sub.matricule}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      {sub.emailActive && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {sub.email}
                        </span>
                      )}
                      {sub.smsActive && (
                        <span className="flex items-center gap-1">
                          <Smartphone className="h-3 w-3" /> {sub.telephone}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">Inscrit le {sub.dateCreation}</p>
                    <Button variant="outline" size="sm">Modifier</Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Aucune inscription aux notifications pour le moment.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
