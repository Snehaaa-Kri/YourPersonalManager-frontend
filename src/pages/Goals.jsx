import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Target, Star, ChevronDown, ChevronRight, Trash2, CheckCircle2 } from 'lucide-react'
import useStore from '../store/useStore'
import {
  PageHeader, Button, Input, Textarea, Select, Modal,
  Card, Badge, ProgressBar, EmptyState, Divider,
} from '../components/ui/index'

const GOAL_TYPES = [
  { value: 'focus', label: 'Focus Goal (Current)' },
  { value: 'shortterm', label: 'Short Term (< 3 months)' },
  { value: 'longterm', label: 'Long Term (> 3 months)' },
]

export default function Goals() {
  const goals = useStore((s) => s.goals)
  const focusGoal = useStore((s) => s.focusGoal)
  const addGoal = useStore((s) => s.addGoal)
  const updateGoal = useStore((s) => s.updateGoal)
  const deleteGoal = useStore((s) => s.deleteGoal)
  const setFocusGoal = useStore((s) => s.setFocusGoal)
  const addMilestone = useStore((s) => s.addMilestone)
  const toggleMilestone = useStore((s) => s.toggleMilestone)

  const [addOpen, setAddOpen] = useState(false)
  const [expandedGoals, setExpandedGoals] = useState(new Set())
  const [addMilestoneFor, setAddMilestoneFor] = useState(null)
  const [milestoneText, setMilestoneText] = useState('')

  const activeGoals = goals.filter((g) => g.status !== 'completed')
  const focusGoalObj = goals.find((g) => g.id === focusGoal?.id)
  const shortTermGoals = activeGoals.filter((g) => g.type === 'shortterm')
  const longTermGoals = activeGoals.filter((g) => g.type === 'longterm')
  const completedGoals = goals.filter((g) => g.status === 'completed')

  const toggleExpand = (id) => {
    setExpandedGoals((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  const handleAddMilestone = (goalId) => {
    if (!milestoneText.trim()) return
    addMilestone(goalId, { text: milestoneText.trim() })
    setMilestoneText('')
    setAddMilestoneFor(null)
  }

  const handleSetFocus = (goal) => {
    setFocusGoal(goal)
    updateGoal(goal.id, { type: 'focus' })
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: 760, margin: '0 auto' }}>
      <PageHeader
        title="Goals"
        subtitle="Where you're headed"
        actions={
          <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setAddOpen(true)}>
            Add Goal
          </Button>
        }
      />

      {/* Current Focus */}
      <section style={{ marginBottom: 28 }}>
        <SectionLabel icon={<Target size={13} style={{ color: '#34d399' }} />} label="Current Focus" />
        {focusGoalObj ? (
          <GoalCard
            goal={focusGoalObj}
            isFocus
            expanded={expandedGoals.has(focusGoalObj.id)}
            onToggleExpand={() => toggleExpand(focusGoalObj.id)}
            onUpdate={(u) => updateGoal(focusGoalObj.id, u)}
            onDelete={() => deleteGoal(focusGoalObj.id)}
            onToggleMilestone={(mId) => toggleMilestone(focusGoalObj.id, mId)}
            onStartMilestone={() => setAddMilestoneFor(focusGoalObj.id)}
            addingMilestone={addMilestoneFor === focusGoalObj.id}
            milestoneText={milestoneText}
            onMilestoneTextChange={setMilestoneText}
            onAddMilestone={() => handleAddMilestone(focusGoalObj.id)}
            onCancelMilestone={() => setAddMilestoneFor(null)}
          />
        ) : (
          <div
            style={{
              border: '1px dashed #2a2a2a',
              borderRadius: 10,
              padding: '24px',
              textAlign: 'center',
            }}
          >
            <Target size={20} style={{ color: '#2a2a2a', margin: '0 auto 8px' }} />
            <p style={{ fontSize: 15, color: '#3a3a3a' }}>
              No focus goal set. Add a goal and mark it as your focus.
            </p>
          </div>
        )}
      </section>

      {/* Short Term */}
      {shortTermGoals.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <SectionLabel icon={<Star size={13} style={{ color: '#fbbf24' }} />} label="Short Term" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {shortTermGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                expanded={expandedGoals.has(goal.id)}
                onToggleExpand={() => toggleExpand(goal.id)}
                onUpdate={(u) => updateGoal(goal.id, u)}
                onDelete={() => deleteGoal(goal.id)}
                onSetFocus={() => handleSetFocus(goal)}
                onToggleMilestone={(mId) => toggleMilestone(goal.id, mId)}
                onStartMilestone={() => setAddMilestoneFor(goal.id)}
                addingMilestone={addMilestoneFor === goal.id}
                milestoneText={milestoneText}
                onMilestoneTextChange={setMilestoneText}
                onAddMilestone={() => handleAddMilestone(goal.id)}
                onCancelMilestone={() => setAddMilestoneFor(null)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Long Term */}
      {longTermGoals.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <SectionLabel icon={<Star size={13} style={{ color: '#a78bfa' }} />} label="Long Term" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {longTermGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                expanded={expandedGoals.has(goal.id)}
                onToggleExpand={() => toggleExpand(goal.id)}
                onUpdate={(u) => updateGoal(goal.id, u)}
                onDelete={() => deleteGoal(goal.id)}
                onSetFocus={() => handleSetFocus(goal)}
                onToggleMilestone={(mId) => toggleMilestone(goal.id, mId)}
                onStartMilestone={() => setAddMilestoneFor(goal.id)}
                addingMilestone={addMilestoneFor === goal.id}
                milestoneText={milestoneText}
                onMilestoneTextChange={setMilestoneText}
                onAddMilestone={() => handleAddMilestone(goal.id)}
                onCancelMilestone={() => setAddMilestoneFor(null)}
              />
            ))}
          </div>
        </section>
      )}

      {activeGoals.length === 0 && (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Set your goals and start working towards them"
          action={<Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>Add Goal</Button>}
        />
      )}

      {/* Completed */}
      {completedGoals.length > 0 && (
        <section>
          <Divider label={`Completed (${completedGoals.length})`} />
          <div style={{ opacity: 0.5 }}>
            {completedGoals.map((g) => (
              <div
                key={g.id}
                className="flex items-center gap-3"
                style={{ padding: '8px 12px', background: '#111', borderRadius: 7, marginBottom: 4 }}
              >
                <CheckCircle2 size={14} style={{ color: '#34d399' }} />
                <span style={{ fontSize: 15, color: '#4a4a4a', textDecoration: 'line-through', flex: 1 }}>{g.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <AnimatePresence>
        {addOpen && <AddGoalModal onClose={() => setAddOpen(false)} />}
      </AnimatePresence>
    </div>
  )
}

function SectionLabel({ icon, label }) {
  return (
    <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
      {icon}
      <span style={{ fontSize: 13, fontWeight: 600, color: '#4a4a4a', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </span>
    </div>
  )
}

function GoalCard({
  goal, isFocus, expanded, onToggleExpand, onUpdate, onDelete, onSetFocus,
  onToggleMilestone, onStartMilestone, addingMilestone,
  milestoneText, onMilestoneTextChange, onAddMilestone, onCancelMilestone,
}) {
  const accentColor = isFocus ? '#34d399' : goal.type === 'shortterm' ? '#fbbf24' : '#a78bfa'

  return (
    <div
      style={{
        background: '#141414',
        border: `1px solid ${isFocus ? '#1e2e22' : '#1e1e1e'}`,
        borderRadius: 10,
        padding: '14px 16px',
        borderLeft: isFocus ? `3px solid #34d399` : '1px solid #1e1e1e',
      }}
    >
      <div className="flex items-start gap-3">
        <div style={{ flex: 1 }}>
          <div className="flex items-center gap-2" style={{ marginBottom: 6 }}>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e6' }}>{goal.title}</p>
            {isFocus && (
              <span style={{ fontSize: 12, color: '#34d399', background: 'rgba(52,211,153,0.1)', padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>
                FOCUS
              </span>
            )}
          </div>
          {goal.description && (
            <p style={{ fontSize: 14, color: '#4a4a4a', marginBottom: 8 }}>{goal.description}</p>
          )}
          <div style={{ marginBottom: 8 }}>
            <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
              <span style={{ fontSize: 13, color: '#3a3a3a' }}>Progress</span>
              <span style={{ fontSize: 13, color: accentColor, fontWeight: 600 }}>{goal.progress}%</span>
            </div>
            <ProgressBar value={goal.progress} color={accentColor} height={3} />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={goal.progress}
            onChange={(e) => onUpdate({ progress: Number(e.target.value) })}
            style={{ width: '100%', accentColor, marginBottom: 4, cursor: 'pointer' }}
          />
        </div>
        <div className="flex items-center gap-1" style={{ flexShrink: 0 }}>
          {onSetFocus && !isFocus && (
            <button
              onClick={onSetFocus}
              title="Set as focus goal"
              style={{
                background: 'none',
                border: '1px solid #2a2a2a',
                borderRadius: 5,
                padding: '3px 8px',
                fontSize: 13,
                color: '#4a4a4a',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Set focus
            </button>
          )}
          <button
            onClick={onToggleExpand}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 4 }}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <button
            onClick={onDelete}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 4 }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', marginTop: 12 }}
          >
            {/* Milestones */}
            <div>
              <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: '#3a3a3a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Milestones
                </span>
                <button
                  onClick={onStartMilestone}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#34d399', fontFamily: 'inherit' }}
                >
                  + Add
                </button>
              </div>
              {goal.milestones?.length === 0 && (
                <p style={{ fontSize: 13, color: '#2a2a2a', textAlign: 'center', padding: '8px 0' }}>
                  No milestones yet
                </p>
              )}
              {goal.milestones?.map((m) => (
                <div key={m.id} className="flex items-center gap-2" style={{ marginBottom: 4 }}>
                  <input
                    type="checkbox"
                    checked={m.done}
                    onChange={() => onToggleMilestone(m.id)}
                    style={{ accentColor: '#34d399', cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: 14, color: m.done ? '#3a3a3a' : '#a0a0a0', textDecoration: m.done ? 'line-through' : 'none' }}>
                    {m.text}
                  </span>
                </div>
              ))}
              {addingMilestone && (
                <div className="flex items-center gap-2" style={{ marginTop: 6 }}>
                  <input
                    autoFocus
                    value={milestoneText}
                    onChange={(e) => onMilestoneTextChange(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') onAddMilestone(); if (e.key === 'Escape') onCancelMilestone() }}
                    placeholder="Milestone text..."
                    style={{
                      flex: 1,
                      background: '#111',
                      border: '1px solid #2a2a2a',
                      borderRadius: 5,
                      padding: '5px 8px',
                      fontSize: 14,
                      color: '#e8e8e6',
                      outline: 'none',
                      fontFamily: 'inherit',
                    }}
                  />
                  <button
                    onClick={onAddMilestone}
                    style={{
                      background: '#34d399',
                      border: 'none',
                      borderRadius: 5,
                      padding: '5px 10px',
                      fontSize: 14,
                      color: '#0c0c0c',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontWeight: 600,
                    }}
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div style={{ marginTop: 10 }}>
              <button
                onClick={() => onUpdate({ status: 'completed' })}
                style={{
                  background: 'none',
                  border: '1px solid #1e1e1e',
                  borderRadius: 5,
                  padding: '4px 10px',
                  fontSize: 13,
                  color: '#34d399',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Mark as Completed
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function AddGoalModal({ onClose }) {
  const addGoal = useStore((s) => s.addGoal)
  const setFocusGoal = useStore((s) => s.setFocusGoal)
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'shortterm',
    deadline: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const goal = {
      title: form.title.trim(),
      description: form.description,
      type: form.type,
      deadline: form.deadline || null,
    }
    addGoal(goal)
    onClose()
  }

  return (
    <Modal open onClose={onClose} title="Add Goal">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Goal title..."
          autoFocus
        />
        <Textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Why does this matter to you?"
          rows={2}
        />
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Type</label>
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={GOAL_TYPES}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Target Date</label>
            <Input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>
        </div>
        <div className="flex gap-2 justify-end" style={{ marginTop: 4 }}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">Add Goal</Button>
        </div>
      </form>
    </Modal>
  )
}
