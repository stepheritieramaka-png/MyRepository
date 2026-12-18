import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const EXAM_TYPE_MAP: Record<string, string> = {
  CEPE: 'CEPE',
  BEPC: 'BEPC',
  BAC: 'BAC',
  CAP: 'CAP',
  CONCOURS: 'Concours',
}

/**
 * GET /api/stats?type=BAC&year=2025
 * Statistiques publiques d'un examen (format compatible ExamStats UI).
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const year = parseInt(searchParams.get('year') || '2025')

    const where: any = { published: true, year }
    if (type && type !== 'all') where.type = type

    const exams = await prisma.exam.findMany({ where, select: { id: true, type: true, year: true } })
    const examIds = exams.map((e) => e.id)

    const results = await prisma.result.findMany({
      where: { examId: { in: examIds } },
      include: {
        candidat: { select: { sexe: true, region: true } },
        exam: { select: { type: true, year: true } },
        notes: { include: { matiere: { select: { nom: true } } } },
      },
    })

    // Évolution annuelle : taux de réussite par année pour chaque type présent
    const evolutionByType = new Map<string, Map<number, { total: number; admis: number }>>()
    const allExamTypes = Array.from(new Set(results.map((r) => r.exam.type)))
    for (const t of allExamTypes) {
      const pastResults = await prisma.result.findMany({
        where: { exam: { type: t as any, published: true } },
        select: { decision: true, exam: { select: { year: true } } },
      })
      const byYear = new Map<number, { total: number; admis: number }>()
      for (const r of pastResults) {
        const y = r.exam.year
        if (!byYear.has(y)) byYear.set(y, { total: 0, admis: 0 })
        const s = byYear.get(y)!
        s.total++
        if (r.decision === 'ADMIS') s.admis++
      }
      evolutionByType.set(t, byYear)
    }

    // Stats par type d'examen
    const byType = new Map<string, typeof results>()
    for (const r of results) {
      const t = r.exam.type
      if (!byType.has(t)) byType.set(t, [])
      byType.get(t)!.push(r)
    }

    const stats = Array.from(byType.entries()).map(([examType, list]) => {
      const totalCandidats = list.length
      const admis = list.filter((r) => r.decision === 'ADMIS')
      const totalAdmis = admis.length
      const filles = list.filter((r) => r.candidat.sexe === 'F')
      const fillesAdmises = filles.filter((r) => r.decision === 'ADMIS')
      const garcons = list.filter((r) => r.candidat.sexe === 'M')
      const garconsAdmis = garcons.filter((r) => r.decision === 'ADMIS')

      // Stats régionales
      const regionMap = new Map<string, { candidats: number; admis: number; totalMoyenne: number }>()
      for (const r of list) {
        const region = r.candidat.region || 'Non renseigné'
        if (!regionMap.has(region)) regionMap.set(region, { candidats: 0, admis: 0, totalMoyenne: 0 })
        const s = regionMap.get(region)!
        s.candidats++
        s.totalMoyenne += r.moyenne
        if (r.decision === 'ADMIS') s.admis++
      }
      const regionales = Array.from(regionMap.entries())
        .map(([region, s]) => ({
          region,
          candidats: s.candidats,
          admis: s.admis,
          tauxReussite: s.candidats > 0 ? Math.round((s.admis / s.candidats) * 10000) / 100 : 0,
          moyenneGenerale: s.candidats > 0 ? Math.round((s.totalMoyenne / s.candidats) * 100) / 100 : 0,
        }))
        .sort((a, b) => b.candidats - a.candidats)

      // Mentions
      const countMention = (m: string) => admis.filter((r) => r.mention === m).length

      // Évolution annuelle
      const evolutionAnnuelle = Array.from(evolutionByType.get(examType) || new Map()).map(([y, s]) => ({
        year: y,
        taux: s.total > 0 ? Math.round((s.admis / s.total) * 10000) / 100 : 0,
      })).sort((a, b) => a.year - b.year)

      // Matières les plus faibles (moyenne des notes)
      const matiereMap = new Map<string, { total: number; count: number }>()
      for (const r of list) {
        for (const n of r.notes) {
          const nom = n.matiere.nom
          if (!matiereMap.has(nom)) matiereMap.set(nom, { total: 0, count: 0 })
          const s = matiereMap.get(nom)!
          s.total += n.valeur
          s.count++
        }
      }
      const matieresFaibles = Array.from(matiereMap.entries())
        .map(([matiere, s]) => ({ matiere, moyenne: Math.round((s.total / s.count) * 100) / 100 }))
        .sort((a, b) => a.moyenne - b.moyenne)
        .slice(0, 5)

      return {
        examType: EXAM_TYPE_MAP[examType] || examType,
        examTypeDb: examType,
        session: year,
        totalCandidats,
        totalAdmis,
        tauxReussite: totalCandidats > 0 ? Math.round((totalAdmis / totalCandidats) * 10000) / 100 : 0,
        tauxFilles: filles.length > 0 ? Math.round((fillesAdmises.length / filles.length) * 10000) / 100 : 0,
        tauxGarcons: garcons.length > 0 ? Math.round((garconsAdmis.length / garcons.length) * 10000) / 100 : 0,
        mentionTresBien: countMention('TRES_BIEN'),
        mentionBien: countMention('BIEN'),
        mentionAssezBien: countMention('ASSEZ_BIEN'),
        mentionPassable: countMention('PASSABLE'),
        regionales,
        evolutionAnnuelle,
        matieresFaibles,
      }
    })

    const totalCandidats = results.length
    const totalAdmis = results.filter((r) => r.decision === 'ADMIS').length

    return NextResponse.json({
      year,
      exams: stats,
      global: {
        totalCandidats,
        totalAdmis,
        tauxReussite: totalCandidats > 0 ? Math.round((totalAdmis / totalCandidats) * 10000) / 100 : 0,
      },
    })
  } catch (error) {
    console.error('Erreur statistiques:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
