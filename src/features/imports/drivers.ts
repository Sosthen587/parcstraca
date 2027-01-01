import { canonicalPhone, isValidPhone } from '@/lib/phone'
import { clean, pick, toRecords, type Row, type RowIssue } from './sheet'

export interface DriverImport {
  line: number
  employee_no: string
  last_name: string
  first_names: string
  full_name: string
  phone: string
  qualification: string | null
}

export interface DriversParse {
  drivers: DriverImport[]
  issues: RowIssue[]
}

export function parseDrivers(rows: Row[]): DriversParse {
  const drivers: DriverImport[] = []
  const issues: RowIssue[] = []
  const phones = new Map<string, { line: number; name: string }>()
  const numbers = new Map<string, number>()

  for (const { line, cells } of toRecords(rows)) {
    const lastName = clean(pick(cells, 'nom'))
    const firstNames = clean(pick(cells, 'prenoms', 'prenom'))
    const employeeNo = clean(pick(cells, 'n', 'no', 'matricule'))
    const phone = canonicalPhone(clean(pick(cells, 'contact', 'telephone', 'tel')))
    const fullName = `${lastName} ${firstNames}`.trim()

    if (!lastName) {
      issues.push({ line, message: 'Nom manquant.' })
      continue
    }
    if (!employeeNo) {
      issues.push({ line, message: `${fullName} : numéro d’ordre (N°) manquant.` })
      continue
    }
    if (numbers.has(employeeNo)) {
      issues.push({
        line,
        message: `${fullName} : le N° ${employeeNo} est déjà utilisé ligne ${numbers.get(employeeNo)}.`,
      })
      continue
    }
    if (!isValidPhone(phone)) {
      issues.push({
        line,
        message: `${fullName} : numéro de téléphone invalide ou incomplet (« ${clean(pick(cells, 'contact', 'telephone', 'tel'))} »).`,
      })
      continue
    }
    const sameNumber = phones.get(phone)
    if (sameNumber) {
      issues.push({
        line,
        message: `${fullName} : ce numéro est déjà celui de ${sameNumber.name} (ligne ${sameNumber.line}). Chaque chauffeur doit avoir son propre numéro pour se connecter.`,
      })
      continue
    }
    numbers.set(employeeNo, line)
    phones.set(phone, { line, name: fullName })
    drivers.push({
      line,
      employee_no: employeeNo,
      last_name: lastName,
      first_names: firstNames,
      full_name: fullName,
      phone,
      qualification: clean(pick(cells, 'qualification', 'fonction')) || null,
    })
  }
  return { drivers, issues }
}
