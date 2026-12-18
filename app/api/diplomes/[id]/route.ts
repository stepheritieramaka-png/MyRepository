import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const { id } = await params
    const body = await request.json()
    const { status, adresseLivraison, ville, codePostal, telephone, dateLivraison } = body

    const VALID = ['EN_ATTENTE', 'EN_TRAITEMENT', 'PRET', 'LIVRE', 'ANNULEE']
    const data: any = {}
    if (status) {
      if (!VALID.includes(status)) {
        return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
      }
      data.status = status
      if (status === 'LIVRE' && !dateLivraison) data.dateLivraison = new Date()
    }
    if (adresseLivraison) data.adresseLivraison = adresseLivraison
    if (ville) data.ville = ville
    if (codePostal !== undefined) data.codePostal = codePostal
    if (telephone) data.telephone = telephone
    if (dateLivraison) data.dateLivraison = new Date(dateLivraison)

    const diplome = await prisma.demandeDiplome.update({
      where: { id },
      data,
      include: { candidat: true, exam: true },
    })

    return NextResponse.json(diplome)
  } catch (error) {
    console.error('Erreur de mise à jour demande de diplôme:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
