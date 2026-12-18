import Link from "next/link"
import { GraduationCap } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="ExamNation Logo"
                className="h-8 w-auto"
              />
              <span className="text-lg font-bold">ExamNation</span>
            </div>
            <p className="text-sm leading-relaxed opacity-70">
              Plateforme nationale intelligente et securisee pour la gestion et la publication des resultats d{"'"}examens nationaux.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">Navigation</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/consultation" className="text-sm opacity-70 transition-opacity hover:opacity-100">Consulter les Resultats</Link>
              <Link href="/statistiques" className="text-sm opacity-70 transition-opacity hover:opacity-100">Statistiques</Link>
              <Link href="/diplome" className="text-sm opacity-70 transition-opacity hover:opacity-100">Demande de Diplome</Link>
              <Link href="/verification" className="text-sm opacity-70 transition-opacity hover:opacity-100">Verification</Link>
            </nav>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">Services</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/consultation" className="text-sm opacity-70 transition-opacity hover:opacity-100">CEPE</Link>
              <Link href="/consultation" className="text-sm opacity-70 transition-opacity hover:opacity-100">BEPC</Link>
              <Link href="/consultation" className="text-sm opacity-70 transition-opacity hover:opacity-100">BAC</Link>
              <Link href="/consultation" className="text-sm opacity-70 transition-opacity hover:opacity-100">Concours Nationaux</Link>
            </nav>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">Contact</h4>
            <div className="flex flex-col gap-2 text-sm opacity-70">
              <p>Direction des Examens Nationaux</p>
              <p>Siège national</p>
              <p>contact@examnation.org</p>
              <p>+XX XX XXX XX XX</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-background/20 pt-6 text-center text-xs opacity-50">
          <p>2025 ExamNation - Ministere de l{"'"}Education Nationale. Tous droits reserves.</p>
        </div>
      </div>
    </footer>
  )
}
