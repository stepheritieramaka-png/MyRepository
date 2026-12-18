import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, getSession } from '@/lib/auth'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

/**
 * GET /api/candidat — données de l'espace candidat connecté.
 */
export async function GET() {
  try {
    const session = await getSession()
    if (!session?.candidatId || session.role !== 'CANDIDAT') {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const candidat = await prisma.candidat.findUnique({
      where: { id: session.candidatId },
      include: {
        resultats: {
          include: {
            exam: { select: { id: true, type: true, year: true, nom: true, session: true } },
            notes: { include: { matiere: { select: { nom: true, coefficient: true } } } },
          },
          orderBy: { exam: { year: 'desc' } },
        },
        reclamations: { orderBy: { date: 'desc' } },
        demandeDiplomes: {
          include: { exam: { select: { type: true, year: true, nom: true } } },
          orderBy: { dateDemande: 'desc' },
        },
      },
    })

    if (!candidat) {
      return NextResponse.json({ error: 'Candidat non trouvé' }, { status: 404 })
    }

    return NextResponse.json({ candidat, session })
  } catch (error) {
    console.error('Erreur espace candidat:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
