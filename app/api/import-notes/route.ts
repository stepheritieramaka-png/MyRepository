import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { promises as fs } from 'fs'
import path from 'path'

const prisma = new PrismaClient()

// Format attendu du CSV
// matricule,nom,prenom,examType,session,noteMoyenne,mention,decision,rang
// BAC2025000001,RAKOTOARISOA,Jean,BAC,2025,14.5,Bien,Admis,1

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

    // Vérifier le type de fichier
    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'Format de fichier non supporté. Utilisez un fichier CSV.' },
        { status: 400 }
      )
    }

    // Vérifier la taille du fichier (max 50 Mo)
    const maxSize = 50 * 1024 * 1024 // 50 Mo
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Fichier trop volumineux. Maximum 50 Mo.' },
        { status: 400 }
      )
    }

    // Lire le contenu du fichier
    const fileContent = await file.text()
    const lines = fileContent.split('\n').filter(line => line.trim())

    if (lines.length < 2) {
      return NextResponse.json(
        { error: 'Fichier CSV vide ou invalide' },
        { status: 400 }
      )
    }

    // Parser le CSV
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    const data: any[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim())
      const row: any = {}

      headers.forEach((header, index) => {
        row[header] = values[index] || ''
      })

      data.push(row)
    }

    // Valider et traiter les données
    const results = {
      total: data.length,
      success: 0,
      errors: 0,
      details: [] as any[]
    }

    for (const row of data) {
      try {
        // Validation des champs obligatoires
        if (!row.matricule || !row.nom || !row.prenom || !row.examtype || !row.session) {
          results.errors++
          results.details.push({
            matricule: row.matricule || 'N/A',
            error: 'Champs obligatoires manquants'
          })
          continue
        }

        // Vérifier si le candidat existe
        const candidate = await prisma.candidat.findFirst({
          where: { matricule: row.matricule }
        })

        if (!candidate) {
          results.errors++
          results.details.push({
            matricule: row.matricule,
            error: 'Candidat non trouvé'
          })
          continue
        }

        // Créer ou mettre à jour le résultat
        const noteMoyenne = parseFloat(row.notemoyenne) || 0
        const rang = parseInt(row.rang) || 0

        await prisma.result.upsert({
          where: {
            candidatId_session: {
              candidatId: candidate.id,
              session: parseInt(row.session)
            }
          },
          update: {
            noteMoyenne,
            mention: row.mention || 'Passable',
            decision: row.decision || 'En attente',
            rang,
            datePublication: new Date()
          },
          create: {
            candidatId: candidate.id,
            session: parseInt(row.session),
            noteMoyenne,
            mention: row.mention || 'Passable',
            decision: row.decision || 'En attente',
            rang,
            datePublication: new Date()
          }
        })

        results.success++
        results.details.push({
          matricule: row.matricule,
          status: 'success'
        })

      } catch (error) {
        results.errors++
        results.details.push({
          matricule: row.matricule || 'N/A',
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
