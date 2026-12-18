import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, getSession } from '@/lib/auth'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']
const VALID_TYPES = ['NOTE', 'DECISION', 'DIPLOME', 'AUTRE']

/**
 * GET /api/reclamations
 *  - ?all=1  → toutes les réclamations (staff)
 *  - sinon   → réclamations du candidat connecté
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const all = searchParams.get('all')

    if (all === '1') {
      const { error } = await requireAuth(STAFF_ROLES)
      if (error) return error

      const reclamations = await prisma.reclamation.findMany({
        include: {
          candidat: { select: { id: true, matricule: true, nom: true, prenom: true } },
          user: { select: { nom: true, prenom: true, email: true } },
        },
        orderBy: { date: 'desc' },
      })
      return NextResponse.json(reclamations)
    }

    // --- Suivi public : ?matricule=&codeVerification= ---
    const matricule = searchParams.get('matricule')
    const codeVerification = searchParams.get('codeVerification')
    if (matricule && codeVerification) {
      const result = await prisma.result.findFirst({
        where: {
          codeVerification: codeVerification.trim().toUpperCase(),
          candidat: { matricule: { equals: matricule.trim(), mode: 'insensitive' } },
        },
      })
      if (!result) {
        return NextResponse.json({ error: 'Identifiants invalides' }, { status: 401 })
      }
      const reclamations = await prisma.reclamation.findMany({
        where: { candidatId: result.candidatId },
        orderBy: { date: 'desc' },
      })
      return NextResponse.json(reclamations)
    }

    const session = await getSession()
    if (!session?.candidatId) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const reclamations = await prisma.reclamation.findMany({
      where: { candidatId: session.candidatId },
      orderBy: { date: 'desc' },
    })
    return NextResponse.json(reclamations)
  } catch (error) {
    console.error('Erreur de récupération des réclamations:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

/**
 * POST /api/reclamations — créer une réclamation.
 * Candidat connecté : candidatId depuis la session.
 * Public : nécessite matricule + codeVerification.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, motif, description, matricule, codeVerification } = body

    if (!VALID_TYPES.includes(type) || !motif || !description) {
      return NextResponse.json({ error: 'Type, motif et description requis' }, { status: 400 })
    }

    let candidatId: string | null = null
    const session = await getSession()
    if (session?.candidatId) {
      candidatId = session.candidatId
    } else if (matricule && codeVerification) {
      const result = await prisma.result.findFirst({
        where: {
          codeVerification: codeVerification.trim().toUpperCase(),
          candidat: { matricule: { equals: matricule.trim(), mode: 'insensitive' } },
        },
      })
      candidatId = result?.candidatId || null
    }

    if (!candidatId) {
      return NextResponse.json({ error: 'Identification du candidat impossible' }, { status: 401 })
    }

    const reclamation = await prisma.reclamation.create({
      data: {
        type: type as any,
        candidatId,
        userId: session?.userId || null,
        motif,
        description,
      },
      include: { candidat: true },
    })

    return NextResponse.json(reclamation, { status: 201 })
  } catch (error) {
    console.error('Erreur de création de réclamation:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
