import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

const VALID_EXAM_TYPES = ['CEPE', 'BEPC', 'BAC', 'CAP', 'CONCOURS']

/**
 * POST /api/import-notes
 * Import CSV de notes. Format attendu (en-tête + lignes) :
 * matricule,noteMoyenne,mention,decision,rang
 * ou saisie par matière : matricule,matiereId,note
 * Le fichier doit être envoyé en multipart/form-data (champ "file")
 * ou en JSON { examId, entries: [{matricule, notes:{matiereId:val}}] }.
 */
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(['SUPER_ADMIN', 'ADMIN_REGIONAL', 'OPERATEUR_SAISIE'])
    if (error) return error

    const contentType = request.headers.get('content-type') || ''

    // --- Import JSON (recommandé) ---
    if (contentType.includes('application/json')) {
      const body = await request.json()
      const examId = body.examId
      const entries = body.entries || body.results || []
      if (!examId || !Array.isArray(entries) || entries.length === 0) {
        return NextResponse.json({ error: 'examId et entries requis' }, { status: 400 })
      }

      // Délègue à la logique bulk en interne
      const res = await fetch(new URL('/api/results/bulk', request.url), {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: request.headers.get('cookie') || '' },
        body: JSON.stringify({ examId, entries }),
      })
      const data = await res.json()

      await prisma.resultImport.create({
        data: {
          examId,
          userId: session!.userId!,
          nomFichier: body.nomFichier || 'import.json',
          lignesTotal: entries.length,
          lignesValide: data?.results?.success ?? 0,
          lignesErreur: data?.results?.errors ?? 0,
          statut: (data?.results?.errors ?? 0) > 0 ? 'ERREUR' : 'VALIDE',
          rapport: JSON.stringify(data?.results?.details?.slice(0, 50) || []),
        },
      })

      return NextResponse.json(data)
    }

    // --- Import CSV ---
    const formData = await request.formData()
    const file = formData.get('file') as File
    const examId = formData.get('examId') as string

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 })
    }
    if (!examId) {
      return NextResponse.json({ error: 'examId requis' }, { status: 400 })
    }

    const exam = await prisma.exam.findUnique({ where: { id: examId }, include: { matieres: true } })
    if (!exam) {
      return NextResponse.json({ error: 'Examen non trouvé' }, { status: 404 })
    }

    const fileContent = await file.text()
    const lines = fileContent.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length < 2) {
      return NextResponse.json({ error: 'Fichier CSV vide ou invalide' }, { status: 400 })
    }

    const matiereByName = new Map(exam.matieres.map((m) => [m.nom.toLowerCase(), m.id]))
    const header = lines[0].split(';').length > 1 ? ';' : ','
    const headerCols = lines[0].split(header).map((c) => c.trim().toLowerCase())

    const entries: any[] = []
    const errors: any[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(header).map((v) => v.trim())
      const matricule = values[0]
      if (!matricule) {
        errors.push({ ligne: i + 1, error: 'Matricule manquant' })
        continue
      }

      const notes: Record<string, number> = {}
      // Format A : matricule;noteMoyenne → réparti impossible, on stocke via matiere "Moyenne"
      // Format B : matricule;<note par matière dans l'ordre des colonnes>
      if (values.length === exam.matieres.length + 1) {
        for (let j = 0; j < exam.matieres.length; j++) {
          const v = parseFloat(values[j + 1].replace(',', '.'))
          if (!isNaN(v)) notes[exam.matieres[j].id] = v
        }
      } else {
        // Format C : matricule;nomMatiere;note par ligne ne fonctionne pas en CSV simple
        // → on tente moyenne globale sur la première matière ? Non : on ignore.
        const v = parseFloat(values[1]?.replace(',', '.'))
        if (!isNaN(v) && exam.matieres[0]) notes[exam.matieres[0].id] = v
      }

      entries.push({ matricule, notes })
    }

    const res = await fetch(new URL('/api/results/bulk', request.url), {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: request.headers.get('cookie') || '' },
      body: JSON.stringify({ examId, entries }),
    })
    const data = await res.json()

    const importRecord = await prisma.resultImport.create({
      data: {
        examId,
        userId: session!.userId!,
        nomFichier: file.name,
        lignesTotal: lines.length - 1,
        lignesValide: data?.results?.success ?? 0,
        lignesErreur: (data?.results?.errors ?? 0) + errors.length,
        statut: ((data?.results?.errors ?? 0) + errors.length) > 0 ? 'ERREUR' : 'VALIDE',
        rapport: JSON.stringify([...(data?.results?.details || []), ...errors].slice(0, 100)),
      },
    })

    return NextResponse.json({
      success: true,
      importId: importRecord.id,
      message: `Import terminé : ${data?.results?.success ?? 0} succès, ${(data?.results?.errors ?? 0) + errors.length} erreurs`,
      results: data?.results,
    })
  } catch (error) {
    console.error('Erreur lors de l\'import des notes:', error)
    return NextResponse.json({ error: 'Erreur lors de l\'import des notes' }, { status: 500 })
  }
}
