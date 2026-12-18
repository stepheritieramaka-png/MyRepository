"use client"

import { useState, useEffect, useCallback } from "react"
import { Users, Shield, Plus, Search, MoreHorizontal, Key, Ban, Edit, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AdminUser {
  id: string
  nom: string
  prenom: string
  email: string
  role: string
  roleDb: string
  status: "Actif" | "Inactif"
  statusDb: string
  lastLogin: string
}

const ROLE_TO_DB: Record<string, string> = {
  "Super Admin": "SUPER_ADMIN",
  "Admin Regional": "ADMIN_REGIONAL",
  "Operateur de Saisie": "OPERATEUR_SAISIE",
  "Auditeur": "AUDITEUR",
}

const ROLE_FROM_DB: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN_REGIONAL: "Admin Regional",
  OPERATEUR_SAISIE: "Operateur de Saisie",
  AUDITEUR: "Auditeur",
}

function mapUser(u: any): AdminUser {
  return {
    id: u.id,
    nom: u.nom,
    prenom: u.prenom,
    email: u.email,
    role: ROLE_FROM_DB[u.role] || u.role,
    roleDb: u.role,
    status: u.status === "ACTIF" ? "Actif" : "Inactif",
    statusDb: u.status,
    lastLogin: u.lastLogin ? new Date(u.lastLogin).toLocaleString("fr-FR") : "-",
  }
}

function getRoleBadge(role: string) {
  switch (role) {
    case "Super Admin":
      return <Badge className="bg-primary text-primary-foreground">{role}</Badge>
    case "Admin Regional":
      return <Badge className="bg-secondary text-secondary-foreground">{role}</Badge>
    case "Operateur de Saisie":
      return <Badge variant="outline">{role}</Badge>
    case "Auditeur":
      return <Badge variant="outline" className="border-amber-500 text-amber-600">{role}</Badge>
    default:
      return <Badge variant="outline">{role}</Badge>
  }
}

