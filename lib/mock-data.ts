export type ExamType = "CEPE" | "BEPC" | "BAC" | "CAP" | "Concours"

export type Decision = "Admis" | "Ajourné"

export type Mention = "Passable" | "Assez Bien" | "Bien" | "Très Bien" | "Excellent" | "-"

export interface Subject {
  name: string
  coefficient: number
  note: number
  noteMax: number
}

export interface Result {
  id: string
  matricule: string
  nom: string
  prenom: string
  dateNaissance: string
  lieuNaissance: string
  sexe: "M" | "F"
  etablissement: string
  region: string
  examType: ExamType
  session: number
  subjects: Subject[]
  moyenne: number
  mention: Mention
  decision: Decision
  rang: number
  totalCandidats: number
  codeVerification: string
}

export interface DiplomaRequest {
  id: string
  matricule: string
  nom: string
  prenom: string
  examType: ExamType
  session: number
  status: "En attente" | "En traitement" | "Prêt" | "Livré"
  dateRequest: string
  dateReady?: string
}

export interface RegionalStats {
  region: string
  candidats: number
  admis: number
  tauxReussite: number
  moyenneGenerale: number
}

export interface ExamStats {
  examType: ExamType
  session: number
  totalCandidats: number
  totalAdmis: number
  tauxReussite: number
  tauxFilles: number
  tauxGarcons: number
  mentionTresBien: number
  mentionBien: number
  mentionAssezBien: number
  mentionPassable: number
  regionales: RegionalStats[]
  evolutionAnnuelle: { year: number; taux: number }[]
  matieresFaibles: { matiere: string; moyenne: number }[]
}

function getMention(moyenne: number): Mention {
  if (moyenne >= 18) return "Excellent"
  if (moyenne >= 16) return "Très Bien"
  if (moyenne >= 14) return "Bien"
  if (moyenne >= 12) return "Assez Bien"
  if (moyenne >= 10) return "Passable"
  return "-"
}

function getDecision(moyenne: number): Decision {
  return moyenne >= 10 ? "Admis" : "Ajourné"
}

const regions = [
  "Analamanga", "Vakinankaratra", "Itasy", "Bongolava",
  "Haute Matsiatra", "Amoron'i Mania", "Vatovavy-Fitovinany",
  "Atsimo-Atsinanana", "Atsinanana", "Analanjirofo",
  "Alaotra-Mangoro", "Boeny", "Sofia", "Betsiboka",
  "Melaky", "Atsimo-Andrefana", "Androy", "Anosy",
  "Menabe", "Diana", "Sava", "Ihorombe"
]

const etablissements = [
  "Lycée Gallieni Antananarivo", "Lycée Jules Ferry Tamatave",
  "Lycée Philibert Tsiranana Majunga", "Collège Saint-Michel",
  "Lycée Moderne Ampefiloha", "CEG Ambohidratrimo",
  "CEG Antsirabe Centre", "Lycée Technique Alarobia",
  "CEG Fianarantsoa I", "Lycée Andohalo",
  "CEG Manjakandriana", "Lycée Jean Joseph Rabearivelo"
]

const prenomsMasculins = ["Jean", "Pierre", "Rado", "Hery", "Andry", "Nomena", "Feno", "Lova", "Tojo", "Sitraka"]
const prenomsFeminins = ["Marie", "Noro", "Lalaina", "Voahirana", "Fenosoa", "Mialy", "Hasina", "Rindra", "Onja", "Fanilo"]
const noms = ["RAKOTOARISOA", "ANDRIANAIVO", "RAZAFINDRABE", "RASOANAIVO", "RANDRIAMAMPIONONA", "RAHARISON", "RAJAONARIVELO", "RATSIMBAZAFY", "ANDRIANTSOA", "RAVELOMANANA"]

const subjectsBEPC = [
  { name: "Mathematiques", coefficient: 4, noteMax: 20 },
  { name: "Francais", coefficient: 3, noteMax: 20 },
  { name: "Malagasy", coefficient: 2, noteMax: 20 },
  { name: "Sciences Physiques", coefficient: 3, noteMax: 20 },
  { name: "Sciences Naturelles", coefficient: 2, noteMax: 20 },
  { name: "Histoire-Geographie", coefficient: 2, noteMax: 20 },
  { name: "Anglais", coefficient: 2, noteMax: 20 },
  { name: "EPS", coefficient: 1, noteMax: 20 },
]

