"use client"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { OrientationModule } from "@/components/orientation/orientation-module"

export default function OrientationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-12 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Orientation Intelligente
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Decouvrez les filieres et etablissements adaptes a votre profil
                grace a notre systeme de recommandation intelligent base sur vos resultats.
              </p>
            </div>
            <OrientationModule />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
