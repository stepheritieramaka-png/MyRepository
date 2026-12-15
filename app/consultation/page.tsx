import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ConsultationForm } from "@/components/features/consultation/consultation-form"

export const metadata = {
  title: "Consulter les Resultats - ExamNation",
  description: "Consultez vos resultats d'examens nationaux CEPE, BEPC et BAC par numero de matricule.",
}

export default function ConsultationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-primary px-4 py-12 text-primary-foreground lg:px-8">
          <div className="mx-auto max-w-7xl text-center">
            <h1 className="text-balance text-3xl font-bold lg:text-4xl">Consulter les Resultats</h1>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-lg opacity-80">
              Entrez votre numero de matricule pour acceder a vos resultats detailles.
            </p>
          </div>
        </section>
        <ConsultationForm />
      </main>
      <SiteFooter />
    </div>
  )
}
