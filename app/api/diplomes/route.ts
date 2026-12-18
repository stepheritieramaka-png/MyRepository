import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, getSession } from '@/lib/auth'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

/**
 * GET /api/diplomes
 *  - ?all=1        → toutes les demandes (staff)
 *  - sinon         → demandes du candidat connecté (session CANDIDAT)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const all = searchParams.get('all')

    if (all === '1') {
      const { error } = await requireAuth(STAFF_ROLES)
      if (error) return error

      const diplomes = await prisma.demandeDiplome.findMany({
        include: {
          candidat: { select: { id: true, matricule: true, nom: true, prenom: true } },
          exam: { select: { id: true, type: true, year: true, nom: true } },
        },
        orderBy: { dateDemande: 'desc' },
      })
      return NextResponse.json(diplomes)
    }

    // --- Suivi public : ?codeSuivi=DR-XXXX-XXXX ---
    const codeSuivi = searchParams.get('codeSuivi')
    if (codeSuivi) {
      const diplome = await prisma.demandeDiplome.findUnique({
        where: { codeSuivi: codeSuivi.trim().toUpperCase() },
        include: {
          candidat: { select: { matricule: true, nom: true, prenom: true } },
          exam: { select: { type: true, year: true, nom: true } },
        },
      })
      if (!diplome) {
        return NextResponse.json({ error: 'Demande non trouvée' }, { status: 404 })
      }
      return NextResponse.json(diplome)
    }

    const session = await getSession()
    if (!session?.candidatId) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const diplomes = await prisma.demandeDiplome.findMany({
      where: { candidatId: session.candidatId },
      include: { exam: { select: { type: true, year: true, nom: true } } },
      orderBy: { dateDemande: 'desc' },
    })
    return NextResponse.json(diplomes)
  } catch (error) {
    console.error('Erreur de récupération des demandes de diplôme:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

/**
 * POST /api/diplomes — créer une demande de diplôme.
 * Candidat connecté : le candidatId vient de la session.
 * Public : nécessite matricule + codeVerification dans le body.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { matricule, codeVerification, examId, resultId, adresseLivraison, ville, codePostal, telephone, documents } = body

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
        include: { candidat: true },
      })
      candidatId = result?.candidatId || null
      if (resultId && result?.id !== resultId) {
        return NextResponse.json({ error: 'Résultat incohérent' }, { status: 400 })
      }
    }

    if (!candidatId) {
      return NextResponse.json({ error: 'Identification du candidat impossible' }, { status: 401 })
    }

    // Résoudre examId/resultId si non fournis : dernier résultat admis du candidat
    let resolvedExamId = examId
    let resolvedResultId = resultId
    if (!resolvedResultId || !resolvedExamId) {
      const dernierResult = await prisma.result.findFirst({
        where: { candidatId, decision: 'ADMIS', ...(resolvedExamId ? { examId: resolvedExamId } : {}) },
        include: { exam: true },
        orderBy: { exam: { year: 'desc' } },
      })
      resolvedResultId = resolvedResultId || dernierResult?.id
      resolvedExamId = resolvedExamId || dernierResult?.examId
    }

    if (!resolvedExamId || !resolvedResultId) {
      return NextResponse.json({ error: 'Aucun résultat admis trouvé pour ce candidat' }, { status: 404 })
    }

    if (!adresseLivraison || !ville || !telephone) {
      return NextResponse.json({ error: 'Adresse de livraison, ville et téléphone requis' }, { status: 400 })
    }

    const diplome = await prisma.demandeDiplome.create({
      data: {
        examId: resolvedExamId,
        resultId: resolvedResultId,
        candidatId,
        adresseLivraison,
        ville,
        codePostal: codePostal || '',
        telephone,
        documents: Array.isArray(documents) ? documents : [],
        codeSuivi: generateCodeSuivi(),
      },
      include: { candidat: true, exam: true },
    })

    return NextResponse.json(diplome, { status: 201 })
  } catch (error: any) {
    console.error('Erreur de création de demande de diplôme:', error)
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Une demande existe déjà avec ce code suivi' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

function generateCodeSuivi(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'DR-'
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
    if (i === 3) code += '-'
  }
  return code
}
