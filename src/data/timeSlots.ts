import type { TimeSlot } from '../types'
import { TIME_SLOTS } from './seed'

/** unidades com horários próprios; as demais usam TIME_SLOTS */
const SLOTS_BY_SCHOOL: Record<string, TimeSlot[]> = {
  eseds: [
    { id: 'm1', shift: 'Matutino', order: 1, label: '07h30' },
    { id: 'm2', shift: 'Matutino', order: 2, label: '08h20' },
    { id: 'm3', shift: 'Matutino', order: 3, label: '09h30' },
    { id: 'm4', shift: 'Matutino', order: 4, label: '10h20' },
    { id: 'm5', shift: 'Matutino', order: 5, label: '11h20' },
    { id: 'm6', shift: 'Matutino', order: 6, label: '12h10' },
    { id: 'v1', shift: 'Vespertino', order: 1, label: '13h10' },
    { id: 'v2', shift: 'Vespertino', order: 2, label: '14h00' },
    { id: 'v3', shift: 'Vespertino', order: 3, label: '14h50' },
    { id: 'v4', shift: 'Vespertino', order: 4, label: '15h40' },
    { id: 'v5', shift: 'Vespertino', order: 5, label: '16h30' },
    { id: 'v6', shift: 'Vespertino', order: 6, label: '17h20' },
  ],
}

export const timeSlotsFor = (schoolId: string): TimeSlot[] => SLOTS_BY_SCHOOL[schoolId] ?? TIME_SLOTS

/** cada tempo dura 50 min; o rótulo guarda só o início ("07h15") */
export function slotRange(label: string) {
  const [h, m] = label.split('h').map(Number)
  const end = h * 60 + m + 50
  const pad = (n: number) => String(n).padStart(2, '0')
  return { start: label, end: `${pad(Math.floor(end / 60))}h${pad(end % 60)}` }
}

interface Breaks {
  before: Record<string, string>
  after: Record<string, string>
}

const DEFAULT_BREAKS: Breaks = {
  before: {},
  after: { m3: 'Intervalo · 09h45 – 10h15', v3: 'Recreio · 15h30 – 16h00' },
}

const BREAKS_BY_SCHOOL: Record<string, Breaks> = {
  eseds: {
    before: { m1: 'Café da manhã' },
    after: {
      m2: 'Colação · 09h10 – 09h30',
      m4: 'Transição · 11h10 – 11h20',
      m6: 'Almoço · 13h00 – 13h10',
    },
  },
}

export const breaksFor = (schoolId: string): Breaks => BREAKS_BY_SCHOOL[schoolId] ?? DEFAULT_BREAKS

/**
 * Tempo de turma ofertado por instituição parceira (sem professor nosso e sem
 * contar carga): rótulo exibido na célula vazia da grade da turma.
 */
export const externalClassLabel = (schoolId: string, slotId: string): string | undefined =>
  schoolId === 'eseds' && slotId.startsWith('m') ? 'BNCC · SESC' : undefined
