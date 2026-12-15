import { BookOpen, BarChart3, FileText, ShieldCheck, GraduationCap, Globe } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const features = [
  {
    icon: BookOpen,
    title: "Gestion des Resultats",
    description: "Importation automatisee des notes, calcul des moyennes et attribution des mentions en temps reel.",
  },
  {
    icon: BarChart3,
    title: "Statistiques Avancees",
    description: "Tableaux de bord interactifs avec taux de reussite par region, sexe, etablissement et evolution annuelle.",
  },
  {
    icon: FileText,
    title: "Demande de Diplome",
    description: "Formulaire de demande en ligne avec suivi en temps reel du statut de traitement.",
  },
  {
    icon: ShieldCheck,
    title: "Verification d'Authenticite",
    description: "QR Code et code de verification unique sur chaque document pour garantir son authenticite.",
  },
  {
    icon: GraduationCap,
    title: "Orientation Intelligente",
    description: "Suggestions de filieres adaptees et recommandations d'etablissements basees sur vos resultats.",
  },
  {
    icon: Globe,
    title: "Accessibilite Nationale",
    description: "Plateforme responsive accessible depuis tout appareil, conforme aux normes WCAG 2.1.",
  },
]

export function FeaturesSection() {
  return (
    <section className="bg-background px-4 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold text-foreground lg:text-4xl">
            Une plateforme complete au service de l{"'"}education
          </h2>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
            Tous les outils necessaires pour gerer, publier et consulter les resultats d{"'"}examens nationaux.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="group border-border bg-card transition-all hover:border-primary/30 hover:shadow-md">
              <CardContent className="flex flex-col gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
