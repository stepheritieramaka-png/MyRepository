import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

/** GET /api/centres — public (coordonnées des centres d'examen) */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const region = searchParams.get('region')
    const typeExamen = searchParams.get('typeExamen')

    const where: any = { statut: 'actif' }
    if (region) where.region = { equals: region, mode: 'insensitive' }
    if (typeExamen) where.typeExamen = typeExamen

    const centres = await prisma.centre.findMany({
      where,
      include: { president: { select: { nom: true, prenom: true, grade: true } } },
      orderBy: { nom: 'asc' },
    })

    return NextResponse.json(centres)
  } catch (error) {
    console.error('Erreur centres:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

/** POST /api/centres — création (staff) */
export async function POST(request: NextRequest) {
  try {
    const { error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL'])
    if (error) return error

    const body = await request.json()
    const { numero, nom, localisation, region, typeExamen, capacite } = body

    if (!numero || !nom || !localisation || !region || !typeExamen || !capacite) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }

    const centre = await prisma.centre.create({
      data: {
        numero,
        nom,
        localisation,
        region,
        typeExamen,
        capacite: parseInt(capacite),
      },
    })

    return NextResponse.json(centre, { status: 201 })
  } catch (error: any) {
    console.error('Erreur création centre:', error)
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Ce numéro de centre existe déjà' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
