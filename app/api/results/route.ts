import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { mapResultToUI } from '@/lib/result-mapper'

const RESULT_INCLUDE = {
  candidat: true,
  exam: true,
  notes: { include: { matiere: true } },
} as const

/**
 * GET /api/results
 *  - ?code=XXXX-XXXX-XXXX        → recherche par code de vérification (public)
 *  - ?matricule=&type=&year=     → consultation publique d'un résultat
 *  - ?all=1                      → liste complète (staff authentifié)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const matricule = searchParams.get('matricule')
    const type = searchParams.get('type')
    const year = searchParams.get('year')
    const all = searchParams.get('all')

    // --- Recherche par code de vérification (publique) ---
    if (code) {
      const result = await prisma.result.findFirst({
        where: { codeVerification: code.trim().toUpperCase() },
        include: RESULT_INCLUDE,
      })
      if (!result) {
        return NextResponse.json({ error: 'Document non trouvé' }, { status: 404 })
      }
      const total = await prisma.result.count({ where: { examId: result.examId } })
      return NextResponse.json(mapResultToUI(result as any, total))
    }

    // --- Consultation par matricule (publique) ---
    if (matricule) {
      const candidat = await prisma.candidat.findFirst({
        where: { matricule: { equals: matricule.trim(), mode: 'insensitive' } },
        include: {
          resultats: {
            where: {
              exam: {
                ...(year ? { year: parseInt(year) } : {}),
                ...(type && type !== 'all' ? { type: type as any } : {}),
                published: true,
              },
            },
            include: RESULT_INCLUDE,
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      })

      const result = candidat?.resultats?.[0]
      if (!result) {
        return NextResponse.json({ error: 'Résultat non trouvé' }, { status: 404 })
      }
      const total = await prisma.result.count({ where: { examId: result.examId } })
      return NextResponse.json(mapResultToUI(result as any, total))
    }

    // --- Liste complète (staff) ---
    if (all === '1') {
      const { error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR'])
      if (error) return error

      const examId = searchParams.get('examId')
      const results = await prisma.result.findMany({
        where: examId ? { examId } : undefined,
        include: {
          candidat: { select: { matricule: true, nom: true, prenom: true } },
          exam: { select: { type: true, year: true, nom: true } },
          notes: { include: { matiere: { select: { nom: true, coefficient: true } } } },
        },
        orderBy: [{ exam: { year: 'desc' } }, { rang: 'asc' }],
        take: 1000,
      })
      return NextResponse.json(results)
    }

    return NextResponse.json({ error: 'Paramètres de recherche requis' }, { status: 400 })
  } catch (error) {
    console.error('Erreur de récupération des résultats:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

/** POST /api/results — créer un résultat unitaire (staff) */
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const body = await request.json()
    const { examId, candidatId, decision, mention, moyenne, rang, notes } = body

    if (!examId || !candidatId || moyenne === undefined) {
      return NextResponse.json({ error: 'examId, candidatId et moyenne sont requis' }, { status: 400 })
    }

    const result = await prisma.result.create({
      data: {
        examId,
        candidatId,
        decision: decision || 'AJOURNE',
        mention: mention || null,
        moyenne: parseFloat(moyenne),
        rang: rang ? parseInt(rang) : null,
        codeVerification: generateVerificationCode(),
        notes: notes?.length
          ? {
              create: notes.map((n: any) => ({
                matiereId: n.matiereId,
                valeur: parseFloat(n.valeur),
              })),
            }
          : undefined,
      },
      include: RESULT_INCLUDE,
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error: any) {
    console.error('Erreur de création de résultat:', error)
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Un résultat existe déjà pour ce candidat et cet examen' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

function generateVerificationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 12; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
    if (i === 3 || i === 7) code += '-'
  }
  return code
}
