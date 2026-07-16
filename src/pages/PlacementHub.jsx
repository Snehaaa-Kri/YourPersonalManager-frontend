import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Building2, Code2, BookOpen, Mic, FileText, ClipboardList, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import useStore from '../store/useStore'
import { PageHeader, Button, Input, Select, Modal, Badge, EmptyState, ProgressBar } from '../components/ui/index'

const TABS = ['Companies', 'DSA', 'CS Subjects', 'Mock Interviews', 'OA Tracker']

const DSA_TOPICS = [
  'Arrays', 'Strings', 'Linked List', 'Stack & Queue', 'Trees', 'Binary Search',
  'Recursion', 'Backtracking', 'Dynamic Programming', 'Graphs', 'Heaps',
  'Greedy', 'Sliding Window', 'Two Pointers', 'Trie', 'Segment Tree'
]

const CS_SUBJECTS = {
  OS: ['Process & Threads', 'CPU Scheduling', 'Memory Management', 'Virtual Memory', 'File Systems', 'Deadlocks', 'IPC', 'Synchronization'],
  DBMS: ['ER Model', 'Normalization', 'SQL', 'Transactions', 'Indexing', 'Joins', 'ACID Properties', 'NoSQL'],
  CN: ['OSI Model', 'TCP/IP', 'HTTP/HTTPS', 'DNS', 'Routing', 'Congestion Control', 'Sockets', 'CDN'],
  OOP: ['Classes & Objects', 'Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction', 'Design Patterns', 'SOLID Principles'],
}

const STATUS_COLORS = {
  'Not Applied': '#4a4a4a',
  'Applied': '#fbbf24',
  'OA': '#a78bfa',
  'Interview': '#34d399',
  'Offer': '#34d399',
  'Rejected': '#f87171',
}

