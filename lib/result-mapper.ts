// Transforme les données Prisma (Result + Candidat + Exam + Notes) vers le
// format "Result" attendu par les composants UI (lib/mock-data.ts).

type DbResult = {
  id: string
  moyenne: number
  decision: string
  mention: string | null
  rang: number | null
  codeVerification: string
  candidat: {
    matricule: string
    nom: string
    prenom: string
    dateNaissance: Date
    sexe: string
    centreExamen: string | null
    region: string | null
  }
  exam: {
    type: string
    year: number
    nom: string
  }
  notes: {
    valeur: number
    matiere: { nom: string; coefficient: number }
  }[]
  _count?: { exam?: { results?: number } }
}

const EXAM_TYPE_MAP: Record<string, string> = {
  CEPE: 'CEPE',
  BEPC: 'BEPC',
  BAC: 'BAC',
  CAP: 'CAP',
  CONCOURS: 'Concours',
}

const DECISION_MAP: Record<string, string> = {
  ADMIS: 'Admis',
  AJOURNE: 'Second Tour',
  NON_ADMIS: 'Ajourné',
}

const MENTION_MAP: Record<string, string> = {
  TRES_BIEN: 'Très Bien',
  BIEN: 'Bien',
  ASSEZ_BIEN: 'Assez Bien',
  PASSABLE: 'Passable',
  INSUFFISANT: '-',
}

function formatDateFR(date: Date): string {
  const d = String(date.getUTCDate()).padStart(2, '0')
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const y = date.getUTCFullYear()
  return `${d}/${m}/${y}`
}

export function mapResultToUI(result: DbResult, totalCandidats?: number) {
  const subjects = result.notes
    .slice()
    .sort((a, b) => a.matiere.nom.localeCompare(b.matiere.nom))
    .map((n) => ({
      name: n.matiere.nom,
      coefficient: n.matiere.coefficient,
      note: n.valeur,
      noteMax: 20,
    }))

  return {
    id: result.id,
    matricule: result.candidat.matricule,
    nom: result.candidat.nom,
    prenom: result.candidat.prenom,
    dateNaissance: formatDateFR(result.candidat.dateNaissance),
    lieuNaissance: result.candidat.region || 'Non renseigné',
    sexe: (result.candidat.sexe === 'F' ? 'F' : 'M') as 'M' | 'F',
    etablissement: result.candidat.centreExamen || 'Non renseigné',
    region: result.candidat.region || 'Non renseigné',
    examType: (EXAM_TYPE_MAP[result.exam.type] || result.exam.type) as any,
    session: result.exam.year,
    subjects,
    moyenne: result.moyenne,
    mention: (MENTION_MAP[result.mention || ''] || '-') as any,
    decision: (DECISION_MAP[result.decision] || result.decision) as any,
    rang: result.rang ?? 0,
    totalCandidats: totalCandidats ?? 0,
    codeVerification: result.codeVerification,
  }
}
