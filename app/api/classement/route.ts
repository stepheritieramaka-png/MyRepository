import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const MENTION_LABELS: Record<string, string> = {
  TRES_BIEN: 'Très Bien',
  BIEN: 'Bien',
  ASSEZ_BIEN: 'Assez Bien',
  PASSABLE: 'Passable',
}

/**
 * GET /api/classement?type=BAC&year=2025&limit=10
 * Public — palmarès des meilleurs résultats d'un examen publié.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const year = searchParams.get('year')
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50)

    if (!type || !year) {
      return NextResponse.json({ error: 'type et year requis' }, { status: 400 })
    }

    const exam = await prisma.exam.findFirst({
      where: { type: type as any, year: parseInt(year), session: 'NORMALE', published: true },
    })
    if (!exam) {
      return NextResponse.json({ error: 'Examen non trouvé ou non publié' }, { status: 404 })
    }

    const results = await prisma.result.findMany({
      where: { examId: exam.id, decision: 'ADMIS' },
      include: {
        candidat: { select: { nom: true, prenom: true, sexe: true, centreExamen: true, region: true } },
      },
      orderBy: [{ rang: 'asc' }, { moyenne: 'desc' }],
      take: limit,
    })

    return NextResponse.json(
      results.map((r, i) => ({
        rang: r.rang ?? i + 1,
        nom: r.candidat.nom,
        prenom: r.candidat.prenom,
        sexe: r.candidat.sexe,
        moyenne: r.moyenne,
        mention: MENTION_LABELS[r.mention || ''] || '-',
        etablissement: r.candidat.centreExamen || 'Non renseigné',
        region: r.candidat.region || 'Non renseigné',
      }))
    )
  } catch (error) {
    console.error('Erreur classement:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
