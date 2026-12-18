import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE', 'AUDITEUR']

/** GET /api/audit-logs — journal d'audit (staff) */
export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAuth(['SUPER_ADMIN', 'AUDITEUR'])
    if (error) return error

    const { searchParams } = new URL(request.url)
    const take = Math.min(parseInt(searchParams.get('limit') || '100'), 500)

    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { nom: true, prenom: true, email: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take,
    })

    return NextResponse.json(logs)
  } catch (error) {
    console.error('Erreur audit logs:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
