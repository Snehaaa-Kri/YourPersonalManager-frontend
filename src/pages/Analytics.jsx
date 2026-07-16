import { format, subDays, eachDayOfInterval } from 'date-fns'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import useStore from '../store/useStore'
import { PageHeader, StatCard } from '../components/ui/index'
import { CheckSquare, BookOpen, Heart, Clock, TrendingUp, Target } from 'lucide-react'
import { calcPlannerAccuracy } from '../lib/utils'

const CHART_STYLE = { fontSize: 13, fill: '#4a4a4a' }

export default function Analytics() {
  const tasks = useStore((s) => s.tasks)
  const completedTasks = useStore((s) => s.completedTasks)
  const planner = useStore((s) => s.planner)
  const journals = useStore((s) => s.journals)
  const gratitude = useStore((s) => s.gratitude)
  const goals = useStore((s) => s.goals)

  const today = new Date()
  const last7 = eachDayOfInterval({ start: subDays(today, 6), end: today })
  const last7Strs = last7.map((d) => format(d, 'yyyy-MM-dd'))

  // Task completion per day
  const taskData = last7Strs.map((d) => ({
    day: format(new Date(d + 'T12:00:00'), 'EEE'),
    completed: completedTasks.filter((t) => t.completedAt?.slice(0, 10) === d).length,
    added: tasks.filter((t) => t.createdAt?.slice(0, 10) === d).length,
  }))

  // Planner accuracy per day
  const plannerData = last7Strs.map((d) => ({
    day: format(new Date(d + 'T12:00:00'), 'EEE'),
    accuracy: calcPlannerAccuracy(planner[d] || []),
    blocks: (planner[d] || []).length,
  }))

  // Streaks
  let journalStreak = 0
  let gratStreak = 0
  for (let i = 0; i < 30; i++) {
    const d = format(subDays(today, i), 'yyyy-MM-dd')
    if (journals[d]) journalStreak++
    else if (i > 0) break
  }
  for (let i = 0; i < 30; i++) {
    const d = format(subDays(today, i), 'yyyy-MM-dd')
    if (gratitude[d]?.entries?.filter(Boolean).length === 5) gratStreak++
    else if (i > 0) break
  }

  // Goals summary
  const activeGoals = goals.filter((g) => g.status !== 'completed')
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const avgGoalProgress = activeGoals.length
    ? Math.round(activeGoals.reduce((sum, g) => sum + (g.progress || 0), 0) / activeGoals.length)
    : 0

  // Task types breakdown
  const typeBreakdown = ['daily', 'weekly', 'monthly', 'longterm', 'someday'].map((type) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: [...tasks, ...completedTasks].filter((t) => t.type === type).length,
  })).filter((d) => d.value > 0)

  const PIE_COLORS = ['#34d399', '#fbbf24', '#a78bfa', '#f87171', '#6b6b6b']

  const todayCompleted = completedTasks.filter((t) => t.completedAt?.slice(0, 10) === format(today, 'yyyy-MM-dd')).length
  const totalCompleted = completedTasks.length

  return (
    <div style={{ padding: '24px 28px', maxWidth: 900, margin: '0 auto' }}>
      <PageHeader title="Analytics" subtitle="Your productivity at a glance" />

      {/* Stat Cards */}
      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 28 }}
      >
        <StatCard
          label="Today Completed"
          value={todayCompleted}
          icon={CheckSquare}
          color="#34d399"
          sub={`${totalCompleted} all time`}
        />
        <StatCard
          label="Journal Streak"
          value={`${journalStreak}d`}
          icon={BookOpen}
          color="#a78bfa"
          sub={journalStreak > 0 ? 'Keep it going!' : 'Start writing'}
        />
        <StatCard
          label="Gratitude Streak"
          value={`${gratStreak}d`}
          icon={Heart}
          color="#f87171"
          sub={gratStreak > 0 ? 'Staying positive' : 'Practice daily'}
        />
        <StatCard
          label="Active Goals"
          value={activeGoals.length}
          icon={Target}
          color="#fbbf24"
          sub={`${completedGoals.length} completed`}
        />
        <StatCard
          label="Avg Goal Progress"
          value={`${avgGoalProgress}%`}
          icon={TrendingUp}
          color="#34d399"
          sub="across active goals"
        />
        <StatCard
          label="Active Tasks"
          value={tasks.length}
          icon={CheckSquare}
          color="#6b6b6b"
          sub={`${totalCompleted} done`}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 20 }}>
        {/* Task completion bar */}
        <ChartCard title="Task Completion (Last 7 Days)">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={taskData} barSize={12}>
              <XAxis dataKey="day" tick={CHART_STYLE} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: 8, fontSize: 14 }}
                labelStyle={{ color: '#6b6b6b' }}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              />
              <Bar dataKey="completed" fill="#34d399" radius={[3, 3, 0, 0]} name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Planner accuracy line */}
        <ChartCard title="Planner Accuracy (Last 7 Days)">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={plannerData}>
              <XAxis dataKey="day" tick={CHART_STYLE} axisLine={false} tickLine={false} />
              <YAxis tick={CHART_STYLE} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: 8, fontSize: 14 }}
                cursor={{ stroke: '#2a2a2a' }}
              />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#a78bfa"
                strokeWidth={2}
                dot={{ fill: '#a78bfa', r: 3 }}
                name="Accuracy %"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Task Breakdown */}
      {typeBreakdown.length > 0 && (
        <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1.5fr' }}>
          <ChartCard title="Task Type Breakdown">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={typeBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {typeBreakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: 8, fontSize: 14 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 }}>
              {typeBreakdown.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1">
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i] }} />
                  <span style={{ fontSize: 13, color: '#4a4a4a' }}>{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </ChartCard>

          {/* Weekly summary */}
          <ChartCard title="Weekly Activity">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
              {last7Strs.map((d, i) => {
                const dayCompleted = completedTasks.filter((t) => t.completedAt?.slice(0, 10) === d).length
                const hasJournal = !!journals[d]
                const hasGrat = gratitude[d]?.entries?.filter(Boolean).length === 5
                const plannerAcc = calcPlannerAccuracy(planner[d] || [])
                return (
                  <div key={d} className="flex items-center gap-3">
                    <span style={{ fontSize: 13, color: '#4a4a4a', width: 30 }}>
                      {format(new Date(d + 'T12:00:00'), 'EEE')}
                    </span>
                    <div className="flex items-center gap-2" style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: '#34d399' }}>{dayCompleted}✓</div>
                      <div
                        title="Journal"
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 2,
                          background: hasJournal ? '#a78bfa' : '#1e1e1e',
                        }}
                      />
                      <div
                        title="Gratitude"
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 2,
                          background: hasGrat ? '#f87171' : '#1e1e1e',
                        }}
                      />
                      <div style={{ flex: 1, height: 4, background: '#1a1a1a', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ width: `${plannerAcc}%`, height: '100%', background: '#fbbf24', borderRadius: 2 }} />
                      </div>
                      <span style={{ fontSize: 12, color: '#3a3a3a', width: 32 }}>{plannerAcc}%</span>
                    </div>
                  </div>
                )
              })}
              <div className="flex items-center gap-4" style={{ marginTop: 6 }}>
                {[
                  { color: '#a78bfa', label: 'Journal' },
                  { color: '#f87171', label: 'Gratitude' },
                  { color: '#fbbf24', label: 'Planner' },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-1">
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: l.color }} />
                    <span style={{ fontSize: 12, color: '#3a3a3a' }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>
        </div>
      )}
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <div
      style={{
        background: '#141414',
        border: '1px solid #1e1e1e',
        borderRadius: 10,
        padding: '16px',
      }}
    >
      <p style={{ fontSize: 14, fontWeight: 600, color: '#4a4a4a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
        {title}
      </p>
      {children}
    </div>
  )
}
