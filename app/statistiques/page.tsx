import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { StatsDashboard } from "@/components/stats/stats-dashboard"

export const metadata = {
  title: "Statistiques - ExamNation",
  description: "Tableaux de bord et statistiques des examens nationaux: taux de reussite, comparaisons regionales, evolution annuelle.",
}

export default function StatistiquesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-primary px-4 py-12 text-primary-foreground lg:px-8">
          <div className="mx-auto max-w-7xl text-center">
            <h1 className="text-balance text-3xl font-bold lg:text-4xl">Statistiques & Analyses</h1>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-lg opacity-80">
              Donnees detaillees sur les taux de reussite, analyses regionales et evolution des resultats.
            </p>
          </div>
        </section>
        <StatsDashboard />
      </main>
      <SiteFooter />
    </div>
  )
}
