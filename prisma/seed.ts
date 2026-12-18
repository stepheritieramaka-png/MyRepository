import { PrismaClient, Prisma } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// ---------- Données de référence ----------

const REGIONS = [
  'Analamanga', 'Vakinankaratra', 'Itasy', 'Bongolava',
  'Haute Matsiatra', "Amoron'i Mania", 'Vatovavy-Fitovinany',
  'Atsimo-Atsinanana', 'Atsinanana', 'Analanjirofo',
  'Alaotra-Mangoro', 'Boeny', 'Sofia', 'Betsiboka',
  'Melaky', 'Atsimo-Andrefana', 'Androy', 'Anosy',
  'Menabe', 'Diana', 'Sava', 'Ihorombe',
]

const ETABLISSEMENTS = [
  'Lycée Gallieni Antananarivo', 'Lycée Jules Ferry Tamatave',
  'Lycée Philibert Tsiranana Majunga', 'Collège Saint-Michel',
  'Lycée Moderne Ampefiloha', 'CEG Ambohidratrimo',
  'CEG Antsirabe Centre', 'Lycée Technique Alarobia',
  'CEG Fianarantsoa I', 'Lycée Andohalo',
  'CEG Manjakandriana', 'Lycée Jean Joseph Rabearivelo',
]

const PRENOMS_M = ['Jean', 'Pierre', 'Rado', 'Hery', 'Andry', 'Nomena', 'Feno', 'Lova', 'Tojo', 'Sitraka']
const PRENOMS_F = ['Marie', 'Noro', 'Lalaina', 'Voahirana', 'Fenosoa', 'Mialy', 'Hasina', 'Rindra', 'Onja', 'Fanilo']
const NOMS = [
  'RAKOTOARISOA', 'ANDRIANAIVO', 'RAZAFINDRABE', 'RASOANAIVO',
  'RANDRIAMAMPIONONA', 'RAHARISON', 'RAJAONARIVELO', 'RATSIMBAZAFY',
  'ANDRIANTSOA', 'RAVELOMANANA', 'RAKOTONIRINA', 'RASOLOFO',
]

interface MatiereDef { nom: string; coefficient: number; ordre: number }

const MATIERES: Record<string, MatiereDef[]> = {
  CEPE: [
    { nom: 'Mathematiques', coefficient: 3, ordre: 1 },
    { nom: 'Francais', coefficient: 3, ordre: 2 },
    { nom: 'Malagasy', coefficient: 2, ordre: 3 },
    { nom: 'Sciences', coefficient: 2, ordre: 4 },
    { nom: 'Histoire-Geographie', coefficient: 1, ordre: 5 },
    { nom: 'Dictee', coefficient: 2, ordre: 6 },
  ],
  BEPC: [
    { nom: 'Mathematiques', coefficient: 4, ordre: 1 },
    { nom: 'Francais', coefficient: 3, ordre: 2 },
    { nom: 'Malagasy', coefficient: 2, ordre: 3 },
    { nom: 'Sciences Physiques', coefficient: 3, ordre: 4 },
    { nom: 'Sciences Naturelles', coefficient: 2, ordre: 5 },
    { nom: 'Histoire-Geographie', coefficient: 2, ordre: 6 },
    { nom: 'Anglais', coefficient: 2, ordre: 7 },
    { nom: 'EPS', coefficient: 1, ordre: 8 },
  ],
  BAC: [
    { nom: 'Mathematiques', coefficient: 5, ordre: 1 },
    { nom: 'Philosophie', coefficient: 3, ordre: 2 },
    { nom: 'Francais', coefficient: 3, ordre: 3 },
    { nom: 'Malagasy', coefficient: 2, ordre: 4 },
    { nom: 'Sciences Physiques', coefficient: 4, ordre: 5 },
    { nom: 'Sciences Naturelles', coefficient: 3, ordre: 6 },
    { nom: 'Histoire-Geographie', coefficient: 2, ordre: 7 },
    { nom: 'Anglais', coefficient: 2, ordre: 8 },
    { nom: 'EPS', coefficient: 1, ordre: 9 },
  ],
}