const subjectsBAC = [
  { name: "Mathematiques", coefficient: 5, noteMax: 20 },
  { name: "Philosophie", coefficient: 3, noteMax: 20 },
  { name: "Francais", coefficient: 3, noteMax: 20 },
  { name: "Malagasy", coefficient: 2, noteMax: 20 },
  { name: "Sciences Physiques", coefficient: 4, noteMax: 20 },
  { name: "Sciences Naturelles", coefficient: 3, noteMax: 20 },
  { name: "Histoire-Geographie", coefficient: 2, noteMax: 20 },
  { name: "Anglais", coefficient: 2, noteMax: 20 },
  { name: "EPS", coefficient: 1, noteMax: 20 },
]

const subjectsCEPE = [
  { name: "Mathematiques", coefficient: 3, noteMax: 20 },
  { name: "Francais", coefficient: 3, noteMax: 20 },
  { name: "Malagasy", coefficient: 2, noteMax: 20 },
  { name: "Sciences", coefficient: 2, noteMax: 20 },
  { name: "Histoire-Geographie", coefficient: 1, noteMax: 20 },
  { name: "Dictee", coefficient: 2, noteMax: 20 },
]

function getSubjectTemplate(examType: ExamType) {
  if (examType === "BAC") return subjectsBAC
  if (examType === "BEPC") return subjectsBEPC
  return subjectsCEPE
}

function generateNote(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100
}

function generateMatricule(examType: ExamType, session: number, index: number): string {
  const prefix = examType === "BAC" ? "BAC" : examType === "BEPC" ? "BPC" : examType === "CEPE" ? "CEP" : "CON"
  return `${prefix}${session}${String(index).padStart(6, "0")}`
}

function generateVerificationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 12; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
    if (i === 3 || i === 7) code += "-"
  }
  return code
}

function generateResults(examType: ExamType, session: number, count: number): Result[] {
  const results: Result[] = []
  const template = getSubjectTemplate(examType)

  for (let i = 1; i <= count; i++) {
    const sexe = Math.random() > 0.48 ? "M" : "F" as "M" | "F"
    const prenoms = sexe === "M" ? prenomsMasculins : prenomsFeminins

    const subjects = template.map(s => ({
      ...s,
      note: generateNote(3, 19),
    }))

    const totalCoeff = subjects.reduce((sum, s) => sum + s.coefficient, 0)
    const totalNotes = subjects.reduce((sum, s) => sum + s.note * s.coefficient, 0)
    const moyenne = Math.round((totalNotes / totalCoeff) * 100) / 100

    results.push({
      id: `${examType}-${session}-${i}`,
      matricule: generateMatricule(examType, session, i),
      nom: noms[Math.floor(Math.random() * noms.length)],
      prenom: prenoms[Math.floor(Math.random() * prenoms.length)],
      dateNaissance: `${Math.floor(Math.random() * 28) + 1}/${Math.floor(Math.random() * 12) + 1}/${session - (examType === "CEPE" ? 12 : examType === "BEPC" ? 16 : 18)}`,
      lieuNaissance: regions[Math.floor(Math.random() * regions.length)],
      sexe,
      etablissement: etablissements[Math.floor(Math.random() * etablissements.length)],
      region: regions[Math.floor(Math.random() * regions.length)],
      examType,
      session,
      subjects,
      moyenne,
      mention: getMention(moyenne),
      decision: getDecision(moyenne),
      rang: 0,
      totalCandidats: count,
      codeVerification: generateVerificationCode(),
    })
  }

  results.sort((a, b) => b.moyenne - a.moyenne)
  results.forEach((r, idx) => { r.rang = idx + 1 })

  return results
}

// Generate mock results
export const mockResults: Result[] = [
  ...generateResults("BAC", 2025, 80),
  ...generateResults("BEPC", 2025, 80),
  ...generateResults("CEPE", 2025, 80),
  ...generateResults("BAC", 2024, 40),
  ...generateResults("BEPC", 2024, 40),
  ...generateResults("CEPE", 2024, 40),
]

export function findResultByMatricule(matricule: string): Result | undefined {
  return mockResults.find(r => r.matricule.toLowerCase() === matricule.toLowerCase())
}

export function findResultByVerificationCode(code: string): Result | undefined {
  return mockResults.find(r => r.codeVerification === code)
}

export function getResultsByExam(examType: ExamType, session: number): Result[] {
  return mockResults.filter(r => r.examType === examType && r.session === session)
}

