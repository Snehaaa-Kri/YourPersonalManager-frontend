import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, X, ChevronDown, ChevronRight, Flag, Tag,
  Calendar, StickyNote, RotateCcw, Filter, Search,
} from 'lucide-react'
import useStore from '../store/useStore'
import {
  PageHeader, Button, Input, Textarea, Select, Modal,
  Badge, EmptyState, Checkbox, Divider,
} from '../components/ui/index'
import { getPriorityColor, getTaskTypeColor, getTaskTypeLabel } from '../lib/utils'
import { format } from 'date-fns'

const TASK_TYPES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'longterm', label: 'Long Term' },
  { value: 'someday', label: 'Someday' },
]

const PRIORITIES = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

const TYPE_TABS = ['all', 'daily', 'weekly', 'monthly', 'longterm', 'someday']

export default function Tasks() {
  const tasks = useStore((s) => s.tasks)
  const completedTasks = useStore((s) => s.completedTasks)
  const addTask = useStore((s) => s.addTask)
  const updateTask = useStore((s) => s.updateTask)
  const completeTask = useStore((s) => s.completeTask)
  const undoCompleteTask = useStore((s) => s.undoCompleteTask)
  const deleteTask = useStore((s) => s.deleteTask)

  const [activeTab, setActiveTab] = useState('daily')
  const [addOpen, setAddOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [undoStack, setUndoStack] = useState([]) // { id, timer }
  const [completingIds, setCompletingIds] = useState(new Set())
  const [expandedTasks, setExpandedTasks] = useState(new Set())

  // Today's completed
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayCompleted = completedTasks.filter((t) => t.completedAt?.slice(0, 10) === today)
  const [showCompleted, setShowCompleted] = useState(false)

  const filtered = tasks.filter((t) => {
    const typeMatch = activeTab === 'all' || t.type === activeTab
    const searchMatch = !search || t.title.toLowerCase().includes(search.toLowerCase())
    return typeMatch && searchMatch
  })

  const handleComplete = (id) => {
    setCompletingIds((prev) => new Set([...prev, id]))
    setTimeout(() => {
      completeTask(id)
      setCompletingIds((prev) => {
        const n = new Set(prev)
        n.delete(id)
        return n
      })

      // Undo
      const timer = setTimeout(() => {
        setUndoStack((prev) => prev.filter((u) => u.id !== id))
      }, 5000)
      setUndoStack((prev) => [...prev, { id, timer }])
    }, 350)
  }

  const handleUndo = (id) => {
    const entry = undoStack.find((u) => u.id === id)
    if (entry) clearTimeout(entry.timer)
    setUndoStack((prev) => prev.filter((u) => u.id !== id))
    undoCompleteTask(id)
  }

  const toggleExpand = (id) => {
    setExpandedTasks((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: 760, margin: '0 auto' }}>
      <PageHeader
        title="Tasks"
        subtitle="Focused on what matters today"
        actions={
          <div className="flex items-center gap-2">
            <div style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#4a4a4a' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                style={{
                  background: '#141414',
                  border: '1px solid #2a2a2a',
                  borderRadius: 7,
                  padding: '6px 10px 6px 28px',
                  fontSize: 14,
                  color: '#e8e8e6',
                  outline: 'none',
                  width: 180,
                }}
              />
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus size={13} />}
              onClick={() => setAddOpen(true)}
            >
              Add Task
            </Button>
          </div>
        }
      />

      {/* Type Tabs */}
      <div
        className="flex items-center gap-1"
        style={{
          marginBottom: 20,
          background: '#111',
          border: '1px solid #1e1e1e',
          borderRadius: 8,
          padding: 3,
          width: 'fit-content',
        }}
      >
        {TYPE_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '5px 12px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 500,
              fontFamily: 'inherit',
              background: activeTab === tab ? '#1f1f1f' : 'transparent',
              color: activeTab === tab ? '#e8e8e6' : '#4a4a4a',
              transition: 'all 0.15s',
              textTransform: 'capitalize',
            }}
          >
            {tab === 'longterm' ? 'Long Term' : tab === 'all' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab !== 'all' && (
              <span
                style={{
                  marginLeft: 5,
                  fontSize: 12,
                  color: activeTab === tab ? getTaskTypeColor(tab) : '#3a3a3a',
                }}
              >
                {tasks.filter((t) => t.type === tab).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <AnimatePresence>
          {filtered.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="No tasks here"
              description={`Add a ${activeTab === 'all' ? '' : activeTab + ' '}task to get started`}
              action={
                <Button variant="default" size="sm" icon={<Plus size={12} />} onClick={() => setAddOpen(true)}>
                  Add Task
                </Button>
              }
            />
          ) : (
            filtered.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                completing={completingIds.has(task.id)}
                expanded={expandedTasks.has(task.id)}
                onComplete={() => handleComplete(task.id)}
                onToggleExpand={() => toggleExpand(task.id)}
                onDelete={() => deleteTask(task.id)}
                onUpdate={(updates) => updateTask(task.id, updates)}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Completed Today */}
      {todayCompleted.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <button
            onClick={() => setShowCompleted((s) => !s)}
            className="flex items-center gap-2"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' }}
          >
            {showCompleted ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            Completed today ({todayCompleted.length})
          </button>
          <AnimatePresence>
            {showCompleted && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden', marginTop: 8 }}
              >
                {todayCompleted.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3"
                    style={{
                      padding: '8px 12px',
                      background: '#111',
                      borderRadius: 7,
                      marginBottom: 3,
                      opacity: 0.6,
                    }}
                  >
                    <Checkbox checked={true} onChange={() => {}} />
                    <span style={{ fontSize: 15, color: '#4a4a4a', textDecoration: 'line-through' }}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Undo Toasts */}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          zIndex: 100,
        }}
      >
        <AnimatePresence>
          {undoStack.map(({ id }) => {
            const task = completedTasks.find((t) => t.id === id)
            if (!task) return null
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-center gap-3"
                style={{
                  background: '#1f1f1f',
                  border: '1px solid #2a2a2a',
                  borderRadius: 8,
                  padding: '10px 14px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  minWidth: 260,
                }}
              >
                <span style={{ fontSize: 15, color: '#a0a0a0', flex: 1 }}>
                  Completed: <span style={{ color: '#e8e8e6' }}>{task.title}</span>
                </span>
                <button
                  onClick={() => handleUndo(id)}
                  style={{
                    background: 'none',
                    border: '1px solid #2a2a2a',
                    borderRadius: 5,
                    padding: '3px 10px',
                    fontSize: 14,
                    color: '#34d399',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <RotateCcw size={11} /> Undo
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {addOpen && <AddTaskModal onClose={() => setAddOpen(false)} defaultType={activeTab === 'all' ? 'daily' : activeTab} />}
      </AnimatePresence>
    </div>
  )
}

function TaskRow({ task, completing, expanded, onComplete, onToggleExpand, onDelete, onUpdate }) {
  const priorityColor = getPriorityColor(task.priority)
  const typeColor = getTaskTypeColor(task.type)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: completing ? 0 : 1, x: completing ? 8 : 0, scale: completing ? 0.98 : 1 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.3 }}
      style={{ overflow: 'hidden' }}
    >
      <div
        style={{
          background: '#141414',
          border: '1px solid #1e1e1e',
          borderRadius: 8,
          padding: '10px 12px',
          transition: 'border-color 0.15s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#2a2a2a')}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#1e1e1e')}
      >
        <div className="flex items-center gap-3">
          <div
            style={{ width: 2, height: 16, borderRadius: 1, background: priorityColor, flexShrink: 0 }}
          />
          <Checkbox checked={false} onChange={onComplete} />
          <div className="flex-1 min-w-0">
            <p style={{ fontSize: 15, color: '#d8d8d4', fontWeight: 500, lineHeight: 1.3 }}>
              {task.title}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              style={{
                fontSize: 12,
                color: typeColor,
                background: `${typeColor}12`,
                padding: '2px 6px',
                borderRadius: 4,
                fontWeight: 500,
                textTransform: 'capitalize',
              }}
            >
              {getTaskTypeLabel(task.type)}
            </span>
            {task.deadline && (
              <span style={{ fontSize: 12, color: '#3a3a3a' }}>{task.deadline}</span>
            )}
            <button
              onClick={onToggleExpand}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 2 }}
            >
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            <button
              onClick={onDelete}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 2 }}
            >
              <X size={13} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginTop: 10, paddingLeft: 34 }}
            >
              {task.notes && (
                <p style={{ fontSize: 14, color: '#4a4a4a', marginBottom: 8 }}>{task.notes}</p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={task.priority}
                  onChange={(e) => onUpdate({ priority: e.target.value })}
                  style={{
                    background: '#111',
                    border: '1px solid #1e1e1e',
                    borderRadius: 5,
                    fontSize: 13,
                    color: getPriorityColor(task.priority),
                    padding: '3px 6px',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value} style={{ background: '#111', color: '#e8e8e6' }}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={task.deadline || ''}
                  onChange={(e) => onUpdate({ deadline: e.target.value })}
                  style={{
                    background: '#111',
                    border: '1px solid #1e1e1e',
                    borderRadius: 5,
                    fontSize: 13,
                    color: '#4a4a4a',
                    padding: '3px 6px',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function AddTaskModal({ onClose, defaultType }) {
  const addTask = useStore((s) => s.addTask)
  const [form, setForm] = useState({
    title: '',
    type: defaultType || 'daily',
    priority: 'medium',
    deadline: '',
    notes: '',
    tags: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    addTask({
      title: form.title.trim(),
      type: form.type,
      priority: form.priority,
      deadline: form.deadline || null,
      notes: form.notes,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
    onClose()
  }

  return (
    <Modal open onClose={onClose} title="Add Task">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Task title..."
          autoFocus
        />
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Type</label>
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={TASK_TYPES}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Priority</label>
            <Select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={PRIORITIES}
              style={{ width: '100%' }}
            />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Deadline</label>
          <Input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
          />
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Notes</label>
          <Textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Any notes..."
            rows={2}
          />
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Tags (comma separated)</label>
          <Input
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="dsa, intern, study..."
          />
        </div>
        <div className="flex gap-2 justify-end" style={{ marginTop: 4 }}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">Add Task</Button>
        </div>
      </form>
    </Modal>
  )
}
