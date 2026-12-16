import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const codeVerification = searchParams.get('codeVerification')

    if (codeVerification) {
      const result = await prisma.result.findFirst({
        where: { codeVerification },
        include: {
          candidat: true
        }
      })

      if (!result) {
        return NextResponse.json(
          { error: 'Résultat non trouvé' },
          { status: 404 }
        )
      }

      return NextResponse.json(result)
    }

    const results = await prisma.result.findMany({
      include: {
        candidat: true
      }
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error('Erreur de récupération des résultats:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = await prisma.result.create({
      data: body
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Erreur de création de résultat:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