const EXAMS = [
  { type: 'CEPE' as const, year: 2025, nom: 'CEPE - Session normale 2025', prefix: 'CEP', count: 80 },
  { type: 'BEPC' as const, year: 2025, nom: 'BEPC - Session normale 2025', prefix: 'BPC', count: 80 },
  { type: 'BAC' as const, year: 2025, nom: 'BAC - Session normale 2025', prefix: 'BAC', count: 80 },
  { type: 'CEPE' as const, year: 2024, nom: 'CEPE - Session normale 2024', prefix: 'CEP', count: 40 },
  { type: 'BEPC' as const, year: 2024, nom: 'BEPC - Session normale 2024', prefix: 'BPC', count: 40 },
  { type: 'BAC' as const, year: 2024, nom: 'BAC - Session normale 2024', prefix: 'BAC', count: 40 },
]

const USERS = [
  { email: 'admin@examnation.org', password: 'Admin123!', nom: 'RAKOTO', prenom: 'Admin', role: 'SUPER_ADMIN' as const },
  { email: 'regional@examnation.org', password: 'Regional123!', nom: 'ANDRIANASOLO', prenom: 'Regional', role: 'ADMIN_REGIONAL' as const },
  { email: 'saisie@examnation.org', password: 'Saisie123!', nom: 'RASOAINA', prenom: 'Saisie', role: 'OPERATEUR_SAISIE' as const },
  { email: 'audit@examnation.org', password: 'Audit123!', nom: 'RAZAFY', prenom: 'Auditeur', role: 'AUDITEUR' as const },
]

// ---------- Helpers ----------

function rand(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function verificationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 12; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
    if (i === 3 || i === 7) code += '-'
  }
  return code
}

function decisionFor(moyenne: number) {
  if (moyenne >= 10) return 'ADMIS' as const
  if (moyenne >= 8) return 'AJOURNE' as const
  return 'NON_ADMIS' as const
}

function mentionFor(moyenne: number) {
  if (moyenne >= 16) return 'TRES_BIEN' as const
  if (moyenne >= 14) return 'BIEN' as const
  if (moyenne >= 12) return 'ASSEZ_BIEN' as const
  if (moyenne >= 10) return 'PASSABLE' as const
  return 'INSUFFISANT' as const
}

function birthYearFor(type: string, examYear: number): number {
  const age = type === 'CEPE' ? 12 : type === 'BEPC' ? 16 : 18
  return examYear - age - randInt(0, 2)
}

// ---------- Seed ----------

