import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      const exam = await prisma.exam.findUnique({
        where: { id: parseInt(id) },
        include: {
          subjects: true
        }
      })

      if (!exam) {
        return NextResponse.json(
          { error: 'Examen non trouvé' },
          { status: 404 }
        )
      }

      return NextResponse.json(exam)
    }

    const exams = await prisma.exam.findMany({
      include: {
        subjects: true
      }
    })

    return NextResponse.json(exams)
  } catch (error) {
    console.error('Erreur de récupération des examens:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const exam = await prisma.exam.create({
      data: body
    })

    return NextResponse.json(exam, { status: 201 })
  } catch (error) {
    console.error('Erreur de création d\'examen:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
