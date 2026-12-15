"use client"

import { useState } from "react"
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

const initialUsers = [
  { id: 1, nom: "RAKOTOARISOA", prenom: "Jean", email: "jean.r@education.mg", role: "Super Admin", status: "Actif", lastLogin: "2025-10-14 08:32" },
  { id: 2, nom: "ANDRIANAIVO", prenom: "Marie", email: "marie.a@education.mg", role: "Admin Regional", status: "Actif", lastLogin: "2025-10-14 07:15" },
  { id: 3, nom: "RAZAFINDRABE", prenom: "Hery", email: "hery.r@education.mg", role: "Operateur de Saisie", status: "Actif", lastLogin: "2025-10-13 16:45" },
  { id: 4, nom: "RASOANAIVO", prenom: "Noro", email: "noro.r@education.mg", role: "Auditeur", status: "Inactif", lastLogin: "2025-09-28 10:20" },
  { id: 5, nom: "RAHARISON", prenom: "Rado", email: "rado.r@education.mg", role: "Admin Regional", status: "Actif", lastLogin: "2025-10-14 09:01" },
  { id: 6, nom: "RAJAONARIVELO", prenom: "Sitraka", email: "sitraka.r@education.mg", role: "Operateur de Saisie", status: "Actif", lastLogin: "2025-10-12 14:30" },
]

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
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState("")
  const [selectedUser, setSelectedUser] = useState<typeof initialUsers[0] | null>(null)
  const [actionDialog, setActionDialog] = useState<"edit" | "reset" | "deactivate" | "create" | null>(null)
  const [newRole, setNewRole] = useState("")
  const [newUser, setNewUser] = useState({
    nom: "",
    prenom: "",
    email: "",
    role: "Operateur de Saisie",
    password: "",
  })

  const filtered = users.filter(
    (u) =>
      !search ||
      u.nom.toLowerCase().includes(search.toLowerCase()) ||
      u.prenom.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleEditRole = () => {
    if (selectedUser && newRole) {
      setUsers(users.map(u => u.id === selectedUser.id ? { ...u, role: newRole } : u))
      alert(`Role modifie pour ${selectedUser.prenom} ${selectedUser.nom}: ${newRole}`)
      setActionDialog(null)
      setSelectedUser(null)
      setNewRole("")
    }
  }

  const handleResetPassword = () => {
    if (selectedUser) {
      alert(`Mot de passe reinitialise pour ${selectedUser.prenom} ${selectedUser.nom}. Un email a ete envoye.`)
      setActionDialog(null)
      setSelectedUser(null)
    }
  }

  const handleDeactivate = () => {
    if (selectedUser) {
      const newStatus = selectedUser.status === "Actif" ? "Inactif" : "Actif"
      setUsers(users.map(u => u.id === selectedUser.id ? { ...u, status: newStatus } : u))
      alert(`Compte ${newStatus === "Inactif" ? "desactive" : "active"} pour ${selectedUser.prenom} ${selectedUser.nom}`)
      setActionDialog(null)
      setSelectedUser(null)
    }
  }

  const handleCreateUser = () => {
    if (newUser.nom && newUser.prenom && newUser.email && newUser.password) {
      const id = Math.max(...users.map(u => u.id)) + 1
      const user = {
        id,
        nom: newUser.nom.toUpperCase(),
        prenom: newUser.prenom,
        email: newUser.email,
        role: newUser.role,
        status: "Actif" as const,
        lastLogin: "-",
      }
      setUsers([...users, user])
      alert(`Utilisateur ${newUser.prenom} ${newUser.nom} cree avec succes !`)
      setActionDialog(null)
      setNewUser({ nom: "", prenom: "", email: "", role: "Operateur de Saisie", password: "" })
    }
  }

  const openActionDialog = (user: typeof initialUsers[0], action: "edit" | "reset" | "deactivate") => {
    setSelectedUser(user)
    setNewRole(user.role)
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
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Un email sera envoye a <strong>{selectedUser?.email}</strong> avec un lien pour reinitialiser le mot de passe.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>
              Annuler
            </Button>
            <Button onClick={handleResetPassword}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Envoyer le lien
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
                placeholder="Ex: jean.r@education.mg"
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
