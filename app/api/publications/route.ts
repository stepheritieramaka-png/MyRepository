import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE']

/** GET /api/publications?examId=&all=1 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const examId = searchParams.get('examId')
    const all = searchParams.get('all')

    const where: any = {}
    if (examId) where.examId = examId
    if (all !== '1') where.statut = { in: ['PROGRAMMEE', 'PUBLIEE'] }

    const publications = await prisma.publication.findMany({
      where,
      include: { exam: { select: { id: true, type: true, year: true, nom: true } } },
      orderBy: { datePublication: 'desc' },
    })

    return NextResponse.json(publications)
  } catch (error) {
    console.error('Erreur publications:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

/** POST /api/publications — planifier une publication (staff) */
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(STAFF_ROLES)
    if (error) return error

    const body = await request.json()
    const { examId, region, datePublication, heurePublication, statut, candidats, bloquee } = body

    if (!examId || !region || !datePublication || !heurePublication) {
      return NextResponse.json({ error: 'examId, region, datePublication et heurePublication requis' }, { status: 400 })
    }

    const publication = await prisma.publication.create({
      data: {
        examId,
        region,
        datePublication: new Date(datePublication),
        heurePublication,
        statut: statut || 'PROGRAMMEE',
        candidats: parseInt(candidats) || 0,
        bloquee: !!bloquee,
        publiePar: session!.userId || null,
      },
      include: { exam: true },
    })

    await prisma.auditLog.create({
      data: {
        userId: session!.userId!,
        action: 'CREATE',
        entity: 'Publication',
        entityId: publication.id,
        details: `Publication programmée ${examId} - ${region}`,
      },
    })

    return NextResponse.json(publication, { status: 201 })
  } catch (error) {
    console.error('Erreur création publication:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
