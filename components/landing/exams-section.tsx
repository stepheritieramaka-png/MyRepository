import Link from "next/link"
import { ArrowRight, Users, CheckCircle, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const exams = [
  {
    name: "CEPE",
    fullName: "Certificat d'Etudes Primaires Elementaires",
    candidats: "312 450",
    tauxReussite: "68.5%",
    status: "Publie",
    color: "bg-secondary text-secondary-foreground",
  },
  {
    name: "BEPC",
    fullName: "Brevet d'Etudes du Premier Cycle",
    candidats: "245 800",
    tauxReussite: "52.3%",
    status: "Publie",
    color: "bg-primary text-primary-foreground",
  },
  {
    name: "BAC",
    fullName: "Baccalaureat",
    candidats: "189 200",
    tauxReussite: "41.7%",
    status: "Publie",
    color: "bg-accent text-accent-foreground",
  },
]

export function ExamsSection() {
  return (
    <section className="bg-muted px-4 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold text-foreground lg:text-4xl">
            Examens - Session 2025
          </h2>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
            Retrouvez les resultats de tous les examens nationaux de la session en cours.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {exams.map((exam) => (
            <Card key={exam.name} className="overflow-hidden border-border bg-card">
              <div className={`${exam.color} px-6 py-4`}>
                <h3 className="text-2xl font-bold">{exam.name}</h3>
                <p className="mt-1 text-sm opacity-80">{exam.fullName}</p>
              </div>
              <CardContent className="flex flex-col gap-4 p-6">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Candidats inscrits</p>
                    <p className="text-lg font-semibold text-foreground">{exam.candidats}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-secondary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Taux de reussite</p>
                    <p className="text-lg font-semibold text-foreground">{exam.tauxReussite}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Statut</p>
                    <p className="text-sm font-medium text-secondary">{exam.status}</p>
                  </div>
                </div>
                <Link href="/consultation" className="mt-2">
                  <Button variant="outline" className="w-full">
                    Consulter les resultats
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
