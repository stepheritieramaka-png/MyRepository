'use client'

import { ConsultationForm } from "@/components/features/consultation/consultation-form"
import { ResultCard } from "@/components/features/consultation/result-card"
import { useState } from "react"
import { mockResults } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Award, Users } from "lucide-react"

export default function CAPPage() {
  const [selectedResult, setSelectedResult] = useState<typeof mockResults[0] | null>(null)

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 space-y-3">
          <div className="flex items-center gap-3">
            <Badge className="bg-primary text-primary-foreground px-3 py-1">
              Certificat d&apos;Aptitude Professionnelle
            </Badge>
          </div>
          <h1 className="text-4xl font-bold text-foreground">Resultats CAP</h1>
          <p className="text-muted-foreground text-lg">
            Consultez vos resultats d&apos;examen CAP en toute securite. Session 2025
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Candidats</p>
                  <p className="text-2xl font-bold text-foreground mt-1">1,250</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-secondary/10">
                  <Award className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Taux de Reussite</p>
                  <p className="text-2xl font-bold text-foreground mt-1">78.5%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-accent/10">
                  <BookOpen className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Specialites</p>
                  <p className="text-2xl font-bold text-foreground mt-1">15</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Consultation Form */}
        <div className="mb-8">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border">
              <CardTitle>Consulter vos Resultats CAP</CardTitle>
              <CardDescription>Entrez votre matricule pour afficher vos resultats</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <ConsultationForm 
                examType="CAP"
                onResultFound={setSelectedResult}
              />
            </CardContent>
          </Card>
        </div>

        {/* Results Display */}
        {selectedResult && (
          <div>
            <ResultCard result={selectedResult} />
          </div>
        )}
      </div>
    </main>
  )
}
