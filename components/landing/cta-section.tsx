import Link from "next/link"
import { Search, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"

export function CTASection() {
  return (
    <section className="bg-background px-4 py-20 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm lg:p-16">
          <h2 className="text-balance text-3xl font-bold text-foreground lg:text-4xl">
            Consultez vos resultats maintenant
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
            Entrez votre numero de matricule pour acceder instantanement a vos notes detaillees, votre moyenne et votre mention.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/consultation">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Search className="mr-2 h-5 w-5" />
                Consulter mes Resultats
              </Button>
            </Link>
            <Link href="/diplome">
              <Button size="lg" variant="outline">
                <FileText className="mr-2 h-5 w-5" />
                Demander un Diplome
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
