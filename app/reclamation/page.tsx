"use client"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ReclamationModule } from "@/components/reclamation/reclamation-module"

export default function ReclamationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-12 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Reclamation en Ligne
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Soumettez une reclamation concernant vos resultats ou votre diplome.
                Notre equipe traitera votre demande dans les plus brefs delais.
              </p>
            </div>
            <ReclamationModule />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
