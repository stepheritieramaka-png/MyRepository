import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const diplomes = await prisma.diplomeRequest.findMany({
      include: {
        candidat: true
      }
    })

    return NextResponse.json(diplomes)
  } catch (error) {
    console.error('Erreur de récupération des demandes de diplôme:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const diplome = await prisma.diplomeRequest.create({
      data: body
    })

    return NextResponse.json(diplome, { status: 201 })
  } catch (error) {
    console.error('Erreur de création de demande de diplôme:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
