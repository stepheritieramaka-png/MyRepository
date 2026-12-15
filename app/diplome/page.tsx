import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { DiplomaModule } from "@/components/diploma/diploma-module"

export const metadata = {
  title: "Demande de Diplome - ExamNation",
  description: "Faites votre demande de diplome en ligne et suivez l'avancement de votre dossier.",
}

export default function DiplomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-primary px-4 py-12 text-primary-foreground lg:px-8">
          <div className="mx-auto max-w-7xl text-center">
            <h1 className="text-balance text-3xl font-bold lg:text-4xl">Demande de Diplome</h1>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-lg opacity-80">
              Soumettez votre demande en ligne et suivez le statut de votre dossier en temps reel.
            </p>
          </div>
        </section>
        <DiplomaModule />
      </main>
      <SiteFooter />
    </div>
  )
}
