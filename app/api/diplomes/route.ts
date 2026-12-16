import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      error: 'Base de données temporairement désactivée pour le déploiement',
      status: 503
    })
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
    return NextResponse.json({
      error: 'Base de données temporairement désactivée pour le déploiement',
      status: 503
    })
  } catch (error) {
    console.error('Erreur de création de demande de diplôme:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
