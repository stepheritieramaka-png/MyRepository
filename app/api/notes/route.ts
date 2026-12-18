import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

/**
 * GET /api/notes?examId=xxx
 * Retourne les candidats et leurs notes pour la saisie.
 * Réservé au personnel (SUPER_ADMIN, ADMIN_REGIONAL, OPERATEUR_SAISIE, AUDITEUR).
 */
export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR'])
    if (error) return error

    const examId = new URL(request.url).searchParams.get('examId')
    if (!examId) {
      return NextResponse.json({ error: 'examId requis' }, { status: 400 })
    }

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { matieres: { orderBy: { ordre: 'asc' } } },
    })
    if (!exam) {
      return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
    }

    const results = await prisma.result.findMany({
      where: { examId },
      include: {
        candidat: { select: { matricule: true, nom: true, prenom: true, centreExamen: true, region: true } },
        notes: true,
      },
      orderBy: { candidat: { nom: 'asc' } },
      take: 5000,
    })

    // Candidats sans résultat (notes pas encore saisies) : on ne peut pas les lister
    // sans connaître l'examen ; on retourne uniquement ceux ayant un résultat.
    return NextResponse.json({
      exam: {
        id: exam.id,
        type: exam.type,
        session: exam.session,
        year: exam.year,
        nom: exam.nom,
        moyenneAdmission: exam.moyenneAdmission,
        published: exam.published,
      },
      matieres: exam.matieres,
      results: results.map((r) => ({
        id: r.id,
        matricule: r.candidat.matricule,
        nom: r.candidat.nom,
        prenom: r.candidat.prenom,
        centreExamen: r.candidat.centreExamen,
        region: r.candidat.region,
        moyenne: r.moyenne,
        decision: r.decision,
        mention: r.mention,
        notes: Object.fromEntries(r.notes.map((n) => [n.matiereId, n.valeur])),
      })),
    })
  } catch (error) {
    console.error('Erreur de récupération des notes:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
