import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSessionToken, setSessionCookie } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    let candidat: any = null

    if (body.email && body.password) {
      // Connexion par email + mot de passe
      candidat = await prisma.candidat.findUnique({
        where: { email: body.email.toLowerCase().trim() },
      })
      if (!candidat?.password || !(await bcrypt.compare(body.password, candidat.password))) {
        return NextResponse.json({ error: 'Email ou mot de passe incorrect' }, { status: 401 })
      }
    } else {
      // Connexion par matricule + code de vérification
      const { matricule, codeVerification } = body
      if (!matricule || !codeVerification) {
        return NextResponse.json(
          { error: 'Matricule et code de vérification requis' },
          { status: 400 }
        )
      }

      const result = await prisma.result.findFirst({
        where: {
          codeVerification: codeVerification.trim().toUpperCase(),
          candidat: {
            matricule: { equals: matricule.trim(), mode: 'insensitive' },
          },
        },
        include: { candidat: true },
      })
      candidat = result?.candidat || null

      if (!candidat) {
        return NextResponse.json(
          { error: 'Identifiants invalides. Vérifiez votre matricule et votre code de vérification.' },
          { status: 401 }
        )
      }
    }

    const token = createSessionToken({
      candidatId: candidat.id,
      role: 'CANDIDAT',
      nom: candidat.nom,
      prenom: candidat.prenom,
    })

    const response = NextResponse.json({
      user: {
        id: candidat.id,
        matricule: candidat.matricule,
        nom: candidat.nom,
        prenom: candidat.prenom,
      },
      message: 'Connexion réussie',
    })
    setSessionCookie(response, token)
    return response
  } catch (error) {
    console.error('Erreur de connexion candidat:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
