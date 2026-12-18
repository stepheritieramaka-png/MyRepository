import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

function computeMoyenne(notes: { valeur: number; coefficient: number }[]): number {
  const totalCoeff = notes.reduce((s, n) => s + n.coefficient, 0)
  if (totalCoeff === 0) return 0
  const total = notes.reduce((s, n) => s + n.valeur * n.coefficient, 0)
  return Math.round((total / totalCoeff) * 100) / 100
}

function decisionFor(moyenne: number, examMoyenneAdmission: number) {
  if (moyenne >= examMoyenneAdmission) return 'ADMIS'
  if (moyenne >= examMoyenneAdmission - 2) return 'AJOURNE'
  return 'NON_ADMIS'
}

function mentionFor(moyenne: number) {
  if (moyenne >= 16) return 'TRES_BIEN'
  if (moyenne >= 14) return 'BIEN'
  if (moyenne >= 12) return 'ASSEZ_BIEN'
  if (moyenne >= 10) return 'PASSABLE'
  return 'INSUFFISANT'
}

function generateVerificationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 12; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
    if (i === 3 || i === 7) code += '-'
  }
  return code
}

/**
 * POST /api/results/bulk
 * Saisie groupée de notes.
 * Body: { examId, entries: [{ matricule, notes: { [matiereId]: number } }] }
 */
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const body = await request.json()
    const { examId, entries } = body

    if (!examId || !Array.isArray(entries) || entries.length === 0) {
      return NextResponse.json({ error: 'examId et entries requis' }, { status: 400 })
    }

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { matieres: true },
    })
    if (!exam) {
      return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
    }

    const coeffByMatiere = new Map(exam.matieres.map((m) => [m.id, m.coefficient]))
    const results = { total: entries.length, success: 0, errors: 0, details: [] as any[] }

    for (const entry of entries) {
      try {
        const candidat = await prisma.candidat.findFirst({
          where: { matricule: { equals: String(entry.matricule || '').trim(), mode: 'insensitive' } },
        })
        if (!candidat) {
          results.errors++
          results.details.push({ matricule: entry.matricule, error: 'Candidat non trouvé' })
          continue
        }

        const notesWithCoeff = Object.entries(entry.notes || {})
          .filter(([matiereId, v]) => coeffByMatiere.has(matiereId) && typeof v === 'number')
          .map(([matiereId, v]) => ({
            matiereId,
            valeur: Math.min(20, Math.max(0, v as number)),
            coefficient: coeffByMatiere.get(matiereId)!,
          }))

        if (notesWithCoeff.length === 0) {
          results.errors++
          results.details.push({ matricule: entry.matricule, error: 'Aucune note valide' })
          continue
        }

        const moyenne = computeMoyenne(notesWithCoeff)

        await prisma.result.upsert({
          where: { examId_candidatId: { examId, candidatId: candidat.id } },
          update: {
            moyenne,
            decision: decisionFor(moyenne, exam.moyenneAdmission) as any,
            mention: mentionFor(moyenne) as any,
            notes: {
              deleteMany: {},
              create: notesWithCoeff.map((n) => ({ matiereId: n.matiereId, valeur: n.valeur })),
            },
          },
          create: {
            examId,
            candidatId: candidat.id,
            moyenne,
            decision: decisionFor(moyenne, exam.moyenneAdmission) as any,
            mention: mentionFor(moyenne) as any,
            codeVerification: generateVerificationCode(),
            notes: {
              create: notesWithCoeff.map((n) => ({ matiereId: n.matiereId, valeur: n.valeur })),
            },
          },
        })

        results.success++
        results.details.push({ matricule: entry.matricule, status: 'success' })
      } catch (e: any) {
        results.errors++
        results.details.push({ matricule: entry.matricule, error: e?.message || 'Erreur' })
      }
    }

    // Recalcul des rangs pour cet examen
    const allResults = await prisma.result.findMany({
      where: { examId },
      orderBy: { moyenne: 'desc' },
      select: { id: true },
    })
    for (let i = 0; i < allResults.length; i++) {
      await prisma.result.update({ where: { id: allResults[i].id }, data: { rang: i + 1 } })
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('Erreur lors de la saisie groupée:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
