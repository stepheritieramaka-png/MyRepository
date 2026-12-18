import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

/** Création de compte staff — réservé aux admins. */
export async function POST(request: NextRequest) {
  try {
    const { error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL'])
    if (error) return error

    const body = await request.json()
    const { email, password, nom, prenom, role } = body

    if (!email || !password || !nom || !prenom) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email déjà utilisé' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        nom: nom.toUpperCase().trim(),
        prenom: prenom.trim(),
        role: STAFF_ROLES.includes(role) ? role : 'OPERATEUR_SAISIE',
        status: 'ACTIF',
      },
      select: {
        id: true, email: true, nom: true, prenom: true,
        role: true, status: true, lastLogin: true, createdAt: true,
      },
    })

    return NextResponse.json({ user, message: 'Compte créé avec succès' }, { status: 201 })
  } catch (error) {
    console.error('Erreur de création de compte:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
