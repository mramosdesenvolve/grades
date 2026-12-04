import type { ScheduleEntry, Teacher } from '../types'
import { entryWeight } from './conflicts'

/** unidades que registram "Planejamento inter-áreas + projetos + formação" */
const INTER_AREA_SCHOOLS = ['piedade', 'eseds']
export const INTER_AREA_LABEL = 'Planej. inter-áreas + projetos + formação'
export const hasInterArea = (schoolId: string) => INTER_AREA_SCHOOLS.includes(schoolId)

export interface TeacherChargeReport {
  regencia: number
  /** inclui `intraOffGrid` */
  planejamento: number
  /** parte do planejamento intra-área registrada no cadastro, sem horário na grade */
  intraOffGrid: number
  /** 0 nas unidades que não usam a categoria */
  interAreas: number
  demanda2027: number
  saldo: number
  planejamentoLabel: string
}

function sumWeights(entries: ScheduleEntry[]): number {
  return entries.reduce((sum, e) => sum + entryWeight(e), 0)
}

/**
 * Calcula a carga de um professor para a nova grade (2027) e compara com o
 * que já está contratado (2026). Um tempo que só ocorre na Semana A (ou só
 * na B) se repete a cada 15 dias e conta como 0,5 aula/semana em média; um
 * tempo "Ambas" conta como 1.
 *
 * Professor Orientador: acumula regência de 1-2 turmas (FTP + Projeto de Ano
 * Letivo) e o restante até `orientadorTargetHours` é planejamento/orientação
 * administrativa — não precisa estar concretamente alocado na grade.
 */
export function teacherChargeReport(t: Teacher, schedule: ScheduleEntry[]): TeacherChargeReport {
  const regencia = sumWeights(schedule.filter((e) => e.teacherId === t.id && e.type === 'aula'))
  // registrada no cadastro (não vem da grade), mas conta na demanda e no saldo
  const interAreas = hasInterArea(t.schoolId) ? t.interAreaHours : 0
  const intraOffGrid = hasInterArea(t.schoolId) ? t.intraAreaOffGridHours : 0

  if (t.isOrientador) {
    // horas de planejamento/orientação já lançadas na grade ou no cadastro
    const concreteOther =
      intraOffGrid +
      sumWeights(
        schedule.filter(
          (e) => e.teacherId === t.id && (e.type === 'planejamento' || e.type === 'orientacao'),
        ),
      )
    // o restante até o total-alvo é carga administrativa presumida (não
    // precisa estar detalhada na grade célula a célula)
    const adminGap = Math.max(0, t.orientadorTargetHours - regencia - concreteOther)
    const planejamento = concreteOther + adminGap
    const demanda2027 = Math.max(regencia + concreteOther, t.orientadorTargetHours) + interAreas
    return {
      regencia,
      planejamento,
      intraOffGrid,
      interAreas,
      demanda2027,
      saldo: demanda2027 - t.contractedHours2026,
      planejamentoLabel: 'Planejamento e Orientação',
    }
  }

  const planejamento =
    intraOffGrid +
    sumWeights(schedule.filter((e) => e.teacherId === t.id && e.type === 'planejamento'))
  const demanda2027 = regencia + planejamento + interAreas
  return {
    regencia,
    planejamento,
    intraOffGrid,
    interAreas,
    demanda2027,
    saldo: demanda2027 - t.contractedHours2026,
    planejamentoLabel: 'Planejamento',
  }
}
