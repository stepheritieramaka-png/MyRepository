import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL'])
    if (error) return error

    const { id } = await params
    const body = await request.json()
    const { nom, prenom, role, status, password } = body

    const data: any = {}
    if (nom) data.nom = nom.toUpperCase().trim()
    if (prenom) data.prenom = prenom.trim()
    if (role && STAFF_ROLES.includes(role)) data.role = role
    if (status) data.status = status
    if (password) data.password = await bcrypt.hash(password, 10)

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true, email: true, nom: true, prenom: true,
        role: true, status: true, lastLogin: true, createdAt: true,
      },
    })

    await prisma.auditLog.create({
      data: {
        userId: session!.userId!,
        action: 'UPDATE',
        entity: 'User',
        entityId: id,
        details: `Mise à jour utilisateur ${user.email}`,
      },
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error('Erreur de mise à jour utilisateur:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN'])
    if (error) return error

    const { id } = await params
    if (id === session!.userId) {
      return NextResponse.json({ error: 'Vous ne pouvez pas supprimer votre propre compte' }, { status: 400 })
    }

    await prisma.user.update({ where: { id }, data: { status: 'INACTIF' } })

    await prisma.auditLog.create({
      data: {
        userId: session!.userId!,
        action: 'UPDATE',
        entity: 'User',
        entityId: id,
        details: 'Désactivation utilisateur',
      },
    })

    return NextResponse.json({ message: 'Utilisateur désactivé' })
  } catch (error) {
    console.error('Erreur de suppression utilisateur:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
