import { Fragment } from 'react'
import { breaksFor, externalClassLabel, slotRange, timeSlotsFor } from '../../data/timeSlots'
import { WEEKDAYS } from '../../types'
import type { ClassGroup, ScheduleEntry, Shift, Teacher, WeekType } from '../../types'
import { useApp } from '../../context/AppContext'

export type PrintGridMode = 'class' | 'teacher' | 'planning' | 'teacherFull'

const WEEK_ORDER: Record<WeekType, number> = { A: 0, B: 1, AMBAS: 2 }

/**
 * Tabela de grade usada em todas as impressões: colunas de mesma largura, texto
 * sem cortes e com os intervalos da unidade.
 *
 * - class: aulas da turma
 * - teacher: regência do professor
 * - planning: planejamento/orientação, com a regência em cinza como referência
 * - teacherFull: regência + planejamento (exportação de todos os professores)
 */
export function PrintGridTable({
  mode,
  entity,
  week = 'AMBAS',
  shift,
  large = false,
}: {
  mode: PrintGridMode
  entity: ClassGroup | Teacher
  week?: WeekType
  shift?: Shift
  large?: boolean
}) {
  const { data } = useApp()
  const schoolId = entity.schoolId
  const allSlots = timeSlotsFor(schoolId)
  const slots = shift ? allSlots.filter((s) => s.shift === shift) : allSlots
  const breaks = breaksFor(schoolId)

  const own = data.schedule.filter((e) => {
    const matchesEntity = mode === 'class' ? e.classId === entity.id : e.teacherId === entity.id
    const matchesType = mode === 'class' || mode === 'teacher' ? e.type === 'aula' : true
    const matchesWeek = week === 'AMBAS' || e.week === week || e.week === 'AMBAS'
    return matchesEntity && matchesType && matchesWeek
  })

  const describe = (entry: ScheduleEntry) => {
    const comp = data.components.find((c) => c.id === entry.componentId)
    const className = data.classes.find((c) => c.id === entry.classId)?.name
    if (mode === 'class') {
      const teacher = data.teachers.find((t) => t.id === entry.teacherId)?.name
      return { title: comp?.name ?? '?', subtitle: teacher, color: comp?.color }
    }
    if (entry.type === 'orientacao') return { title: 'Orientação', subtitle: undefined, color: undefined }
    if (entry.type === 'planejamento') {
      return { title: `Planejamento · ${comp?.name ?? '?'}`, subtitle: undefined, color: comp?.color }
    }
    if (mode === 'planning') {
      return { title: `Regência · ${comp?.name ?? '?'}`, subtitle: className, color: '#64748b' }
    }
    return { title: comp?.name ?? '?', subtitle: className ?? '?', color: comp?.color }
  }

  // impressão em lote usa células mais baixas, para caber mais grades por página
  const pad = large ? 'px-1 py-0.5' : 'px-1 py-px leading-[1.15]'

  const breakRow = (text: string) => (
    <tr>
      <td
        colSpan={WEEKDAYS.length + 1}
        className={`border border-slate-300 bg-slate-100 text-center font-semibold uppercase tracking-widest text-slate-500 ${large ? 'px-1' : 'px-1 py-0 text-[6px] leading-[1.2]'}`}
      >
        {text}
      </td>
    </tr>
  )

  return (
    <table
      className={`print-grid-table w-full table-fixed border-collapse break-words ${large ? 'text-[9px]' : 'text-[7px]'}`}
    >
      <colgroup>
        <col style={{ width: '9%' }} />
        {WEEKDAYS.map((d) => (
          <col key={d} style={{ width: `${91 / WEEKDAYS.length}%` }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th className="border border-slate-300 bg-slate-100 px-1 py-0.5 text-left">Horário</th>
          {WEEKDAYS.map((d) => (
            <th key={d} className="border border-slate-300 bg-slate-100 px-1 py-0.5 text-left">
              {d}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {slots.map((slot) => {
          const range = slotRange(slot.label)
          return (
            <Fragment key={slot.id}>
              {breaks.before[slot.id] && breakRow(breaks.before[slot.id])}
              <tr>
                <td className={`border border-slate-300 align-top leading-tight ${pad}`}>
                  <span className={`font-semibold ${large ? 'block' : ''}`}>{range.start}</span>
                  <span className={`text-slate-500 ${large ? 'block' : ''}`}>
                    {large ? range.end : `–${range.end}`}
                  </span>
                </td>
                {WEEKDAYS.map((day) => {
                  const entries = own
                    .filter((e) => e.day === day && e.timeSlotId === slot.id)
                    .sort((a, b) => WEEK_ORDER[a.week] - WEEK_ORDER[b.week])
                  const external = mode === 'class' ? externalClassLabel(schoolId, slot.id) : undefined
                  return (
                    <td key={day} className={`border border-slate-300 align-top ${pad}`}>
                      {entries.length === 0 &&
                        (external ? (
                          <span className="font-medium text-slate-500">{external}</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        ))}
                      {entries.map((entry) => {
                        const { title, subtitle, color } = describe(entry)
                        return (
                          <div key={entry.id} className="leading-tight">
                            <span className="font-semibold" style={{ color }}>
                              {title}
                            </span>
                            {entry.week !== 'AMBAS' && (
                              <span className="ml-0.5 rounded bg-slate-200 px-0.5">{entry.week}</span>
                            )}
                            {subtitle && <div className="text-slate-500">{subtitle}</div>}
                          </div>
                        )
                      })}
                    </td>
                  )
                })}
              </tr>
              {breaks.after[slot.id] && breakRow(breaks.after[slot.id])}
            </Fragment>
          )
        })}
      </tbody>
    </table>
  )
}
