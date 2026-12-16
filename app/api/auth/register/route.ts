import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json({
      error: 'Base de données temporairement désactivée pour le déploiement',
      status: 503
    })
  } catch (error) {
    console.error('Erreur d\'inscription:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
