"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, Check, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Notification {
  id: string
  titre: string
  message: string
  type: string
  date: string
}

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE: "en attente",
  EN_TRAITEMENT: "en cours de traitement",
  PRET: "prête",
  LIVRE: "livrée",
  ANNULEE: "annulée",
}

const RECLAMATION_LABELS: Record<string, string> = {
  EN_ATTENTE: "en attente",
  EN_COURS: "en cours d'examen",
  RESOLUE: "résolue",
  REJETEE: "rejetée",
}

export default function CandidatNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterRead, setFilterRead] = useState("all")
  const [readIds, setReadIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("notif-read")
      if (stored) setReadIds(new Set(JSON.parse(stored)))
    } catch {}
  }, [])

  useEffect(() => {
    fetch("/api/candidat")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const c = data?.candidat
        if (!c) return
        const notifs: Notification[] = []

        for (const r of c.resultats || []) {
          if (r.exam?.published) {
            notifs.push({
              id: `res-${r.id}`,
              titre: `Résultats ${r.exam.type} ${r.exam.year} disponibles`,
              message: `Vos résultats du ${r.exam.type} ${r.exam.year} sont publiés. Moyenne : ${r.moyenne?.toFixed(2)} — ${r.decision === "ADMIS" ? "Admis" : r.decision === "AJOURNE" ? "Ajourné" : "Non admis"}.`,
              type: "Publication",
              date: new Date(r.exam.datePublication || r.updatedAt || Date.now()).toLocaleString("fr-FR"),
            })
          }
        }
        for (const d of c.demandeDiplomes || []) {
          notifs.push({
            id: `dip-${d.id}`,
            titre: `Demande de diplôme ${STATUS_LABELS[d.status] || d.status}`,
            message: `Votre demande de diplôme ${d.exam?.type || ""} ${d.exam?.year || ""} est ${STATUS_LABELS[d.status] || d.status}. Code de suivi : ${d.codeSuivi}.`,
            type: "Diplôme",
            date: new Date(d.updatedAt || d.dateDemande).toLocaleString("fr-FR"),
          })
        }
        for (const r of c.reclamations || []) {
          if (r.reponse) {
            notifs.push({
              id: `rec-${r.id}`,
              titre: `Réponse à votre réclamation`,
              message: `Votre réclamation (${r.type}) est ${RECLAMATION_LABELS[r.statut] || r.statut}. Réponse : ${r.reponse}`,
              type: "Réclamation",
              date: new Date(r.updatedAt || r.date).toLocaleString("fr-FR"),
            })
          }
        }

        notifs.sort((a, b) => b.date.localeCompare(a.date))
        setNotifications(notifs.slice(0, 30))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const persistRead = (ids: Set<string>) => {
    setReadIds(ids)
    try {
      sessionStorage.setItem("notif-read", JSON.stringify([...ids]))
    } catch {}
  }

  const markAsRead = (id: string) => {
    const next = new Set(readIds)
    next.add(id)
    persistRead(next)
  }

  const markAllAsRead = () => {
    persistRead(new Set(notifications.map((n) => n.id)))
  }

  const filteredNotifications = useMemo(
    () =>
      notifications.filter((n) => {
        const matchSearch =
          !search ||
          n.titre.toLowerCase().includes(search.toLowerCase()) ||
          n.message.toLowerCase().includes(search.toLowerCase())
        const matchType = filterType === "all" || n.type === filterType
        const isRead = readIds.has(n.id)
        const matchRead = filterRead === "all" || (filterRead === "lu" ? isRead : !isRead)
        return matchSearch && matchType && matchRead
      }),
    [notifications, search, filterType, filterRead, readIds]
  )

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length

  return (
    <div className="px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground">Vos notifications et alertes ({unreadCount} non lue{unreadCount > 1 ? "s" : ""})</p>
        </div>
        <Button variant="outline" onClick={markAllAsRead} disabled={unreadCount === 0}>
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
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const isRead = readIds.has(notification.id)
            return (
              <Card
                key={notification.id}
                className={`border-border bg-card ${!isRead ? "border-l-4 border-l-primary" : ""}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                        !isRead ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      }`}>
                        <Bell className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`font-semibold ${!isRead ? "text-foreground" : "text-muted-foreground"}`}>
                            {notification.titre}
                          </h3>
                          {!isRead && <Badge className="bg-primary text-primary-foreground">Nouveau</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{notification.type}</span>
                          <span>•</span>
                          <span>{notification.date}</span>
                        </div>
                      </div>
                    </div>
                    {!isRead && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => markAsRead(notification.id)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
        {!loading && filteredNotifications.length === 0 && (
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
