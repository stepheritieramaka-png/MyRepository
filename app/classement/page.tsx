"use client"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ClassementModule } from "@/components/classement/classement-module"

export default function ClassementPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-12 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Classement des Etablissements
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Consultez le classement des etablissements scolaires selon leurs taux de reussite
                aux differents examens nationaux.
              </p>
            </div>
            <ClassementModule />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
