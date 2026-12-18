import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const exam = await prisma.exam.findUnique({
      where: { id },
      include: { matieres: { orderBy: { ordre: 'asc' } } },
    })
    if (!exam) return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
    return NextResponse.json(exam)
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const { id } = await params
    const body = await request.json()
    const { nom, type, session: examSession, year, dateDebut, dateFin, datePublication, published, moyenneAdmission } = body

    const data: any = {}
    if (nom !== undefined) data.nom = nom
    if (type !== undefined) data.type = type
    if (examSession !== undefined) data.session = examSession
    if (year !== undefined) data.year = parseInt(year)
    if (dateDebut !== undefined) data.dateDebut = new Date(dateDebut)
    if (dateFin !== undefined) data.dateFin = new Date(dateFin)
    if (datePublication !== undefined) data.datePublication = datePublication ? new Date(datePublication) : null
    if (published !== undefined) data.published = !!published
    if (moyenneAdmission !== undefined) data.moyenneAdmission = parseFloat(moyenneAdmission)

    const exam = await prisma.exam.update({
      where: { id },
      data,
      include: { matieres: { orderBy: { ordre: 'asc' } } },
    })

    return NextResponse.json(exam)
  } catch (error: any) {
    console.error('Erreur mise à jour examen:', error)
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL'])
    if (error) return error

    const { id } = await params
    await prisma.exam.delete({ where: { id } })

    await prisma.auditLog.create({
      data: {
        userId: session!.userId!,
        action: 'DELETE',
        entity: 'Exam',
        entityId: id,
        details: 'Suppression d\'un examen (cascade sur résultats et notes)',
      },
    })

    return NextResponse.json({ message: 'Examen supprimé' })
  } catch (error: any) {
    console.error('Erreur suppression examen:', error)
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
