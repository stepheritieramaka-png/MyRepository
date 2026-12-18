import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const MENTION_TB = 'TRES_BIEN'
const MENTION_B = 'BIEN'
const MENTION_AB = 'ASSEZ_BIEN'

/**
 * GET /api/classement/etablissements?type=BAC&year=2025
 * Public — classement des établissements par taux de réussite.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const year = searchParams.get('year')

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
      where: { examId: exam.id },
      include: {
        candidat: { select: { centreExamen: true, region: true } },
      },
    })

    const byCentre = new Map<string, { candidats: number; admis: number; tb: number; b: number; ab: number; region: string }>()
    for (const r of results) {
      const centre = r.candidat.centreExamen || 'Non renseigné'
      const entry = byCentre.get(centre) || { candidats: 0, admis: 0, tb: 0, b: 0, ab: 0, region: r.candidat.region || '' }
      entry.candidats++
      if (r.decision === 'ADMIS') entry.admis++
      if (r.mention === MENTION_TB) entry.tb++
      if (r.mention === MENTION_B) entry.b++
      if (r.mention === MENTION_AB) entry.ab++
      byCentre.set(centre, entry)
    }

    const etablissements = [...byCentre.entries()]
      .map(([nom, e]) => ({
        nom,
        region: e.region,
        type: 'Public' as const,
        candidats: e.candidats,
        admis: e.admis,
        tauxReussite: e.candidats > 0 ? Math.round((e.admis / e.candidats) * 1000) / 10 : 0,
        mentionTB: e.tb,
        mentionB: e.b,
        mentionAB: e.ab,
      }))
      .sort((a, b) => b.tauxReussite - a.tauxReussite)
      .map((e, i) => ({ ...e, rang: i + 1, rangPrecedent: i + 1 }))

    return NextResponse.json(etablissements)
  } catch (error) {
    console.error('Erreur classement établissements:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
