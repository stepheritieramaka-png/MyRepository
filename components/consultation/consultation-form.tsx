"use client"

import { useState } from "react"
import { Search, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { ResultCard } from "@/components/consultation/result-card"
import type { Result } from "@/lib/mock-data"

export function ConsultationForm() {
  const [matricule, setMatricule] = useState("")
  const [examType, setExamType] = useState<string>("all")
  const [session, setSession] = useState<string>("2025")
  const [result, setResult] = useState<Result | null>(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setSearched(false)

    try {
      const params = new URLSearchParams({ matricule: matricule.trim() })
      if (examType !== "all") params.set("type", examType)
      params.set("year", session)

      const res = await fetch(`/api/results?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setResult(data as Result)
      } else {
        setResult(null)
      }
    } catch {
      setResult(null)
    }

    setSearched(true)
    setLoading(false)
  }

  return (
    <section className="bg-background px-4 py-12 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-6 lg:p-8">
            <form onSubmit={handleSearch} className="flex flex-col gap-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex flex-col gap-2 md:col-span-1">
                  <Label htmlFor="matricule" className="text-sm font-medium text-foreground">
                    Numero de Matricule
                  </Label>
                  <Input
                    id="matricule"
                    placeholder="Ex: BAC2025000001"
                    value={matricule}
                    onChange={(e) => setMatricule(e.target.value)}
                    required
                    className="bg-background"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="exam-type" className="text-sm font-medium text-foreground">
                    Type d{"'"}examen
                  </Label>
                  <Select value={examType} onValueChange={setExamType}>
                    <SelectTrigger id="exam-type" className="bg-background">
                      <SelectValue placeholder="Tous les examens" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les examens</SelectItem>
                      <SelectItem value="CEPE">CEPE</SelectItem>
                      <SelectItem value="BEPC">BEPC</SelectItem>
                      <SelectItem value="BAC">BAC</SelectItem>
                      <SelectItem value="CAP">CAP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="session" className="text-sm font-medium text-foreground">
                    Session
                  </Label>
                  <Select value={session} onValueChange={setSession}>
                    <SelectTrigger id="session" className="bg-background">
                      <SelectValue placeholder="Annee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2025">2025</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" size="lg" disabled={loading || !matricule.trim()} className="self-start">
                {loading ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    Recherche en cours...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Rechercher
                  </>
                )}
              </Button>
            </form>

            <div className="mt-4 rounded-lg border border-border bg-muted/50 p-4">
              <p className="text-xs text-muted-foreground">
                <strong>Matricules de demonstration :</strong> BAC2025000001, BPC2025000001, CEP2025000001 (session 2025)
              </p>
            </div>
          </CardContent>
        </Card>

        {searched && !result && (
          <div className="mt-8 flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-6">
            <AlertCircle className="h-6 w-6 flex-shrink-0 text-destructive" />
            <div>
              <p className="font-semibold text-foreground">Aucun resultat trouve</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Verifiez votre numero de matricule, le type d{"'"}examen et la session selectionnee.
              </p>
            </div>
          </div>
        )}

        {result && <ResultCard result={result} />}
      </div>
    </section>
  )
}
