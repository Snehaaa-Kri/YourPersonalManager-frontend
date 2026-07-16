import { useState } from 'react'
import { format } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, TrendingUp, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import useStore from '../store/useStore'
import {
  PageHeader, Button, Input, Textarea, Modal,
  EmptyState, Badge,
} from '../components/ui/index'

export default function ImprovementLog() {
  const improvements = useStore((s) => s.improvements)
  const addImprovement = useStore((s) => s.addImprovement)
  const deleteImprovement = useStore((s) => s.deleteImprovement)
  const updateImprovement = useStore((s) => s.updateImprovement)

  const [addOpen, setAddOpen] = useState(false)
  const [expandedIds, setExpandedIds] = useState(new Set())
  const [filter, setFilter] = useState('all')

  // Find recurring mistakes
  const mistakeCounts = {}
  improvements.forEach((i) => {
    const key = i.mistake?.toLowerCase().trim()
    if (key) mistakeCounts[key] = (mistakeCounts[key] || 0) + 1
  })
  const recurring = Object.entries(mistakeCounts)
    .filter(([, count]) => count > 1)
    .sort(([, a], [, b]) => b - a)

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  const sorted = [...improvements].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <div style={{ padding: '24px 28px', maxWidth: 760, margin: '0 auto' }}>
      <PageHeader
        title="Improvement Log"
        subtitle="Learn from every mistake, grow every day"
        actions={
          <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setAddOpen(true)}>
            Log Entry
          </Button>
        }
      />

      {/* Recurring mistakes */}
      {recurring.length > 0 && (
        <div
          style={{
            background: 'rgba(251,191,36,0.04)',
            border: '1px solid rgba(251,191,36,0.12)',
            borderRadius: 10,
            padding: '14px 16px',
            marginBottom: 24,
          }}
        >
          <p style={{ fontSize: 14, fontWeight: 600, color: '#fbbf24', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ⚠ Recurring Patterns
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {recurring.slice(0, 5).map(([mistake, count]) => (
              <div key={mistake} className="flex items-center justify-between">
                <span style={{ fontSize: 15, color: '#a0a0a0' }}>{mistake}</span>
                <span
                  style={{
                    fontSize: 13,
                    color: '#fbbf24',
                    background: 'rgba(251,191,36,0.1)',
                    padding: '2px 8px',
                    borderRadius: 4,
                    fontWeight: 600,
                  }}
                >
                  {count}×
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log entries */}
      {sorted.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="No improvement entries yet"
          description="Log your mistakes and learnings to grow consistently"
          action={<Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>Add Entry</Button>}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {sorted.map((item) => (
            <ImprovementCard
              key={item.id}
              item={item}
              expanded={expandedIds.has(item.id)}
              onToggle={() => toggleExpand(item.id)}
              onDelete={() => deleteImprovement(item.id)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {addOpen && <AddImprovementModal onClose={() => setAddOpen(false)} />}
      </AnimatePresence>
    </div>
  )
}

function ImprovementCard({ item, expanded, onToggle, onDelete }) {
  return (
    <div
      style={{
        background: '#141414',
        border: '1px solid #1e1e1e',
        borderRadius: 9,
        padding: '12px 14px',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#f87171',
            flexShrink: 0,
            marginTop: 6,
          }}
        />
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 15, fontWeight: 500, color: '#d8d8d4', marginBottom: 2 }}>
            {item.mistake}
          </p>
          <p style={{ fontSize: 13, color: '#3a3a3a' }}>
            {format(new Date(item.createdAt), 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggle}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 3 }}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <button
            onClick={onDelete}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 3 }}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', marginTop: 10, paddingLeft: 14 }}
          >
            {item.reason && (
              <div style={{ marginBottom: 8 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#3a3a3a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                  Why it happened
                </p>
                <p style={{ fontSize: 15, color: '#6b6b6b' }}>{item.reason}</p>
              </div>
            )}
            {item.betterAction && (
              <div style={{ marginBottom: 8 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#34d39960', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                  Better action
                </p>
                <p style={{ fontSize: 15, color: '#6b6b6b' }}>{item.betterAction}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function AddImprovementModal({ onClose }) {
  const addImprovement = useStore((s) => s.addImprovement)
  const [form, setForm] = useState({ mistake: '', reason: '', betterAction: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.mistake.trim()) return
    addImprovement(form)
    onClose()
  }

  return (
    <Modal open onClose={onClose} title="Log Improvement">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ fontSize: 13, color: '#f87171', marginBottom: 4, display: 'block', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            What went wrong
          </label>
          <Input
            value={form.mistake}
            onChange={(e) => setForm({ ...form, mistake: e.target.value })}
            placeholder="Describe the mistake..."
            autoFocus
          />
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Why it happened
          </label>
          <Textarea
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Root cause..."
            rows={2}
          />
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#34d399', marginBottom: 4, display: 'block', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Better action next time
          </label>
          <Textarea
            value={form.betterAction}
            onChange={(e) => setForm({ ...form, betterAction: e.target.value })}
            placeholder="What will you do differently..."
            rows={2}
          />
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">Log It</Button>
        </div>
      </form>
    </Modal>
  )
}
