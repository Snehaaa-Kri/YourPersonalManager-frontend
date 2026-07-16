import { useState } from 'react'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import {
  CheckCircle2, Target, Calendar, BookOpen, Heart,
  Clock, Flame, Zap, ArrowRight, TrendingUp, Star,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import useStore from '../store/useStore'
import {
  getGreeting, getDailyQuote, calcPlannerAccuracy,
  getPriorityColor, formatTime,
} from '../lib/utils'
import { ProgressBar, Badge } from '../components/ui/index'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }

export default function Dashboard() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const tasks = useStore((s) => s.tasks)
  const completedTasks = useStore((s) => s.completedTasks)
  const goals = useStore((s) => s.goals)
  const focusGoal = useStore((s) => s.focusGoal)
  const planner = useStore((s) => s.planner)
  const journals = useStore((s) => s.journals)
  const gratitude = useStore((s) => s.gratitude)

  const todayTasks = tasks.filter((t) => t.type === 'daily' || t.type === 'weekly')
  const todayTop3 = todayTasks.slice(0, 3)
  const todayBlocks = planner[today] || []
  const todayCompletedTasks = completedTasks.filter((t) => {
    const d = t.completedAt?.slice(0, 10)
    return d === today
  })

  const plannerAccuracy = calcPlannerAccuracy(todayBlocks)
  const hasJournal = !!journals[today]
  const hasGratitude = !!(gratitude[today]?.entries?.filter(Boolean).length)

  const hour = new Date().getHours()
  const greeting = getGreeting()
  const quote = getDailyQuote()

  const totalTodayTasks = todayTasks.length + todayCompletedTasks.filter((t) => t.type === 'daily' || t.type === 'weekly').length
  const taskProgress = totalTodayTasks ? Math.round((todayCompletedTasks.length / totalTodayTasks) * 100) : 0

  return (
    <div style={{ padding: '24px 28px', maxWidth: 900, margin: '0 auto' }}>
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ marginBottom: 32 }}
      >
        <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
          <span style={{ fontSize: 15, color: '#34d399', fontWeight: 500 }}>
            {format(new Date(), 'EEEE, MMMM d')}
          </span>
          <div className="pulse-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399' }} />
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 700, color: '#e8e8e6', letterSpacing: '-0.02em' }}>
          {greeting}, Sneha 👋
        </h1>
        <p style={{ fontSize: 15, color: '#4a4a4a', marginTop: 6, fontStyle: 'italic' }}>
          "{quote}"
        </p>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4"
        style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 24 }}
      >
        {/* Today's Progress */}
        <motion.div variants={item}>
          <DashCard
            title="Today's Progress"
            icon={<Zap size={14} style={{ color: '#fbbf24' }} />}
            action={<Link to="/tasks" style={{ fontSize: 13, color: '#34d399', textDecoration: 'none' }}>View all →</Link>}
          >
            <div style={{ marginBottom: 12 }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 14, color: '#6b6b6b' }}>Tasks</span>
                <span style={{ fontSize: 14, color: '#e8e8e6', fontWeight: 600 }}>
                  {todayCompletedTasks.length}/{totalTodayTasks}
                </span>
              </div>
              <ProgressBar value={taskProgress} color="#34d399" />
            </div>
            <div>
              <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 14, color: '#6b6b6b' }}>Planner</span>
                <span style={{ fontSize: 14, color: '#e8e8e6', fontWeight: 600 }}>
                  {plannerAccuracy}%
                </span>
              </div>
              <ProgressBar value={plannerAccuracy} color="#a78bfa" />
            </div>
          </DashCard>
        </motion.div>

        {/* Focus Goal */}
        <motion.div variants={item}>
          <DashCard
            title="Current Focus"
            icon={<Target size={14} style={{ color: '#34d399' }} />}
            action={<Link to="/goals" style={{ fontSize: 13, color: '#34d399', textDecoration: 'none' }}>Manage →</Link>}
          >
            {focusGoal ? (
              <div>
                <p style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e6', marginBottom: 8 }}>
                  {focusGoal.title}
                </p>
                <ProgressBar value={focusGoal.progress || 0} color="#34d399" height={3} />
                <div className="flex items-center justify-between" style={{ marginTop: 6 }}>
                  <span style={{ fontSize: 13, color: '#4a4a4a' }}>{focusGoal.progress || 0}% complete</span>
                  {focusGoal.deadline && (
                    <span style={{ fontSize: 13, color: '#4a4a4a' }}>Due {focusGoal.deadline}</span>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <p style={{ fontSize: 14, color: '#3a3a3a', marginBottom: 8 }}>No focus goal set</p>
                <Link
                  to="/goals"
                  style={{ fontSize: 14, color: '#34d399', textDecoration: 'none', fontWeight: 500 }}
                >
                  Set your focus goal →
                </Link>
              </div>
            )}
          </DashCard>
        </motion.div>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4"
        style={{ gridTemplateColumns: '1.4fr 1fr', marginBottom: 24 }}
      >
        {/* Top 3 Tasks */}
        <motion.div variants={item}>
          <DashCard
            title="Top 3 for Today"
            icon={<CheckCircle2 size={14} style={{ color: '#34d399' }} />}
            action={<Link to="/tasks" style={{ fontSize: 13, color: '#34d399', textDecoration: 'none' }}>All tasks →</Link>}
          >
            {todayTop3.length === 0 ? (
              <p style={{ fontSize: 14, color: '#3a3a3a', textAlign: 'center', padding: '16px 0' }}>
                No tasks yet — add some in Tasks
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {todayTop3.map((task, i) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3"
                    style={{
                      padding: '8px 10px',
                      background: '#111',
                      borderRadius: 7,
                      border: '1px solid #1e1e1e',
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: '#1a1a1a',
                        border: '1px solid #2a2a2a',
                        fontSize: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#4a4a4a',
                        flexShrink: 0,
                        fontWeight: 700,
                      }}
                    >
                      {i + 1}
                    </span>
                    <div
                      style={{ width: 3, height: 16, borderRadius: 2, background: getPriorityColor(task.priority), flexShrink: 0 }}
                    />
                    <span style={{ fontSize: 15, color: '#d0d0cc', flex: 1 }}>{task.title}</span>
                    <span style={{ fontSize: 12, color: '#3a3a3a', textTransform: 'capitalize' }}>
                      {task.type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </DashCard>
        </motion.div>

        {/* Status Cards */}
        <motion.div variants={item} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <StatusPill
            icon={<BookOpen size={13} />}
            label="Journal"
            done={hasJournal}
            link="/journal"
            doneText="Written today"
            pendingText="Not yet written"
          />
          <StatusPill
            icon={<Heart size={13} />}
            label="Gratitude"
            done={hasGratitude}
            link="/gratitude"
            doneText="5 entries done"
            pendingText="Add gratitude"
          />
          <StatusPill
            icon={<Calendar size={13} />}
            label="Planner"
            done={todayBlocks.length > 0}
            link="/planner"
            doneText={`${todayBlocks.length} time blocks`}
            pendingText="Plan your day"
          />
        </motion.div>
      </motion.div>

      {/* Today's Schedule Preview */}
      {todayBlocks.length > 0 && (
        <motion.div variants={item} initial="hidden" animate="show" style={{ marginBottom: 24 }}>
          <DashCard
            title="Today's Schedule"
            icon={<Clock size={14} style={{ color: '#a78bfa' }} />}
            action={<Link to="/planner" style={{ fontSize: 13, color: '#34d399', textDecoration: 'none' }}>Full planner →</Link>}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {todayBlocks.slice(0, 5).map((block) => {
                const colors = {
                  planned: '#6b6b6b',
                  'in-progress': '#fbbf24',
                  completed: '#34d399',
                  missed: '#f87171',
                  partial: '#f59e0b',
                  skipped: '#a78bfa',
                  delayed: '#6b6b6b',
                }
                const c = colors[block.status] || '#6b6b6b'
                return (
                  <div
                    key={block.id}
                    className="flex items-center gap-3"
                    style={{
                      padding: '6px 10px',
                      background: '#111',
                      borderRadius: 6,
                      border: '1px solid #1e1e1e',
                      borderLeft: `3px solid ${c}`,
                    }}
                  >
                    <div style={{ flex: '0 0 80px' }}>
                      <p style={{ fontSize: 13, color: '#4a4a4a' }}>
                        {formatTime(block.startTime)} – {formatTime(block.endTime)}
                      </p>
                    </div>
                    <p style={{ fontSize: 15, color: '#d0d0cc', flex: 1 }}>{block.title}</p>
                    <span
                      style={{
                        fontSize: 12,
                        color: c,
                        textTransform: 'capitalize',
                        background: `${c}12`,
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {block.status}
                    </span>
                  </div>
                )
              })}
            </div>
          </DashCard>
        </motion.div>
      )}

      {/* Completed today */}
      {todayCompletedTasks.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <DashCard
            title={`Today's Wins (${todayCompletedTasks.length})`}
            icon={<Star size={14} style={{ color: '#fbbf24' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {todayCompletedTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3"
                  style={{ padding: '5px 0' }}
                >
                  <CheckCircle2 size={14} style={{ color: '#34d399', flexShrink: 0 }} />
                  <span style={{ fontSize: 15, color: '#4a4a4a', textDecoration: 'line-through' }}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          </DashCard>
        </motion.div>
      )}
    </div>
  )
}

function DashCard({ title, icon, action, children }) {
  return (
    <div
      style={{
        background: '#141414',
        border: '1px solid #1e1e1e',
        borderRadius: 10,
        padding: '16px',
        height: '100%',
      }}
    >
      <div className="flex items-center justify-between" style={{ marginBottom: 14 }}>
        <div className="flex items-center gap-2">
          {icon}
          <span style={{ fontSize: 14, fontWeight: 600, color: '#6b6b6b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {title}
          </span>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

function StatusPill({ icon, label, done, link, doneText, pendingText }) {
  return (
    <Link
      to={link}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 14px',
        background: '#141414',
        border: `1px solid ${done ? '#1e2e22' : '#1e1e1e'}`,
        borderRadius: 10,
        textDecoration: 'none',
        transition: 'border-color 0.15s',
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          background: done ? 'rgba(52,211,153,0.08)' : '#1a1a1a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: done ? '#34d399' : '#3a3a3a',
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 14, fontWeight: 500, color: done ? '#e8e8e6' : '#4a4a4a' }}>{label}</p>
        <p style={{ fontSize: 13, color: done ? '#34d399' : '#3a3a3a' }}>
          {done ? doneText : pendingText}
        </p>
      </div>
      <ArrowRight size={13} style={{ color: '#2a2a2a' }} />
    </Link>
  )
}
