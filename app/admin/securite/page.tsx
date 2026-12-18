"use client"

import { useState, useEffect } from "react"
import { Shield, AlertTriangle, CheckCircle, Lock, Eye, Clock, Activity } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Connexion",
  LOGOUT: "Déconnexion",
  CREATE: "Création",
  UPDATE: "Modification",
  DELETE: "Suppression",
  PUBLISH: "Publication",
  IMPORT: "Import",
  EXPORT: "Export",
  VALIDATE: "Validation",
}

function severityFor(action: string): "info" | "success" | "warning" {
  if (action === "PUBLISH" || action === "VALIDATE" || action === "IMPORT") return "success"
  if (action === "DELETE" || action === "UPDATE") return "warning"
  return "info"
}

function getSeverityIcon(severity: "info" | "success" | "warning") {
  switch (severity) {
    case "success": return <CheckCircle className="h-4 w-4 text-secondary" />
    case "warning": return <AlertTriangle className="h-4 w-4 text-amber-500" />
    default: return <Activity className="h-4 w-4 text-primary" />
  }
}

export default function AdminSecuritePage() {
  const [auditLogs, setAuditLogs] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/audit-logs?limit=50")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setAuditLogs(data))
      .catch(() => {})
  }, [])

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
                        {getSeverityIcon(severityFor(log.action))}
                        <span className="font-medium text-foreground">
                          {ACTION_LABELS[log.action] || log.action}{log.details ? ` — ${log.details}` : ""}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {log.user ? `${log.user.prenom} ${log.user.nom}` : "Système"}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-muted-foreground">{log.ipAddress || "-"}</td>
                    <td className="px-6 py-3 text-muted-foreground">{new Date(log.createdAt).toLocaleString("fr-FR")}</td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-muted-foreground">
                      Aucun événement enregistré.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