async function main() {
  console.log('🌱 Début du seeding ExamNation...')

  // Idempotence : si déjà seedé, on arrête
  const existingUsers = await prisma.user.count()
  if (existingUsers > 0) {
    console.log(`⚠️  ${existingUsers} utilisateur(s) déjà présent(s) — seed ignoré.`)
    console.log('   Pour réinitialiser : DELETE FROM "User"; puis relancer le seed.')
    return
  }

  // 1. Utilisateurs staff
  console.log('→ Création des utilisateurs...')
  for (const u of USERS) {
    await prisma.user.create({
      data: {
        email: u.email,
        password: await bcrypt.hash(u.password, 10),
        nom: u.nom,
        prenom: u.prenom,
        role: u.role,
        status: 'ACTIF',
      },
    })
  }

  // 2. Examens + matières
  console.log('→ Création des examens et matières...')
  const examIds: Record<string, string> = {}
  for (const examDef of EXAMS) {
    const exam = await prisma.exam.create({
      data: {
        type: examDef.type,
        session: 'NORMALE',
        year: examDef.year,
        nom: examDef.nom,
        dateDebut: new Date(`${examDef.year}-06-09`),
        dateFin: new Date(`${examDef.year}-06-20`),
        datePublication: new Date(`${examDef.year}-09-15`),
        published: true,
        moyenneAdmission: 10,
        matieres: {
          create: MATIERES[examDef.type].map((m) => ({
            nom: m.nom,
            coefficient: m.coefficient,
            ordre: m.ordre,
          })),
        },
      },
      include: { matieres: true },
    })
    examIds[`${examDef.type}_${examDef.year}`] = exam.id
    console.log(`   ✓ ${examDef.nom} (${exam.matieres.length} matières)`)
  }

  // 3. Candidats + résultats + notes
  console.log('→ Génération des candidats et résultats...')
  const allCandidats: { id: string; matricule: string }[] = []
  const allResults: { id: string; examId: string; moyenne: number }[] = []
  const allNotes: Prisma.NoteCreateManyInput[] = []

  for (const examDef of EXAMS) {
    const examId = examIds[`${examDef.type}_${examDef.year}`]
    const matieres = await prisma.matiere.findMany({ where: { examId }, orderBy: { ordre: 'asc' } })
    const totalCoeff = matieres.reduce((s, m) => s + m.coefficient, 0)

    for (let i = 1; i <= examDef.count; i++) {
      const sexe = Math.random() > 0.48 ? 'M' : 'F'
      const prenom = pick(sexe === 'M' ? PRENOMS_M : PRENOMS_F)
      const nom = pick(NOMS)
      const region = pick(REGIONS)
      const by = birthYearFor(examDef.type, examDef.year)
      const dateNaissance = new Date(by, randInt(0, 11), randInt(1, 28))
      const matricule = `${examDef.prefix}${examDef.year}${String(i).padStart(6, '0')}`

      const candidat = await prisma.candidat.create({
        data: {
          matricule,
          nom,
          prenom,
          dateNaissance,
          sexe,
          centreExamen: pick(ETABLISSEMENTS),
          region,
        },
      })
      allCandidats.push({ id: candidat.id, matricule })

      // Notes : distribution réaliste (moyenne ~10-11, écart-type raisonnable)
      const notesData = matieres.map((m) => {
        // Note de base par candidat + bruit par matière
        const base = rand(4, 17)
        const note = Math.min(20, Math.max(0, Math.round(base * 100) / 100))
        return { matiereId: m.id, valeur: note, coefficient: m.coefficient }
      })

      const totalNotes = notesData.reduce((s, n) => s + n.valeur * n.coefficient, 0)
      const moyenne = Math.round((totalNotes / totalCoeff) * 100) / 100

      const result = await prisma.result.create({
        data: {
          examId,
          candidatId: candidat.id,
          decision: decisionFor(moyenne),
          mention: mentionFor(moyenne),
          moyenne,
          codeVerification: verificationCode(),
        },
      })
      allResults.push({ id: result.id, examId, moyenne })

      for (const n of notesData) {
        allNotes.push({ resultId: result.id, matiereId: n.matiereId, valeur: n.valeur })
      }
    }

    // Attribuer les rangs pour cet examen
    const examResults = allResults.filter((r) => r.examId === examId)
      .sort((a, b) => b.moyenne - a.moyenne)
    for (let rank = 0; rank < examResults.length; rank++) {
      await prisma.result.update({
        where: { id: examResults[rank].id },
        data: { rang: rank + 1 },
      })
    }

    console.log(`   ✓ ${examDef.nom} : ${examDef.count} résultats classés`)
  }

  // Insert notes par batch
  console.log(`→ Insertion de ${allNotes.length} notes...`)
  for (let i = 0; i < allNotes.length; i += 1000) {
    await prisma.note.createMany({ data: allNotes.slice(i, i + 1000) })
  }

  // 4. Centres + Présidents + Affectations
  console.log('→ Création des centres et présidents...')
  const president = await prisma.president.create({
    data: {
      nom: 'RAKOTO',
      prenom: 'Président',
      telephone: '+261 32 00 000 01',
      email: 'president@examnation.org',
      grade: 'Inspecteur',
      region: 'Analamanga',
      statut: 'disponible',
    },
  })

  for (let i = 1; i <= 8; i++) {
    const region = REGIONS[(i - 1) % REGIONS.length]
    const typeExamen = (['CEPE', 'BEPC', 'BAC'] as const)[(i - 1) % 3]
    const centre = await prisma.centre.create({
      data: {
        numero: `CT-${String(i).padStart(3, '0')}`,
        nom: `${ETABLISSEMENTS[(i - 1) % ETABLISSEMENTS.length]} - ${region}`,
        localisation: region,
        region,
        typeExamen,
        capacite: randInt(200, 800),
        presidentId: i === 1 ? president.id : null,
        statut: 'actif',
      },
    })
    if (i === 1) {
      await prisma.affectation.create({
        data: {
          presidentId: president.id,
          centreId: centre.id,
          session: '2025-NORMALE',
          dateDebut: new Date('2025-06-01'),
        },
      })
    }
  }

  // 5. Publications (subset de régions pour la session 2025)
  console.log('→ Création des publications...')
  const exams2025 = EXAMS.filter((e) => e.year === 2025)
  for (const examDef of exams2025) {
    const examId = examIds[`${examDef.type}_${examDef.year}`]
    const examResults = allResults.filter((r) => r.examId === examId)
    const perRegion = Math.ceil(examResults.length / 4)
    for (const region of REGIONS.slice(0, 6)) {
      await prisma.publication.create({
        data: {
          examId,
          region,
          datePublication: new Date('2025-09-15'),
          heurePublication: `${randInt(8, 16)}:00`,
          statut: 'PUBLIEE',
          candidats: perRegion,
        },
      })
    }
    // Une publication programmée pour le rattrapage
    await prisma.publication.create({
      data: {
        examId,
        region: 'National',
        datePublication: new Date('2025-11-20'),
        heurePublication: '10:00',
        statut: 'PROGRAMMEE',
        candidats: 0,
      },
    })
  }

  // 6. Quelques demandes de diplôme + réclamations (basées sur les résultats 2025)
  console.log('→ Création des demandes de diplôme et réclamations...')
  const results2025 = await prisma.result.findMany({
    where: { exam: { year: 2025 }, decision: 'ADMIS' },
    include: { candidat: true, exam: true },
    take: 12,
  })

  const statutCycle = ['EN_ATTENTE', 'EN_TRAITEMENT', 'PRET', 'LIVRE'] as const
  for (let i = 0; i < results2025.length; i++) {
    const r = results2025[i]
    await prisma.demandeDiplome.create({
      data: {
        examId: r.examId,
        resultId: r.id,
        candidatId: r.candidatId,
        adresseLivraison: `${randInt(1, 200)} Rue de l'Indépendance`,
        ville: r.candidat.region || 'Antananarivo',
        codePostal: '101',
        telephone: `+261 32 ${randInt(10, 99)} ${randInt(100, 999)} ${randInt(100, 999)}`,
        documents: ['carte_identite', 'acte_naissance'],
        status: statutCycle[i % statutCycle.length],
        dateLivraison: i % statutCycle.length] === 3 ? new Date('2025-10-01') : null,
        codeSuivi: `DR-${verificationCode().replace(/-/g, '').slice(0, 4)}-${verificationCode().replace(/-/g, '').slice(0, 4)}`,
      },
    })
  }

  const someResults = await prisma.result.findMany({ take: 6, include: { candidat: true } })
  const types = ['NOTE', 'DECISION', 'DIPLOME', 'AUTRE'] as const
  const motifs = ['Contestation de note', 'Erreur de décision', 'Retard de diplôme', 'Autre demande']
  for (let i = 0; i < someResults.length; i++) {
    await prisma.reclamation.create({
      data: {
        type: types[i % types.length],
        candidatId: someResults[i].candidatId,
        motif: motifs[i % motifs.length],
        description: `Réclamation de démonstration n°${i + 1} concernant le résultat de ${someResults[i].candidat.nom}.`,
        statut: i < 2 ? 'EN_ATTENTE' : i < 4 ? 'EN_COURS' : 'RESOLUE',
        reponse: i >= 4 ? 'Votre réclamation a été examinée et traitée.' : null,
      },
    })
  }

  // 7. Logs d'audit initiaux
  const admin = await prisma.user.findUnique({ where: { email: 'admin@examnation.org' } })
  if (admin) {
    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: 'CREATE',
        entity: 'System',
        details: 'Initialisation de la base de données (seed)',
      },
    })
  }

  console.log('✅ Seed terminé avec succès !')
  console.log('')
  console.log('Comptes de démonstration :')
  for (const u of USERS) {
    console.log(`  ${u.role.padEnd(20)} ${u.email} / ${u.password}`)
  }
  console.log('')
  console.log('Matricules de test : BAC2025000001, BPC2025000001, CEP2025000001')
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
