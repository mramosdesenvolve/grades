import type { Teacher } from '../../types'
import { useApp } from '../../context/AppContext'
import { INTER_AREA_LABEL, teacherChargeReport } from '../../utils/teacherReport'
import { fmtHours } from '../../utils/format'
import { PrintGridTable } from './PrintGridTable'

function TeacherGridBlock({ teacher }: { teacher: Teacher }) {
  const { data } = useApp()
  const { intraOffGrid, interAreas } = teacherChargeReport(teacher, data.schedule)

  return (
    <div className="print-grid-item">
      <h3 className="mb-1 text-[11px] font-bold text-slate-800">
        {teacher.name}
        {teacher.isOrientador && ' · Orientador'}
        {intraOffGrid > 0 && (
          <span className="ml-1 font-medium text-slate-500">
            · Planej. intra-área: {fmtHours(intraOffGrid)}h (fora da grade)
          </span>
        )}
        {interAreas > 0 && (
          <span className="ml-1 font-medium text-slate-500">
            · {INTER_AREA_LABEL}: {fmtHours(interAreas)}h (fora da grade)
          </span>
        )}
      </h3>
      <PrintGridTable mode="teacherFull" entity={teacher} />
    </div>
  )
}

/** Exporta em PDF, um bloco por professor, a grade completa (regência + planejamento) */
export function PrintTeacherGrids({ schoolId }: { schoolId: string }) {
  const { data } = useApp()
  const schoolName = data.schools.find((s) => s.id === schoolId)?.name ?? ''
  const teachers = data.teachers
    .filter((t) => t.schoolId === schoolId)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

  return (
    <div className="print-multi-grid">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        Grade por Professor (Regência + Planejamento) — {schoolName}
      </p>
      {teachers.map((t) => (
        <TeacherGridBlock key={t.id} teacher={t} />
      ))}
      {teachers.length === 0 && <p>Nenhum professor cadastrado nesta unidade.</p>}
    </div>
  )
}
