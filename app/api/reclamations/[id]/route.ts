import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR'])
    if (error) return error

    const { id } = await params
    const body = await request.json()
    const { statut, reponse } = body

    const VALID = ['EN_ATTENTE', 'EN_COURS', 'RESOLUE', 'REJETEE']
    const data: any = {}
    if (statut) {
      if (!VALID.includes(statut)) {
        return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
      }
      data.statut = statut
    }
    if (reponse !== undefined) data.reponse = reponse

    const reclamation = await prisma.reclamation.update({
      where: { id },
      data,
      include: { candidat: true },
    })

    return NextResponse.json(reclamation)
  } catch (error) {
    console.error('Erreur de mise à jour réclamation:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
