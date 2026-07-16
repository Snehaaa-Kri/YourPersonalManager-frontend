import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { CheckCircle2, Calendar, X } from 'lucide-react'
import useStore from '../store/useStore'
import { PageHeader, Divider, Checkbox } from '../components/ui/index'
import { getPriorityColor, getTaskTypeLabel } from '../lib/utils'

export default function CompletedTasks() {
  const completedTasks = useStore((s) => s.completedTasks)
  const undoCompleteTask = useStore((s) => s.undoCompleteTask)
  const today = format(new Date(), 'yyyy-MM-dd')

  const byDate = completedTasks.reduce((acc, t) => {
    const d = t.completedAt?.slice(0, 10) || 'unknown'
    if (!acc[d]) acc[d] = []
    acc[d].push(t)
    return acc
  }, {})

  const sortedDates = Object.keys(byDate).sort((a, b) => b.localeCompare(a))

  return (
    <div style={{ padding: '24px 28px', maxWidth: 720, margin: '0 auto' }}>
      <PageHeader
        title="Completed Tasks"
        subtitle={`${completedTasks.length} tasks completed in total`}
      />

      {sortedDates.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#3a3a3a', fontSize: 15 }}>
          No completed tasks yet. Go mark some as done!
        </div>
      ) : (
        sortedDates.map((date) => (
          <div key={date} style={{ marginBottom: 24 }}>
            <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
              <Calendar size={13} style={{ color: '#4a4a4a' }} />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#4a4a4a' }}>
                {date === today ? 'Today' : format(new Date(date + 'T00:00:00'), 'EEEE, MMMM d')}
              </span>
              <span style={{ fontSize: 13, color: '#2a2a2a' }}>({byDate[date].length})</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {byDate[date].map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '9px 12px',
                    background: '#111',
                    borderRadius: 7,
                    border: '1px solid #1a1a1a',
                    opacity: 0.7,
                  }}
                >
                  <div style={{ width: 2, height: 14, borderRadius: 1, background: getPriorityColor(task.priority), flexShrink: 0 }} />
                  <CheckCircle2 size={14} style={{ color: '#34d399', flexShrink: 0 }} />
                  <span style={{ fontSize: 15, color: '#4a4a4a', textDecoration: 'line-through', flex: 1 }}>
                    {task.title}
                  </span>
                  <span style={{ fontSize: 12, color: '#2a2a2a', textTransform: 'capitalize' }}>
                    {getTaskTypeLabel(task.type)}
                  </span>
                  {date === today && (
                    <button
                      onClick={() => undoCompleteTask(task.id)}
                      style={{
                        background: 'none',
                        border: '1px solid #1e1e1e',
                        borderRadius: 4,
                        padding: '2px 8px',
                        fontSize: 13,
                        color: '#3a3a3a',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      Restore
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