export default function AdminUtilisateursPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [actionDialog, setActionDialog] = useState<"edit" | "reset" | "deactivate" | "create" | null>(null)
  const [newRole, setNewRole] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [newUser, setNewUser] = useState({
    nom: "",
    prenom: "",
    email: "",
    role: "Operateur de Saisie",
    password: "",
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/users")
      const data = res.ok ? await res.json() : []
      setUsers(Array.isArray(data) ? data.map(mapUser) : [])
    } catch {
      setUsers([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = users.filter(
    (u) =>
      !search ||
      u.nom.toLowerCase().includes(search.toLowerCase()) ||
      u.prenom.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleEditRole = async () => {
    if (selectedUser && newRole) {
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: ROLE_TO_DB[newRole] || newRole }),
      })
      if (res.ok) {
        alert(`Rôle modifié pour ${selectedUser.prenom} ${selectedUser.nom}: ${newRole}`)
        load()
      } else {
        alert("Erreur lors de la modification")
      }
      setActionDialog(null)
      setSelectedUser(null)
      setNewRole("")
    }
  }

  const handleResetPassword = async () => {
    if (selectedUser && newPassword.length >= 6) {
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      })
      if (res.ok) {
        alert(`Mot de passe réinitialisé pour ${selectedUser.prenom} ${selectedUser.nom}.`)
      } else {
        alert("Erreur lors de la réinitialisation")
      }
      setActionDialog(null)
      setSelectedUser(null)
      setNewPassword("")
    }
  }

  const handleDeactivate = async () => {
    if (selectedUser) {
      const newStatusDb = selectedUser.statusDb === "ACTIF" ? "INACTIF" : "ACTIF"
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatusDb }),
      })
      if (res.ok) {
        alert(`Compte ${newStatusDb === "INACTIF" ? "désactivé" : "activé"} pour ${selectedUser.prenom} ${selectedUser.nom}`)
        load()
      } else {
        alert("Erreur lors de la mise à jour")
      }
      setActionDialog(null)
      setSelectedUser(null)
    }
  }

  const handleCreateUser = async () => {
    if (newUser.nom && newUser.prenom && newUser.email && newUser.password) {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: newUser.nom,
          prenom: newUser.prenom,
          email: newUser.email,
          password: newUser.password,
          role: ROLE_TO_DB[newUser.role] || newUser.role,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        alert(`Utilisateur ${newUser.prenom} ${newUser.nom} créé avec succès !`)
        load()
      } else {
        alert(data.error || "Erreur lors de la création")
      }
      setActionDialog(null)
      setNewUser({ nom: "", prenom: "", email: "", role: "Operateur de Saisie", password: "" })
    }
  }

  const openActionDialog = (user: AdminUser, action: "edit" | "reset" | "deactivate") => {
    setSelectedUser(user)
    setNewRole(user.role)
    setNewPassword("")
    setActionDialog(action)
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Gestion des Utilisateurs</h1>
          <p className="mt-1 text-muted-foreground">Gerez les comptes et les roles d{"'"}acces</p>
        </div>
        <Button size="sm" onClick={() => setActionDialog("create")}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvel Utilisateur
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{users.length}</p>
              <p className="text-xs text-muted-foreground">Utilisateurs totaux</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{users.filter((u) => u.status === "Actif").length}</p>
              <p className="text-xs text-muted-foreground">Comptes actifs</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{users.filter((u) => u.role === "Super Admin").length}</p>
              <p className="text-xs text-muted-foreground">Super Admins</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6 border-border bg-card">
        <CardContent className="p-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm">Rechercher un utilisateur</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Nom, prenom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Liste des Utilisateurs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Utilisateur</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Email</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Role</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Statut</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Derniere connexion</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-xs text-primary">
                            {user.prenom[0]}{user.nom[0]}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{user.prenom} {user.nom}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{user.email}</td>
                    <td className="px-6 py-3">{getRoleBadge(user.role)}</td>
                    <td className="px-6 py-3">
                      <Badge variant={user.status === "Actif" ? "default" : "outline"} className={user.status === "Actif" ? "bg-secondary text-secondary-foreground" : ""}>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{user.lastLogin}</td>
                    <td className="px-6 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openActionDialog(user, "edit")}>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier le role
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openActionDialog(user, "reset")}>
                            <Key className="mr-2 h-4 w-4" />
                            Reinitialiser mot de passe
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => openActionDialog(user, "deactivate")}
                            className={user.status === "Actif" ? "text-destructive" : ""}
                          >
                            <Ban className="mr-2 h-4 w-4" />
                            {user.status === "Actif" ? "Desactiver" : "Activer"} le compte
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Role Dialog */}
      <Dialog open={actionDialog === "edit"} onOpenChange={(open) => !open && setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le role</DialogTitle>
            <DialogDescription>
              Changer le role de {selectedUser?.prenom} {selectedUser?.nom}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nouveau role</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Super Admin">Super Admin</SelectItem>
                  <SelectItem value="Admin Regional">Admin Regional</SelectItem>
                  <SelectItem value="Operateur de Saisie">Operateur de Saisie</SelectItem>
                  <SelectItem value="Auditeur">Auditeur</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>
              Annuler
            </Button>
            <Button onClick={handleEditRole}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={actionDialog === "reset"} onOpenChange={(open) => !open && setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reinitialiser le mot de passe</DialogTitle>
            <DialogDescription>
              Envoyer un lien de reinitialisation a {selectedUser?.prenom} {selectedUser?.nom}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              Définir un nouveau mot de passe pour <strong>{selectedUser?.prenom} {selectedUser?.nom}</strong>.
            </p>
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 caractères"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>
              Annuler
            </Button>
            <Button onClick={handleResetPassword} disabled={newPassword.length < 6}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Réinitialiser
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate Dialog */}
      <Dialog open={actionDialog === "deactivate"} onOpenChange={(open) => !open && setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedUser?.status === "Actif" ? "Desactiver" : "Activer"} le compte
            </DialogTitle>
            <DialogDescription>
              {selectedUser?.status === "Actif"
                ? "L'utilisateur ne pourra plus se connecter a la plateforme."
                : "L'utilisateur pourra a nouveau se connecter a la plateforme."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Etes-vous sur de vouloir {selectedUser?.status === "Actif" ? "desactiver" : "activer"} le compte de{" "}
              <strong>{selectedUser?.prenom} {selectedUser?.nom}</strong> ?
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>
              Annuler
            </Button>
            <Button
              variant={selectedUser?.status === "Actif" ? "destructive" : "default"}
              onClick={handleDeactivate}
            >
              {selectedUser?.status === "Actif" ? "Desactiver" : "Activer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={actionDialog === "create"} onOpenChange={(open) => !open && setActionDialog(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Creer un nouvel utilisateur</DialogTitle>
            <DialogDescription>
              Ajouter un nouvel utilisateur a la plateforme
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="nom">Nom</Label>
              <Input
                id="nom"
                value={newUser.nom}
                onChange={(e) => setNewUser({ ...newUser, nom: e.target.value })}
                placeholder="Ex: RAKOTOARISOA"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="prenom">Prenom</Label>
              <Input
                id="prenom"
                value={newUser.prenom}
                onChange={(e) => setNewUser({ ...newUser, prenom: e.target.value })}
                placeholder="Ex: Jean"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                placeholder="Ex: jean.r@examnation.org"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Super Admin">Super Admin</SelectItem>
                  <SelectItem value="Admin Regional">Admin Regional</SelectItem>
                  <SelectItem value="Operateur de Saisie">Operateur de Saisie</SelectItem>
                  <SelectItem value="Auditeur">Auditeur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="Minimum 6 caracteres"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>
              Annuler
            </Button>
            <Button 
              onClick={handleCreateUser}
              disabled={!newUser.nom || !newUser.prenom || !newUser.email || !newUser.password}
            >
              Creer l'utilisateur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
