"use client"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { SecondTourModule } from "@/components/second-tour/second-tour-module"

export default function SecondTourPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <div className="bg-primary py-12 text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Second Tour - BAC & CAP
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-primary-foreground/80">
              Selection des matieres a repasser pour les candidats eligibles au second tour
            </p>
          </div>
        </div>
        <div className="container mx-auto px-4 py-10">
          <SecondTourModule />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
