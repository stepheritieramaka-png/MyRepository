"use client"

import { useState, useEffect } from "react"
import { FileText, AlertTriangle, Award, Search, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const MENTION_LABELS: Record<string, string> = {
  TRES_BIEN: "Très Bien",
  BIEN: "Bien",
  ASSEZ_BIEN: "Assez Bien",
  PASSABLE: "Passable",
  INSUFFISANT: "Insuffisant",
}

const DEMANDE_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  EN_TRAITEMENT: "En traitement",
  PRET: "Prêt",
  LIVRE: "Livré",
  ANNULEE: "Annulée",
}

const RECLAMATION_LABELS: Record<string, string> = {
  EN_ATTENTE: "En attente",
  EN_COURS: "En cours",
  RESOLUE: "Résolue",
  REJETEE: "Rejetée",
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR") : "-")

export default function CandidatDashboardPage() {
  const [candidat, setCandidat] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [searchMatricule, setSearchMatricule] = useState("")
  const [searchResult, setSearchResult] = useState<any>(null)
  const [searchError, setSearchError] = useState("")
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    fetch("/api/candidat")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data?.candidat && setCandidat(data.candidat))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const results = candidat?.resultats || []
  const diplomes = candidat?.demandeDiplomes || []
  const reclamations = candidat?.reclamations || []

  const derniereMoyenne = results.length > 0 ? results[0].moyenne : null

  const handleSearchByMatricule = async () => {
    if (!searchMatricule.trim()) {
      setSearchError("Veuillez entrer un matricule")
      setSearchResult(null)
      return
    }
    setSearching(true)
    setSearchError("")
    setSearchResult(null)
    try {
      const res = await fetch(`/api/results?matricule=${encodeURIComponent(searchMatricule.trim())}`)
      const data = await res.json()
      if (!res.ok) {
        setSearchError(data.error || "Aucun résultat trouvé pour ce matricule")
      } else {
        setSearchResult(data)
      }
    } catch {
      setSearchError("Erreur réseau")
    } finally {
      setSearching(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tableau de Bord</h1>
          <p className="text-muted-foreground">
            Bienvenue, {candidat?.prenom} {candidat?.nom}
          </p>
        </div>
        <Badge variant="outline" className="font-mono">{candidat?.matricule}</Badge>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="flex items-start gap-4 p-6">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Résultats</p>
              <p className="text-2xl font-bold text-foreground">{results.length}</p>
              <p className="text-xs text-muted-foreground">Examens passés</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-start gap-4 p-6">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
              <Award className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Diplômes</p>
              <p className="text-2xl font-bold text-foreground">{diplomes.length}</p>
              <p className="text-xs text-muted-foreground">Demandes en cours</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-start gap-4 p-6">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Réclamations</p>
              <p className="text-2xl font-bold text-foreground">{reclamations.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="flex items-start gap-4 p-6">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Dernière moyenne</p>
              <p className="text-2xl font-bold text-foreground">
                {derniereMoyenne !== null ? derniereMoyenne.toFixed(2) : "-"}
              </p>
              <p className="text-xs text-muted-foreground">{results[0]?.exam?.type || ""}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Consulter Résultats par Matricule */}
      <Card className="mb-6 border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Consulter Résultats par Matricule</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex gap-3 mb-4">
            <Input
              placeholder="Entrez le matricule"
              value={searchMatricule}
              onChange={(e) => setSearchMatricule(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchByMatricule()}
              className="flex-1 bg-background"
            />
            <button
              onClick={handleSearchByMatricule}
              disabled={searching}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {searching ? "Recherche..." : "Rechercher"}
            </button>
          </div>

          {searchError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
              {searchError}
            </div>
          )}

          {searchResult && (
            <div className="p-4 bg-secondary/10 border border-secondary/20 rounded-md space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">Matricule:</span>
                  <span className="ml-2 font-mono">{searchResult.matricule}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Nom:</span>
                  <span className="ml-2">{searchResult.nom}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Prénom:</span>
                  <span className="ml-2">{searchResult.prenom}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Examen:</span>
                  <span className="ml-2">{searchResult.examType} {searchResult.session}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Moyenne:</span>
                  <span className="ml-2 font-bold">{searchResult.moyenne?.toFixed(2)}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Mention:</span>
                  <span className="ml-2">{searchResult.mention}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Décision:</span>
                  <span className="ml-2">
                    <Badge className={searchResult.decision === "Admis" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                      {searchResult.decision}
                    </Badge>
                  </span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Rang:</span>
                  <span className="ml-2">{searchResult.rang ?? "-"}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Code de vérification:</span>
                  <span className="ml-2 font-mono text-xs">{searchResult.codeVerification}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card className="mb-6 border-border bg-card">
        <CardHeader className="border-b border-border px-6 py-4">
          <CardTitle className="text-base">Mes Résultats</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Examen</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Moyenne</TableHead>
                <TableHead>Mention</TableHead>
                <TableHead>Décision</TableHead>
                <TableHead>Rang</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.exam?.type} {r.exam?.year}</TableCell>
                  <TableCell>{r.exam?.session === "RATTRAPAGE" ? "Rattrapage" : "Normale"}</TableCell>
                  <TableCell>{r.moyenne?.toFixed(2)}</TableCell>
                  <TableCell>{MENTION_LABELS[r.mention] || "-"}</TableCell>
                  <TableCell>
                    <Badge className={r.decision === "ADMIS" ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}>
                      {r.decision === "ADMIS" ? "Admis" : r.decision === "AJOURNE" ? "Ajourné" : "Non admis"}
                    </Badge>
                  </TableCell>
                  <TableCell>{r.rang ?? "-"}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{r.exam?.published ? "Publié" : "Non publié"}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {results.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                    Aucun résultat enregistré pour le moment.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Diplomas & Reclamations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Demandes de Diplôme</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Examen</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Code suivi</TableHead>
                  <TableHead>Date Demande</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {diplomes.map((d: any) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.exam?.type} {d.exam?.year}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{DEMANDE_LABELS[d.status] || d.status}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{d.codeSuivi}</TableCell>
                    <TableCell>{fmtDate(d.dateDemande)}</TableCell>
                  </TableRow>
                ))}
                {diplomes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                      Aucune demande de diplôme.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border px-6 py-4">
            <CardTitle className="text-base">Réclamations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reclamations.map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.type}</TableCell>
                    <TableCell className="max-w-[180px] truncate">{r.motif}</TableCell>
                    <TableCell>
                      <Badge className="bg-secondary text-secondary-foreground">
                        {RECLAMATION_LABELS[r.statut] || r.statut}
                      </Badge>
                    </TableCell>
                    <TableCell>{fmtDate(r.date)}</TableCell>
                  </TableRow>
                ))}
                {reclamations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                      Aucune réclamation.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
