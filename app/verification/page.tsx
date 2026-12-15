import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { VerificationModule } from "@/components/features/verification/verification-module"

export const metadata = {
  title: "Verification d'Authenticite - ExamNation",
  description: "Verifiez l'authenticite d'un document d'examen grace au code de verification unique ou au QR Code.",
}

export default function VerificationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-primary px-4 py-12 text-primary-foreground lg:px-8">
          <div className="mx-auto max-w-7xl text-center">
            <h1 className="text-balance text-3xl font-bold lg:text-4xl">Verification d{"'"}Authenticite</h1>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-lg opacity-80">
              Verifiez la validite d{"'"}un document en saisissant son code de verification unique.
            </p>
          </div>
        </section>
        <VerificationModule />
      </main>
      <SiteFooter />
    </div>
  )
}
