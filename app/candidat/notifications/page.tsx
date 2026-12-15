"use client"

import { useState } from "react"
import { Search, Check, X, Bell, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CandidatNotificationsPage() {
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterRead, setFilterRead] = useState("all")

  const mockNotifications = [
    {
      id: 1,
      titre: "Publication des résultats BAC 2025",
      message: "Les résultats du BAC 2025 sont maintenant disponibles. Connectez-vous pour consulter vos résultats.",
      type: "Publication",
      date: "15/07/2025 10:00",
      lu: false,
    },
    {
      id: 2,
      titre: "Votre demande de diplôme est prête",
      message: "Votre demande de diplôme pour le BAC 2025 est prête. Vous pouvez venir le récupérer au centre.",
      type: "Diplôme",
      date: "25/07/2025 14:30",
      lu: false,
    },
    {
      id: 3,
      titre: "Réponse à votre réclamation",
      message: "Votre réclamation concernant la note de Philosophie a été traitée. Veuillez consulter la réponse dans l'onglet Réclamations.",
      type: "Réclamation",
      date: "20/07/2025 09:15",
      lu: true,
    },
    {
      id: 4,
      titre: "Rappel : Délai de réclamation",
      message: "Le délai de réclamation pour les résultats du BAC 2025 expire dans 7 jours.",
      type: "Système",
      date: "22/07/2025 08:00",
      lu: true,
    },
  ]

  const filteredNotifications = mockNotifications.filter((notification) => {
    const matchSearch =
      !search ||
      notification.titre.toLowerCase().includes(search.toLowerCase()) ||
      notification.message.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === "all" || notification.type === filterType
    const matchRead = filterRead === "all" || (filterRead === "lu" ? notification.lu : !notification.lu)
    return matchSearch && matchType && matchRead
  })

  const markAsRead = (id: number) => {
    alert(`Notification ${id} marquée comme lue`)
  }

  const markAllAsRead = () => {
    alert("Toutes les notifications marquées comme lues")
  }

  return (
    <div className="px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground">Vos notifications et alertes</p>
        </div>
        <Button variant="outline" onClick={markAllAsRead}>
          <Check className="mr-2 h-4 w-4" />
          Tout marquer comme lu
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="flex flex-wrap items-end gap-4 p-6">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-sm">Rechercher</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Titre, message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm">Type</label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="Publication">Publication</SelectItem>
                <SelectItem value="Diplôme">Diplôme</SelectItem>
                <SelectItem value="Réclamation">Réclamation</SelectItem>
                <SelectItem value="Système">Système</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm">Statut</label>
            <Select value={filterRead} onValueChange={setFilterRead}>
              <SelectTrigger className="w-44 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="non_lu">Non lu</SelectItem>
                <SelectItem value="lu">Lu</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.map((notification) => (
          <Card
            key={notification.id}
            className={`border-border bg-card ${!notification.lu ? "border-l-4 border-l-primary" : ""}`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                    !notification.lu ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}>
                    <Bell className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold ${!notification.lu ? "text-foreground" : "text-muted-foreground"}`}>
                        {notification.titre}
                      </h3>
                      {!notification.lu && <Badge className="bg-primary text-primary-foreground">Nouveau</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{notification.type}</span>
                      <span>•</span>
                      <span>{notification.date}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {!notification.lu && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredNotifications.length === 0 && (
          <Card className="border-border bg-card">
            <CardContent className="flex items-center justify-center p-12">
              <div className="text-center">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune notification trouvée.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
