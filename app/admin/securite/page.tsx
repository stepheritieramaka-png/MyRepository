"use client"

import { Shield, AlertTriangle, CheckCircle, Lock, Eye, Clock, Activity } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const auditLogs = [
  { id: 1, action: "Connexion reussie", user: "Jean RAKOTOARISOA", ip: "196.192.xx.xx", date: "2025-10-14 08:32", severity: "info" as const },
  { id: 2, action: "Publication resultats BAC 2025", user: "Jean RAKOTOARISOA", ip: "196.192.xx.xx", date: "2025-10-14 08:15", severity: "success" as const },
  { id: 3, action: "Tentative connexion echouee (3x)", user: "inconnu@test.com", ip: "41.188.xx.xx", date: "2025-10-13 22:45", severity: "warning" as const },
  { id: 4, action: "Export CSV des resultats BEPC", user: "Marie ANDRIANAIVO", ip: "196.192.xx.xx", date: "2025-10-13 16:20", severity: "info" as const },
  { id: 5, action: "Modification role utilisateur", user: "Jean RAKOTOARISOA", ip: "196.192.xx.xx", date: "2025-10-13 14:05", severity: "warning" as const },
  { id: 6, action: "Import notes CEPE - 8 200 lignes", user: "Hery RAZAFINDRABE", ip: "196.192.xx.xx", date: "2025-10-13 10:30", severity: "success" as const },
  { id: 7, action: "Mise a jour politique de securite", user: "Systeme", ip: "-", date: "2025-10-12 02:00", severity: "info" as const },
  { id: 8, action: "Sauvegarde automatique BDD", user: "Systeme", ip: "-", date: "2025-10-12 01:00", severity: "success" as const },
]

function getSeverityIcon(severity: "info" | "success" | "warning") {
  switch (severity) {
    case "success": return <CheckCircle className="h-4 w-4 text-secondary" />
    case "warning": return <AlertTriangle className="h-4 w-4 text-amber-500" />
    default: return <Activity className="h-4 w-4 text-primary" />
  }
}

export default function AdminSecuritePage() {
  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Securite & Audit</h1>
        <p className="mt-1 text-muted-foreground">Surveillance de la securite et journal d{"'"}audit de la plateforme</p>
      </div>

      {/* Security Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">Protege</p>
              <p className="text-xs text-muted-foreground">Statut systeme</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">AES-256</p>
              <p className="text-xs text-muted-foreground">Chiffrement actif</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">1</p>
              <p className="text-xs text-muted-foreground">Alerte (7 derniers jours)</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">24/7</p>
              <p className="text-xs text-muted-foreground">Surveillance active</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Features */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Mesures de Securite Actives</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              {[
                { label: "Chiffrement des donnees (AES-256)", active: true },
                { label: "Authentification a deux facteurs (2FA)", active: true },
                { label: "Protection contre les attaques par force brute", active: true },
                { label: "Journalisation des acces (audit trail)", active: true },
                { label: "Sauvegarde automatique quotidienne", active: true },
                { label: "Pare-feu applicatif (WAF)", active: true },
                { label: "Detection d'intrusion (IDS)", active: true },
                { label: "Conformite RGPD", active: true },
              ].map((feature) => (
                <div key={feature.label} className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{feature.label}</span>
                  <Badge className={feature.active ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}>
                    {feature.active ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Derniere Analyse de Securite</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary/10">
                <Shield className="h-12 w-12 text-secondary" />
              </div>
              <div>
                <p className="text-3xl font-bold text-secondary">98/100</p>
                <p className="text-sm text-muted-foreground">Score de securite</p>
              </div>
              <p className="text-xs text-muted-foreground">Derniere analyse : 14 octobre 2025 a 02h00</p>
              <div className="flex flex-col gap-2 text-left">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-secondary" />
                  <span className="text-foreground">Aucune vulnerabilite critique detectee</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-secondary" />
                  <span className="text-foreground">Certificats SSL valides</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <span className="text-foreground">1 mise a jour de dependance recommandee</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Log */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Journal d{"'"}Audit</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Action</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Utilisateur</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Adresse IP</th>
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-border last:border-b-0 hover:bg-muted/20">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {getSeverityIcon(log.severity)}
                        <span className="font-medium text-foreground">{log.action}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{log.user}</td>
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{log.ip}</td>
                    <td className="px-6 py-3 text-muted-foreground">{log.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
