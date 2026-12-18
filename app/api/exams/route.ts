import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      const exam = await prisma.exam.findUnique({
        where: { id },
        include: { matieres: { orderBy: { ordre: 'asc' } } },
      })

      if (!exam) {
        return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
      }
      return NextResponse.json(exam)
    }

    const exams = await prisma.exam.findMany({
      include: { matieres: { orderBy: { ordre: 'asc' } } },
      orderBy: [{ year: 'desc' }, { type: 'asc' }],
    })

    return NextResponse.json(exams)
  } catch (error) {
    console.error('Erreur de récupération des examens:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const body = await request.json()
    const { nom, type, session: examSession, year, dateDebut, dateFin, matieres } = body

    if (!nom || !type || !year || !dateDebut || !dateFin) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }

    const exam = await prisma.exam.create({
      data: {
        nom,
        type,
        session: examSession || 'NORMALE',
        year: parseInt(year),
        dateDebut: new Date(dateDebut),
        dateFin: new Date(dateFin),
        matieres: matieres?.length
          ? {
              create: matieres.map((m: any, i: number) => ({
                nom: m.nom,
                coefficient: parseInt(m.coefficient) || 1,
                ordre: m.ordre ?? i + 1,
              })),
            }
          : undefined,
      },
      include: { matieres: true },
    })

    return NextResponse.json(exam, { status: 201 })
  } catch (error: any) {
    console.error('Erreur de création d\'examen:', error)
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Un examen existe déjà pour ce type, cette session et cette année' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
