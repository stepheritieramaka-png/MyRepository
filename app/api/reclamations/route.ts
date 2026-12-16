import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const reclamations = await prisma.reclamation.findMany({
      include: {
        candidat: true
      }
    })

    return NextResponse.json(reclamations)
  } catch (error) {
    console.error('Erreur de récupération des réclamations:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const reclamation = await prisma.reclamation.create({
      data: body
    })

    return NextResponse.json(reclamation, { status: 201 })
  } catch (error) {
    console.error('Erreur de création de réclamation:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
