import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const matricule = searchParams.get('matricule')

    if (matricule) {
      const candidat = await prisma.candidat.findUnique({
        where: { matricule },
        include: {
          result: true
        }
      })

      if (!candidat) {
        return NextResponse.json(
          { error: 'Candidat non trouvé' },
          { status: 404 }
        )
      }

      return NextResponse.json(candidat)
    }

    const candidats = await prisma.candidat.findMany({
      include: {
        result: true
      }
    })

    return NextResponse.json(candidats)
  } catch (error) {
    console.error('Erreur de consultation:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
