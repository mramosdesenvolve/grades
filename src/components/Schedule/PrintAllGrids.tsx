import type { ClassGroup } from '../../types'
import { useApp } from '../../context/AppContext'
import { PrintGridTable } from './PrintGridTable'

function ClassGridBlock({ classGroup }: { classGroup: ClassGroup }) {
  return (
    <div className="print-grid-item">
      <h3 className="mb-1 text-[11px] font-bold text-slate-800">
        {classGroup.name} · {classGroup.shift}
      </h3>
      <PrintGridTable mode="class" entity={classGroup} shift={classGroup.shift} />
    </div>
  )
}

export function PrintAllGrids({ schoolId }: { schoolId: string }) {
  const { data } = useApp()
  const schoolName = data.schools.find((s) => s.id === schoolId)?.name ?? ''
  const classes = data.classes.filter((c) => c.schoolId === schoolId)

  // sem quebra forçada: cada página recebe quantas grades inteiras couberem
  return (
    <div className="print-multi-grid">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        Grade de Horários — {schoolName}
      </p>
      {classes.map((c) => (
        <ClassGridBlock key={c.id} classGroup={c} />
      ))}
      {classes.length === 0 && <p>Nenhuma turma cadastrada nesta unidade.</p>}
    </div>
  )
}
