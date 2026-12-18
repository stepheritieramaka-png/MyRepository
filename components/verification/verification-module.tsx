"use client"

import { useState, useEffect } from "react"
import { ShieldCheck, ShieldAlert, Search, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Result } from "@/lib/mock-data"

export function VerificationModule() {
  const [code, setCode] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleVerify(e?: React.FormEvent) {
    e?.preventDefault()
    setLoading(true)
    setSearched(false)

    try {
      const res = await fetch(`/api/results?code=${encodeURIComponent(code.trim())}`)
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

  // Code de démo : premier résultat seedé (BAC2025000001)
  const [sampleCode, setSampleCode] = useState<string | null>(null)
  useEffect(() => {
    fetch("/api/results?matricule=BAC2025000001&type=BAC&year=2025")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.codeVerification && setSampleCode(d.codeVerification))
      .catch(() => {})
  }, [])

  return (
    <section className="bg-background px-4 py-12 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Tabs defaultValue="code">
          <TabsList className="mb-8 grid w-full grid-cols-2">
            <TabsTrigger value="code" className="gap-2">
              <Search className="h-4 w-4" />
              Code de Verification
            </TabsTrigger>
            <TabsTrigger value="qr" className="gap-2">
              <QrCode className="h-4 w-4" />
              Scanner QR Code
            </TabsTrigger>
          </TabsList>

          <TabsContent value="code">
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="text-lg">Verification par Code</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleVerify} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="v-code">Code de verification unique</Label>
                    <Input
                      id="v-code"
                      placeholder="XXXX-XXXX-XXXX"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      required
                      className="bg-background font-mono text-lg tracking-wider"
                    />
                  </div>

                  <div className="rounded-lg border border-border bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">
                      <strong>Code de demo :</strong> {sampleCode || "Chargement..."}
                    </p>
                  </div>

                  <Button type="submit" disabled={loading || !code.trim()} className="self-start">
                    {loading ? (
                      <>
                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                        Verification en cours...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Verifier
                      </>
                    )}
                  </Button>
                </form>

                {searched && result && (
                  <div className="mt-8 rounded-xl border border-secondary/30 bg-secondary/5 p-6">
                    <div className="flex items-start gap-4">
                      <ShieldCheck className="mt-1 h-10 w-10 flex-shrink-0 text-secondary" />
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-secondary">Document Authentique</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Ce document a ete verifie et est authentique.
                        </p>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-muted-foreground">Candidat</p>
                            <p className="text-sm font-medium text-foreground">{result.prenom} {result.nom}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Matricule</p>
                            <p className="text-sm font-medium text-foreground">{result.matricule}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Examen</p>
                            <p className="text-sm font-medium text-foreground">{result.examType} - Session {result.session}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Decision</p>
                            <p className={`text-sm font-bold ${result.decision === "Admis" ? "text-secondary" : "text-destructive"}`}>
                              {result.decision} - {result.mention}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Moyenne</p>
                            <p className="text-sm font-medium text-foreground">{result.moyenne.toFixed(2)}/20</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Etablissement</p>
                            <p className="text-sm font-medium text-foreground">{result.etablissement}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {searched && !result && (
                  <div className="mt-8 rounded-xl border border-destructive/30 bg-destructive/5 p-6">
                    <div className="flex items-start gap-4">
                      <ShieldAlert className="mt-1 h-10 w-10 flex-shrink-0 text-destructive" />
                      <div>
                        <h3 className="text-xl font-bold text-destructive">Document Non Verifie</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Ce code de verification ne correspond a aucun document dans notre systeme. Le document pourrait etre falsifie.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="qr">
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="text-lg">Scanner un QR Code</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6 p-10 text-center">
                <div className="relative">
                  <div className="flex h-64 w-64 items-center justify-center rounded-2xl border-2 border-primary bg-muted overflow-hidden">
                    <div className="absolute inset-4 border-2 border-primary/30 rounded-lg" />
                    <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                    <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                    <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5" />
                    <QrCode className="h-16 w-16 text-muted-foreground/40 z-10" />
                  </div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full">
                    Zone de scan
                  </div>
                </div>
                <div className="max-w-sm">
                  <p className="font-medium text-foreground">Pointez vers le QR Code</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Positionnez le QR Code du document officiel dans la zone de scan. 
                    La verification sera automatique.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button 
                    variant="default" 
                    className="bg-primary hover:bg-primary/90"
                    onClick={() => {
                      if (!sampleCode) return
                      setCode(sampleCode)
                      handleVerify()
                    }}
                  >
                    <QrCode className="mr-2 h-4 w-4" />
                    Simuler un Scan
                  </Button>
                  <Button variant="outline">
                    Charger une Image
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Vous pouvez egalement charger une image contenant le QR Code depuis votre appareil.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}