export default function PlacementHub() {
  const companies = useStore(s => s.companies)
  const addCompany = useStore(s => s.addCompany)
  const updateCompany = useStore(s => s.updateCompany)
  const deleteCompany = useStore(s => s.deleteCompany)
  const dsaProblems = useStore(s => s.dsaProblems)
  const addDsaProblem = useStore(s => s.addDsaProblem)
  const toggleDsaProblem = useStore(s => s.toggleDsaProblem)
  const csSubjects = useStore(s => s.csSubjects)
  const initCsTopics = useStore(s => s.initCsTopics)
  const toggleCsSubjectTopic = useStore(s => s.toggleCsSubjectTopic)
  const mockInterviews = useStore(s => s.mockInterviews)
  const addMockInterview = useStore(s => s.addMockInterview)
  const oaAttempts = useStore(s => s.oaAttempts)
  const addOaAttempt = useStore(s => s.addOaAttempt)
  const updateOaAttempt = useStore(s => s.updateOaAttempt)

  const [tab, setTab] = useState('Companies')
  const [modal, setModal] = useState(null)

  // Init CS topics if empty
  Object.keys(CS_SUBJECTS).forEach(subj => {
    if (!csSubjects[subj] || csSubjects[subj].length === 0) {
      initCsTopics(subj, CS_SUBJECTS[subj].map(t => ({ id: t, text: t, done: false })))
    }
  })

  const solved = dsaProblems.filter(p => p.solved).length

  return (
    <div style={{ padding: '24px 28px', maxWidth: 900, margin: '0 auto' }}>
      <PageHeader
        title="Placement Hub"
        subtitle="Your campus recruitment command center"
        actions={
          <div className="flex items-center gap-2">
            {tab === 'Companies' && <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setModal('company')}>Add Company</Button>}
            {tab === 'DSA' && <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setModal('dsa')}>Add Problem</Button>}
            {tab === 'Mock Interviews' && <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setModal('mock')}>Log Interview</Button>}
            {tab === 'OA Tracker' && <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setModal('oa')}>Log OA</Button>}
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-1" style={{ marginBottom: 24, borderBottom: '1px solid #1e1e1e', paddingBottom: 0 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '8px 14px', background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 15, fontWeight: 500, fontFamily: 'inherit',
            color: tab === t ? '#e8e8e6' : '#4a4a4a',
            borderBottom: tab === t ? '2px solid #34d399' : '2px solid transparent',
            marginBottom: -1,
          }}>{t}</button>
        ))}
      </div>

      {/* Companies */}
      {tab === 'Companies' && (
        <div>
          {/* Stats */}
          <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
            {['Applied', 'OA', 'Interview', 'Offer'].map(s => (
              <div key={s} style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 8, padding: '12px 14px' }}>
                <p style={{ fontSize: 13, color: '#4a4a4a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s}</p>
                <p style={{ fontSize: 26, fontWeight: 700, color: STATUS_COLORS[s] || '#e8e8e6' }}>
                  {companies.filter(c => c.status === s || (s === 'Applied' && ['Applied','OA','Interview','Offer','Rejected'].includes(c.status))).length}
                </p>
              </div>
            ))}
          </div>
          {companies.length === 0
            ? <EmptyState icon={Building2} title="No companies tracked" description="Add companies you're targeting" />
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {companies.map(c => <CompanyRow key={c.id} company={c} onUpdate={u => updateCompany(c.id, u)} onDelete={() => deleteCompany(c.id)} />)}
              </div>
          }
        </div>
      )}

      {/* DSA */}
      {tab === 'DSA' && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 15, color: '#6b6b6b' }}>Problems Solved</span>
              <span style={{ fontSize: 21, fontWeight: 700, color: '#34d399' }}>{solved}/{dsaProblems.length}</span>
            </div>
            <ProgressBar value={dsaProblems.length ? (solved / dsaProblems.length) * 100 : 0} color="#34d399" height={5} />
          </div>
          {/* Topic groups */}
          {DSA_TOPICS.map(topic => {
            const topicProbs = dsaProblems.filter(p => p.topic === topic)
            const topicSolved = topicProbs.filter(p => p.solved).length
            if (topicProbs.length === 0) return null
            return (
              <div key={topic} style={{ marginBottom: 12 }}>
                <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#6b6b6b' }}>{topic}</span>
                  <span style={{ fontSize: 13, color: '#4a4a4a' }}>{topicSolved}/{topicProbs.length}</span>
                </div>
                {topicProbs.map(p => (
                  <div key={p.id} className="flex items-center gap-3" style={{ padding: '6px 10px', background: '#111', borderRadius: 6, marginBottom: 3 }}>
                    <input type="checkbox" checked={p.solved} onChange={() => toggleDsaProblem(p.id)} style={{ accentColor: '#34d399', cursor: 'pointer' }} />
                    <span style={{ fontSize: 15, color: p.solved ? '#3a3a3a' : '#d0d0cc', flex: 1, textDecoration: p.solved ? 'line-through' : 'none' }}>{p.title}</span>
                    <span style={{ fontSize: 12, color: p.difficulty === 'Easy' ? '#34d399' : p.difficulty === 'Medium' ? '#fbbf24' : '#f87171' }}>{p.difficulty}</span>
                    {p.link && <a href={p.link} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#4a4a4a' }}>LC</a>}
                  </div>
                ))}
              </div>
            )
          })}
          {dsaProblems.length === 0 && <EmptyState icon={Code2} title="No DSA problems logged" description="Track your LeetCode progress" />}
        </div>
      )}

      {/* CS Subjects */}
      {tab === 'CS Subjects' && (
        <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {Object.keys(CS_SUBJECTS).map(subj => {
            const topics = csSubjects[subj] || []
            const done = topics.filter(t => t.done).length
            return (
              <div key={subj} style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 10, padding: 16 }}>
                <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
                  <span style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e6' }}>{subj}</span>
                  <span style={{ fontSize: 14, color: '#34d399', fontWeight: 600 }}>{done}/{topics.length}</span>
                </div>
                <ProgressBar value={topics.length ? (done / topics.length) * 100 : 0} color="#34d399" height={3} />
                <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {topics.map(t => (
                    <div key={t.id} className="flex items-center gap-2">
                      <input type="checkbox" checked={t.done} onChange={() => toggleCsSubjectTopic(subj, t.id)} style={{ accentColor: '#34d399', cursor: 'pointer' }} />
                      <span style={{ fontSize: 14, color: t.done ? '#3a3a3a' : '#8a8a8a', textDecoration: t.done ? 'line-through' : 'none' }}>{t.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Mock Interviews */}
      {tab === 'Mock Interviews' && (
        <div>
          {mockInterviews.length === 0
            ? <EmptyState icon={Mic} title="No mock interviews logged" description="Track your mock interview practice" />
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {mockInterviews.map(m => (
                  <div key={m.id} style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 9, padding: '14px 16px' }}>
                    <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                      <p style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e6' }}>{m.company || 'Mock'} — {m.type}</p>
                      <span style={{ fontSize: 13, color: '#4a4a4a' }}>{m.date}</span>
                    </div>
                    <p style={{ fontSize: 14, color: '#6b6b6b', marginBottom: 4 }}>{m.questions}</p>
                    <p style={{ fontSize: 14, color: '#4a4a4a' }}><span style={{ color: '#34d399' }}>Feedback:</span> {m.feedback}</p>
                    <div className="flex items-center gap-2" style={{ marginTop: 6 }}>
                      {[1,2,3,4,5].map(i => <span key={i} style={{ fontSize: 18, opacity: i <= m.rating ? 1 : 0.2 }}>⭐</span>)}
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      {/* OA Tracker */}
      {tab === 'OA Tracker' && (
        <div>
          {oaAttempts.length === 0
            ? <EmptyState icon={ClipboardList} title="No OAs logged" description="Track your online assessment attempts" />
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {oaAttempts.map(o => (
                  <div key={o.id} style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 9, padding: '12px 16px' }}>
                    <div className="flex items-center justify-between">
                      <p style={{ fontSize: 15, fontWeight: 600, color: '#e8e8e6' }}>{o.company}</p>
                      <select value={o.result} onChange={e => updateOaAttempt(o.id, { result: e.target.value })}
                        style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 5, fontSize: 13, color: o.result === 'Passed' ? '#34d399' : o.result === 'Failed' ? '#f87171' : '#fbbf24', padding: '2px 8px', cursor: 'pointer', fontFamily: 'inherit' }}>
                        {['Pending', 'Passed', 'Failed'].map(r => <option key={r} value={r} style={{ background: '#141414', color: '#e8e8e6' }}>{r}</option>)}
                      </select>
                    </div>
                    <p style={{ fontSize: 13, color: '#4a4a4a', marginTop: 4 }}>{o.date} · {o.platform} · {o.questions} Qs · {o.duration}</p>
                    {o.notes && <p style={{ fontSize: 14, color: '#4a4a4a', marginTop: 4 }}>{o.notes}</p>}
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {modal === 'company' && <CompanyModal onClose={() => setModal(null)} onAdd={addCompany} />}
        {modal === 'dsa' && <DsaModal onClose={() => setModal(null)} onAdd={addDsaProblem} />}
        {modal === 'mock' && <MockModal onClose={() => setModal(null)} onAdd={addMockInterview} />}
        {modal === 'oa' && <OaModal onClose={() => setModal(null)} onAdd={addOaAttempt} />}
      </AnimatePresence>
    </div>
  )
}

function CompanyRow({ company, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const statusColor = STATUS_COLORS[company.status] || '#4a4a4a'
  return (
    <div style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 9, padding: '12px 14px' }}>
      <div className="flex items-center gap-3">
        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#1a1a1a', border: '1px solid #2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
          {company.name?.[0]?.toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#e8e8e6' }}>{company.name}</p>
          <p style={{ fontSize: 13, color: '#4a4a4a' }}>{company.role || 'SDE'} {company.package && `· ${company.package} LPA`}</p>
        </div>
        <select value={company.status} onChange={e => onUpdate({ status: e.target.value })}
          style={{ background: `${statusColor}12`, border: `1px solid ${statusColor}30`, borderRadius: 6, fontSize: 13, color: statusColor, padding: '3px 8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>
          {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s} style={{ background: '#141414', color: '#e8e8e6' }}>{s}</option>)}
        </select>
        <button onClick={() => setExpanded(e => !e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 3 }}>
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <button onClick={onDelete} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a3a3a', padding: 3 }}>
          <Trash2 size={12} />
        </button>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginTop: 10, paddingLeft: 44 }}>
            <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label style={{ fontSize: 12, color: '#3a3a3a', display: 'block', marginBottom: 3 }}>Round</label>
                <input value={company.round || ''} onChange={e => onUpdate({ round: e.target.value })} placeholder="e.g. DSA Round 1" style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 5, fontSize: 14, color: '#e8e8e6', padding: '4px 8px', fontFamily: 'inherit', outline: 'none', width: '100%' }} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: '#3a3a3a', display: 'block', marginBottom: 3 }}>Date</label>
                <input type="date" value={company.date || ''} onChange={e => onUpdate({ date: e.target.value })} style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 5, fontSize: 14, color: '#e8e8e6', padding: '4px 8px', fontFamily: 'inherit', outline: 'none', width: '100%' }} />
              </div>
            </div>
            {company.notes && <p style={{ fontSize: 14, color: '#4a4a4a', marginTop: 8 }}>{company.notes}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CompanyModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', role: 'SDE', status: 'Not Applied', package: '', notes: '' })
  const handle = e => { e.preventDefault(); if (!form.name.trim()) return; onAdd(form); onClose() }
  return (
    <Modal open onClose={onClose} title="Add Company">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Company name" autoFocus />
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Role (SDE, ML...)" />
          <Input value={form.package} onChange={e => setForm({ ...form, package: e.target.value })} placeholder="Package (LPA)" />
        </div>
        <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} options={Object.keys(STATUS_COLORS).map(s => ({ value: s, label: s }))} style={{ width: '100%' }} />
        <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notes..." />
        <div className="flex gap-2 justify-end"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Add</Button></div>
      </form>
    </Modal>
  )
}

function DsaModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ title: '', topic: 'Arrays', difficulty: 'Medium', link: '' })
  const handle = e => { e.preventDefault(); if (!form.title.trim()) return; onAdd(form); onClose() }
  return (
    <Modal open onClose={onClose} title="Add DSA Problem">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Problem title" autoFocus />
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Select value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} options={DSA_TOPICS.map(t => ({ value: t, label: t }))} style={{ width: '100%' }} />
          <Select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })} options={['Easy','Medium','Hard'].map(d => ({ value: d, label: d }))} style={{ width: '100%' }} />
        </div>
        <Input value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} placeholder="LeetCode URL (optional)" />
        <div className="flex gap-2 justify-end"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Add</Button></div>
      </form>
    </Modal>
  )
}

function MockModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ company: '', type: 'DSA', date: '', questions: '', feedback: '', rating: 3 })
  const handle = e => { e.preventDefault(); onAdd(form); onClose() }
  return (
    <Modal open onClose={onClose} title="Log Mock Interview">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Company / Platform" autoFocus />
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} options={['DSA','System Design','HR','Technical','Behavioural'].map(t => ({ value: t, label: t }))} style={{ width: '100%' }} />
          <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        </div>
        <Input value={form.questions} onChange={e => setForm({ ...form, questions: e.target.value })} placeholder="Questions asked" />
        <Input value={form.feedback} onChange={e => setForm({ ...form, feedback: e.target.value })} placeholder="Key feedback / learnings" />
        <div>
          <label style={{ fontSize: 13, color: '#4a4a4a', marginBottom: 4, display: 'block' }}>Rating</label>
          <input type="range" min={1} max={5} value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })} style={{ width: '100%', accentColor: '#34d399' }} />
          <span style={{ fontSize: 14, color: '#6b6b6b' }}>{'⭐'.repeat(form.rating)}</span>
        </div>
        <div className="flex gap-2 justify-end"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Log</Button></div>
      </form>
    </Modal>
  )
}

function OaModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ company: '', platform: 'HackerRank', date: '', questions: '', duration: '', result: 'Pending', notes: '' })
  const handle = e => { e.preventDefault(); if (!form.company.trim()) return; onAdd(form); onClose() }
  return (
    <Modal open onClose={onClose} title="Log Online Assessment">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Company name" autoFocus />
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Select value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })} options={['HackerRank','HackerEarth','Cocubes','CodeNation','Mettl','Custom'].map(p => ({ value: p, label: p }))} style={{ width: '100%' }} />
          <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Input value={form.questions} onChange={e => setForm({ ...form, questions: e.target.value })} placeholder="No. of questions" />
          <Input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="Duration (e.g. 90 min)" />
        </div>
        <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notes..." />
        <div className="flex gap-2 justify-end"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Log</Button></div>
      </form>
    </Modal>
  )
}
