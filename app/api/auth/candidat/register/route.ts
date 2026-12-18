import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

/**
 * POST /api/auth/candidat/register
 * Crée un compte candidat à partir du matricule + code de vérification
 * figurant sur le relevé de résultats.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nom, prenom, email, password, matricule, codeVerification, telephone } = body

    if (!nom || !prenom || !email || !password || !matricule || !codeVerification) {
      return NextResponse.json({ error: 'Tous les champs obligatoires doivent être remplis' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Le mot de passe doit contenir au moins 6 caractères' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()
    const existingEmail = await prisma.candidat.findUnique({ where: { email: normalizedEmail } })
    if (existingEmail) {
      return NextResponse.json({ error: 'Cet email est déjà associé à un compte' }, { status: 409 })
    }

    // Vérifie l'identité du candidat via matricule + code de vérification
    const result = await prisma.result.findFirst({
      where: {
        codeVerification: codeVerification.trim().toUpperCase(),
        candidat: { matricule: { equals: matricule.trim(), mode: 'insensitive' } },
      },
      include: { candidat: true },
    })

    if (!result) {
      return NextResponse.json(
        { error: 'Matricule ou code de vérification invalide' },
        { status: 401 }
      )
    }

    if (result.candidat.email) {
      return NextResponse.json(
        { error: 'Un compte existe déjà pour ce candidat. Connectez-vous.' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await prisma.candidat.update({
      where: { id: result.candidat.id },
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        telephone: telephone?.trim() || null,
      },
    })

    return NextResponse.json({ message: 'Compte créé avec succès' }, { status: 201 })
  } catch (error) {
    console.error('Erreur d\'inscription candidat:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
