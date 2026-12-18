import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR'])
    if (error) return error

    const { searchParams } = new URL(request.url)
    const matricule = searchParams.get('matricule')
    const q = searchParams.get('q')

    const where: any = {}
    if (matricule) where.matricule = { equals: matricule, mode: 'insensitive' }
    if (q) {
      where.OR = [
        { nom: { contains: q, mode: 'insensitive' } },
        { prenom: { contains: q, mode: 'insensitive' } },
        { matricule: { contains: q, mode: 'insensitive' } },
      ]
    }

    const candidats = await prisma.candidat.findMany({
      where,
      include: {
        resultats: { include: { exam: true }, take: 5 },
      },
      orderBy: { nom: 'asc' },
      take: 500,
    })

    return NextResponse.json(candidats)
  } catch (error) {
    console.error('Erreur de récupération des candidats:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const body = await request.json()
    const { matricule, nom, prenom, dateNaissance, sexe, centreExamen, region } = body

    if (!matricule || !nom || !prenom || !dateNaissance || !sexe) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }

    const candidat = await prisma.candidat.create({
      data: {
        matricule: matricule.toUpperCase().trim(),
        nom: nom.toUpperCase().trim(),
        prenom: prenom.trim(),
        dateNaissance: new Date(dateNaissance),
        sexe,
        centreExamen: centreExamen || null,
        region: region || null,
      },
    })

    return NextResponse.json(candidat, { status: 201 })
  } catch (error: any) {
    console.error('Erreur de création de candidat:', error)
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Ce matricule existe déjà' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
