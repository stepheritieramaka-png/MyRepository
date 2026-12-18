import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

const VALID = ['PROGRAMMEE', 'PUBLIEE', 'ANNULEE', 'EN_ATTENTE']

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const { id } = await params
    const body = await request.json()
    const { statut, bloquee, datePublication, heurePublication, candidats } = body

    const data: any = {}
    if (statut) {
      if (!VALID.includes(statut)) {
        return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
      }
      data.statut = statut
    }
    if (bloquee !== undefined) data.bloquee = !!bloquee
    if (datePublication) data.datePublication = new Date(datePublication)
    if (heurePublication) data.heurePublication = heurePublication
    if (candidats !== undefined) data.candidats = parseInt(candidats) || 0

    const publication = await prisma.publication.update({
      where: { id },
      data,
      include: { exam: true },
    })

    if (statut === 'PUBLIEE') {
      await prisma.exam.update({ where: { id: publication.examId }, data: { published: true } })
      await prisma.auditLog.create({
        data: {
          userId: session!.userId!,
          action: 'PUBLISH',
          entity: 'Publication',
          entityId: id,
          details: `Publication ${publication.exam.type} ${publication.exam.year} - ${publication.region}`,
        },
      })
    }

    return NextResponse.json(publication)
  } catch (error) {
    console.error('Erreur mise à jour publication:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