// Stats
function generateRegionalStats(examType: ExamType, session: number): RegionalStats[] {
  const results = getResultsByExam(examType, session)
  return regions.slice(0, 10).map(region => {
    const regionResults = results.filter(r => r.region === region)
    const admis = regionResults.filter(r => r.decision === "Admis").length
    const candidats = regionResults.length || Math.floor(Math.random() * 500) + 100
    return {
      region,
      candidats: candidats || 1,
      admis: admis || Math.floor(candidats * (0.4 + Math.random() * 0.4)),
      tauxReussite: candidats > 0 ? Math.round((admis / candidats) * 10000) / 100 : Math.round((40 + Math.random() * 40) * 100) / 100,
      moyenneGenerale: Math.round((8 + Math.random() * 5) * 100) / 100,
    }
  })
}

export function getExamStats(examType: ExamType, session: number): ExamStats {
  const results = getResultsByExam(examType, session)
  const admis = results.filter(r => r.decision === "Admis")
  const filles = results.filter(r => r.sexe === "F")
  const fillesAdmises = filles.filter(r => r.decision === "Admis")
  const garcons = results.filter(r => r.sexe === "M")
  const garconsAdmis = garcons.filter(r => r.decision === "Admis")

  return {
    examType,
    session,
    totalCandidats: results.length,
    totalAdmis: admis.length,
    tauxReussite: results.length > 0 ? Math.round((admis.length / results.length) * 10000) / 100 : 0,
    tauxFilles: filles.length > 0 ? Math.round((fillesAdmises.length / filles.length) * 10000) / 100 : 0,
    tauxGarcons: garcons.length > 0 ? Math.round((garconsAdmis.length / garcons.length) * 10000) / 100 : 0,
    mentionTresBien: admis.filter(r => r.mention === "Très Bien" || r.mention === "Excellent").length,
    mentionBien: admis.filter(r => r.mention === "Bien").length,
    mentionAssezBien: admis.filter(r => r.mention === "Assez Bien").length,
    mentionPassable: admis.filter(r => r.mention === "Passable").length,
    regionales: generateRegionalStats(examType, session),
    evolutionAnnuelle: [
      { year: 2020, taux: 35 + Math.random() * 20 },
      { year: 2021, taux: 38 + Math.random() * 20 },
      { year: 2022, taux: 40 + Math.random() * 20 },
      { year: 2023, taux: 42 + Math.random() * 20 },
      { year: 2024, taux: 45 + Math.random() * 20 },
      { year: 2025, taux: results.length > 0 ? Math.round((admis.length / results.length) * 100) : 50 },
    ].map(e => ({ ...e, taux: Math.round(e.taux * 100) / 100 })),
    matieresFaibles: [
      { matiere: "Mathematiques", moyenne: 8.5 + Math.random() * 3 },
      { matiere: "Sciences Physiques", moyenne: 9 + Math.random() * 3 },
      { matiere: "Francais", moyenne: 9.5 + Math.random() * 3 },
      { matiere: "Anglais", moyenne: 8 + Math.random() * 3 },
      { matiere: "Philosophie", moyenne: 9.2 + Math.random() * 3 },
    ].map(m => ({ ...m, moyenne: Math.round(m.moyenne * 100) / 100 })),
  }
}

// Diploma requests
export const mockDiplomaRequests: DiplomaRequest[] = [
  { id: "DR001", matricule: "BAC2025000001", nom: "RAKOTOARISOA", prenom: "Jean", examType: "BAC", session: 2025, status: "En attente", dateRequest: "2025-09-15" },
  { id: "DR002", matricule: "BPC2025000003", nom: "RAZAFINDRABE", prenom: "Marie", examType: "BEPC", session: 2025, status: "En traitement", dateRequest: "2025-09-10" },
  { id: "DR003", matricule: "BAC2025000005", nom: "ANDRIANAIVO", prenom: "Rado", examType: "BAC", session: 2025, status: "Prêt", dateRequest: "2025-08-20", dateReady: "2025-10-01" },
  { id: "DR004", matricule: "CEP2025000002", nom: "RASOANAIVO", prenom: "Noro", examType: "CEPE", session: 2025, status: "Livré", dateRequest: "2025-08-01", dateReady: "2025-09-15" },
  { id: "DR005", matricule: "BAC2024000010", nom: "RAHARISON", prenom: "Hery", examType: "BAC", session: 2024, status: "En attente", dateRequest: "2025-10-05" },
]
