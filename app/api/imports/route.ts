import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

export async function GET(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(STAFF_ROLES)
    if (error) return error

    const { searchParams } = new URL(request.url)
    const examId = searchParams.get('examId')
    const statut = searchParams.get('statut')

    const imports = await prisma.resultImport.findMany({
      where: {
        ...(examId ? { examId } : {}),
        ...(statut ? { statut: statut as any } : {}),
      },
      include: {
        exam: { select: { type: true, year: true } },
        user: { select: { nom: true, prenom: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    return NextResponse.json(imports)
  } catch (error) {
    console.error('Erreur historique imports:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
