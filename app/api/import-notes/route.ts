import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      )
    }

    const fileContent = await file.text()
    const lines = fileContent.split('\n').filter(line => line.trim())

    if (lines.length < 2) {
      return NextResponse.json(
        { error: 'Fichier CSV vide ou invalide' },
        { status: 400 }
      )
    }

    const results = {
      total: lines.length - 1,
      success: 0,
      errors: 0,
      details: [] as any[]
    }

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = lines[i].split(',').map(v => v.trim())
        
        const matricule = values[0]
        const noteMoyenne = parseFloat(values[1]) || 0
        const mention = values[2] || 'Passable'
        const decision = values[3] || 'En attente'
        const rang = parseInt(values[4]) || 0

        if (!matricule) {
          results.errors++
          results.details.push({
            matricule: 'N/A',
            error: 'Matricule manquant'
          })
          continue
        }

        const candidate = await prisma.candidat.findFirst({
          where: { matricule }
        })

        if (!candidate) {
          results.errors++
          results.details.push({
            matricule,
            error: 'Candidat non trouvé'
          })
          continue
        }

        await prisma.result.upsert({
          where: {
            candidatId_session: {
              candidatId: candidate.id,
              session: 2025
            }
          },
          update: {
            noteMoyenne,
            mention,
            decision,
            rang,
            datePublication: new Date()
          },
          create: {
            candidatId: candidate.id,
            session: 2025,
            noteMoyenne,
            mention,
            decision,
            rang,
            datePublication: new Date()
          }
        })

        results.success++
        results.details.push({
          matricule,
          status: 'success'
        })

      } catch (error) {
        results.errors++
        results.details.push({
          matricule: 'N/A',
          error: 'Erreur lors de l\'insertion'
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: `Import terminé : ${results.success} succès, ${results.errors} erreurs`,
      results
    })

  } catch (error) {
    console.error('Erreur lors de l\'import des notes:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'import des notes' },
      { status: 500 }
    )
  }
}
