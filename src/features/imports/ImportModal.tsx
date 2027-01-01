import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, TriangleAlert } from 'lucide-react'
import { Modal } from '@/components/Modal'
import type { RunResult } from './apply'
import type { Row, RowIssue } from './sheet'

export interface Prepared {
  summary: string[]
  issues: RowIssue[]
  count: number
  run: () => Promise<RunResult>
}

interface ImportModalProps {
  title: string
  eyebrow: string
  hint: string
  prepare: (rows: Row[]) => Promise<Prepared>
  onTemplate: () => void
  onClose: () => void
  onDone: () => void
}

type Step =
  | { name: 'pick' }
  | { name: 'reading' }
  | { name: 'preview'; prepared: Prepared }
  | { name: 'running' }
  | { name: 'done'; result: RunResult }

export function ImportModal({
  title,
  eyebrow,
  hint,
  prepare,
  onTemplate,
  onClose,
  onDone,
}: ImportModalProps) {
  const [step, setStep] = useState<Step>({ name: 'pick' })
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  const readFile = async (file: File) => {
    setStep({ name: 'reading' })
    setError(null)
    try {
      const { default: readXlsxFile } = await import('read-excel-file/browser')
      const sheets = await readXlsxFile(file)
      const rows = (sheets[0]?.data ?? []) as Row[]
      if (rows.length < 2) throw new Error('empty')
      setStep({ name: 'preview', prepared: await prepare(rows) })
    } catch {
      setError('Fichier illisible. Utilisez un fichier Excel (.xlsx) avec une ligne d’en-têtes.')
      setStep({ name: 'pick' })
    }
  }

  const run = async (prepared: Prepared) => {
    setStep({ name: 'running' })
    const result = await prepared.run()
    setStep({ name: 'done', result })
    onDone()
  }

  return (
    <Modal title={title} eyebrow={eyebrow} onClose={onClose}>
      <div className="import-body">
        {(step.name === 'pick' || step.name === 'reading') && (
          <>
            <p className="modal-explanation">{hint}</p>
            <input
              ref={input}
              type="file"
              accept=".xlsx"
              hidden
              onChange={(event) => event.target.files?.[0] && void readFile(event.target.files[0])}
            />
            <button
              className="primary-button"
              disabled={step.name === 'reading'}
              onClick={() => input.current?.click()}
            >
              <FileSpreadsheet size={19} />{' '}
              {step.name === 'reading' ? 'Lecture du fichier…' : 'Choisir un fichier Excel'}
            </button>
            <button className="text-button" onClick={onTemplate}>
              <Download size={15} /> Télécharger le modèle
            </button>
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}
          </>
        )}
        {step.name === 'preview' && (
          <>
            <ul className="import-summary">
              {step.prepared.summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <Issues issues={step.prepared.issues} />
            <button
              className="primary-button"
              disabled={step.prepared.count === 0}
              onClick={() => void run(step.prepared)}
            >
              Importer {step.prepared.count} ligne{step.prepared.count > 1 ? 's' : ''}
            </button>
            <button className="text-button" onClick={() => setStep({ name: 'pick' })}>
              Choisir un autre fichier
            </button>
          </>
        )}
        {step.name === 'running' && (
          <p className="modal-explanation">Import en cours, ne fermez pas cette fenêtre…</p>
        )}
        {step.name === 'done' && (
          <>
            <p>
              <strong>{step.result.done}</strong> ligne{step.result.done > 1 ? 's' : ''} importée
              {step.result.done > 1 ? 's' : ''}.
            </p>
            <Issues issues={step.result.failures} />
            <button className="primary-button" onClick={onClose}>
              Terminer
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}

function Issues({ issues }: { issues: RowIssue[] }) {
  if (issues.length === 0) return null
  return (
    <div className="import-issues" role="status">
      <strong>
        <TriangleAlert size={16} /> {issues.length} ligne{issues.length > 1 ? 's' : ''} à corriger (non
        importée{issues.length > 1 ? 's' : ''})
      </strong>
      <ul>
        {issues.slice(0, 40).map((issue) => (
          <li key={`${issue.line}-${issue.message}`}>
            Ligne {issue.line} : {issue.message}
          </li>
        ))}
      </ul>
      {issues.length > 40 && <p>… et {issues.length - 40} autres.</p>}
    </div>
  )
}
