"use client"

import { CheckCircle, XCircle, Download, QrCode, User, School, MapPin, Calendar, Award, Hash, PartyPopper, TrendingUp, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { Result } from "@/lib/mock-data"

function getMentionColor(mention: string) {
  switch (mention) {
    case "Excellent": return "bg-primary text-primary-foreground"
    case "Très Bien": return "bg-secondary text-secondary-foreground"
    case "Bien": return "bg-secondary/80 text-secondary-foreground"
    case "Assez Bien": return "bg-accent text-accent-foreground"
    case "Passable": return "bg-muted text-foreground"
    default: return "bg-destructive/10 text-destructive"
  }
}

function getCongratsMessage(decision: string, mention: string, moyenne: number) {
  if (decision === "Admis") {
    if (mention === "Excellent" || mention === "Très Bien") {
      return {
        title: "Felicitations exceptionnelles !",
        message: `Vous avez brillamment reussi avec une moyenne de ${moyenne.toFixed(2)}/20. Votre travail acharne a porte ses fruits. Vous etes un exemple pour les autres candidats !`,
        icon: PartyPopper,
        color: "border-secondary bg-secondary/10"
      }
    } else if (mention === "Bien" || mention === "Assez Bien") {
      return {
        title: "Bravo pour votre reussite !",
        message: `Vous avez reussi votre examen avec ${moyenne.toFixed(2)}/20. Continuez vos efforts, vous etes sur la bonne voie pour atteindre l'excellence !`,
        icon: CheckCircle,
        color: "border-success bg-success/10"
      }
    } else {
      return {
        title: "Felicitations !",
        message: `Vous avez reussi votre examen. Chaque victoire compte. Continuez a progresser et a vous ameliorer !`,
        icon: CheckCircle,
        color: "border-success bg-success/10"
      }
    }
  } else if (decision === "Second Tour") {
    return {
      title: "Du courage, vous y etes presque !",
      message: `Avec une moyenne de ${moyenne.toFixed(2)}/20, vous etes eligible au second tour. Preparez-vous bien pour reussir. Ne baissez pas les bras, vous pouvez y arriver !`,
      icon: TrendingUp,
      color: "border-warning bg-warning/10"
    }
  } else {
    return {
      title: "Ne vous decouragez pas !",
      message: `L'echec d'aujourd'hui est le succes de demain. Analysez vos points faibles, travaillez dur, et revenez plus fort a la prochaine session. Nous croyons en vous !`,
      icon: AlertCircle,
      color: "border-muted bg-muted/50"
    }
  }
}

export function ResultCard({ result }: { result: Result }) {
  const isAdmis = result.decision === "Admis"
  const isSecondTour = result.decision === "Second Tour"
  const congratsInfo = getCongratsMessage(result.decision, result.mention, result.moyenne)
  const CongratsIcon = congratsInfo.icon

  return (
    <div className="mt-8 flex flex-col gap-6">
      {/* Message de souhait personnalise */}
      <Alert className={`border-2 ${congratsInfo.color}`}>
        <CongratsIcon className={`h-5 w-5 ${isAdmis ? "text-secondary" : isSecondTour ? "text-warning" : "text-muted-foreground"}`} />
        <AlertTitle className={`text-lg font-bold ${isAdmis ? "text-secondary" : isSecondTour ? "text-warning" : "text-foreground"}`}>
          {congratsInfo.title}
        </AlertTitle>
        <AlertDescription className="mt-2 text-foreground/80">
          {congratsInfo.message}
        </AlertDescription>
      </Alert>

      {/* Decision Banner */}
      <div className={`flex items-center gap-4 rounded-xl p-6 ${isAdmis ? "bg-secondary/10 border border-secondary/30" : isSecondTour ? "bg-warning/10 border border-warning/30" : "bg-destructive/10 border border-destructive/30"}`}>
        {isAdmis ? (
          <CheckCircle className="h-10 w-10 flex-shrink-0 text-secondary" />
        ) : (
          <XCircle className="h-10 w-10 flex-shrink-0 text-destructive" />
        )}
        <div>
          <p className={`text-2xl font-bold ${isAdmis ? "text-secondary" : "text-destructive"}`}>
            {result.decision}
          </p>
          <p className="text-sm text-muted-foreground">
            {result.examType} - Session {result.session} | Moyenne : {result.moyenne.toFixed(2)}/20
          </p>
        </div>
        <Badge className={`ml-auto ${getMentionColor(result.mention)}`}>
          {result.mention}
        </Badge>
      </div>

      {/* Student Info */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border bg-muted/50 px-6 py-4">
          <h3 className="text-lg font-semibold text-foreground">Informations du Candidat</h3>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem icon={User} label="Nom complet" value={`${result.prenom} ${result.nom}`} />
            <InfoItem icon={Hash} label="Matricule" value={result.matricule} />
            <InfoItem icon={Calendar} label="Date de naissance" value={result.dateNaissance} />
            <InfoItem icon={MapPin} label="Lieu de naissance" value={result.lieuNaissance} />
            <InfoItem icon={School} label="Etablissement" value={result.etablissement} />
            <InfoItem icon={MapPin} label="Region" value={result.region} />
            <InfoItem icon={Award} label="Rang" value={`${result.rang}/${result.totalCandidats}`} />
          </div>
        </CardContent>
      </Card>

      {/* Grades Table */}
      <Card className="border-border bg-card">
        <CardHeader className="border-b border-border bg-muted/50 px-6 py-4">
          <h3 className="text-lg font-semibold text-foreground">Notes Detaillees</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th scope="col" className="px-6 py-3 text-left font-semibold text-foreground">Matiere</th>
                  <th scope="col" className="px-6 py-3 text-center font-semibold text-foreground">Coefficient</th>
                  <th scope="col" className="px-6 py-3 text-center font-semibold text-foreground">Note</th>
                  <th scope="col" className="px-6 py-3 text-center font-semibold text-foreground">Note Pond.</th>
                </tr>
              </thead>
              <tbody>
                {result.subjects.map((subject, idx) => (
                  <tr key={subject.name} className={idx % 2 === 0 ? "bg-card" : "bg-muted/20"}>
                    <td className="px-6 py-3 font-medium text-foreground">{subject.name}</td>
                    <td className="px-6 py-3 text-center text-muted-foreground">{subject.coefficient}</td>
                    <td className="px-6 py-3 text-center">
                      <span className={`font-semibold ${subject.note >= 10 ? "text-secondary" : "text-destructive"}`}>
                        {subject.note.toFixed(2)}/{subject.noteMax}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center text-muted-foreground">
                      {(subject.note * subject.coefficient).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border bg-muted/50">
                  <td className="px-6 py-3 font-bold text-foreground">Moyenne Generale</td>
                  <td className="px-6 py-3 text-center font-semibold text-muted-foreground">
                    {result.subjects.reduce((s, sub) => s + sub.coefficient, 0)}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <span className={`text-lg font-bold ${result.moyenne >= 10 ? "text-secondary" : "text-destructive"}`}>
                      {result.moyenne.toFixed(2)}/20
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center font-semibold text-muted-foreground">
                    {result.subjects.reduce((s, sub) => s + sub.note * sub.coefficient, 0).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card className="border-border bg-card">
        <CardContent className="flex flex-wrap items-center gap-4 p-6">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Download className="mr-2 h-4 w-4" />
            Telecharger le PDF
          </Button>
          <Button variant="outline">
            <QrCode className="mr-2 h-4 w-4" />
            Afficher le QR Code
          </Button>
          <Separator orientation="vertical" className="mx-2 hidden h-8 md:block" />
          <div className="flex flex-col">
            <p className="text-xs text-muted-foreground">Code de verification</p>
            <p className="font-mono text-sm font-semibold text-foreground">{result.codeVerification}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function InfoItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}
