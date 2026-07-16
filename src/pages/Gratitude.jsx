import { useState, useEffect, useRef } from 'react'
import { format, subDays, addDays } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react'
import useStore from '../store/useStore'
import { Button } from '../components/ui/index'

const PROMPTS = [
  "Something that made me smile today...",
  "A person I'm grateful for...",
  "Something my body can do that I appreciate...",
  "A recent experience I treasure...",
  "Something small but meaningful...",
]

export default function Gratitude() {
  const gratitude = useStore((s) => s.gratitude)
  const saveGratitude = useStore((s) => s.saveGratitude)

  const today = format(new Date(), 'yyyy-MM-dd')
  const [activeDate, setActiveDate] = useState(today)
  const [entries, setEntries] = useState(['', '', '', '', ''])
  const [saved, setSaved] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const saveTimerRef = useRef(null)

  useEffect(() => {
    const existing = gratitude[activeDate]?.entries || ['', '', '', '', '']
    setEntries(existing.length >= 5 ? existing : [...existing, ...Array(5 - existing.length).fill('')])
    setSaved(!!gratitude[activeDate])
  }, [activeDate])

  const isToday = activeDate === today
  const filled = entries.filter(Boolean).length
  const allFilled = filled === 5

  const handleChange = (idx, val) => {
    const next = [...entries]
    next[idx] = val
    setEntries(next)
    setSaved(false)
    clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      saveGratitude(activeDate, next)
      setSaved(true)
    }, 600)
  }

  const handleSave = () => {
    saveGratitude(activeDate, entries)
    setSaved(true)
  }

  const historyDates = Object.keys(gratitude).sort((a, b) => b.localeCompare(a))

  return (
    <div style={{ padding: '24px 28px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div className="flex items-center justify-between" style={{ marginBottom: 28 }}>
        <div>
          <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
            <Heart size={18} style={{ color: '#f87171' }} />
            <h1 style={{ fontSize: 23, fontWeight: 600, color: '#e8e8e6' }}>Gratitude</h1>
          </div>
          <p style={{ fontSize: 15, color: '#4a4a4a' }}>
            {isToday ? "What are you grateful for today?" : format(new Date(activeDate + 'T12:00:00'), 'MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveDate(format(subDays(new Date(activeDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))}
            style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 6, padding: 6, cursor: 'pointer', color: '#6b6b6b' }}
          >
            <ChevronLeft size={15} />
          </button>
          {!isToday && (
            <button
              onClick={() => setActiveDate(today)}
              style={{ background: 'none', border: '1px solid #2a2a2a', borderRadius: 6, padding: '4px 10px', fontSize: 13, color: '#34d399', cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Today
            </button>
          )}
          <button
            onClick={() => setActiveDate(format(addDays(new Date(activeDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))}
            disabled={activeDate >= today}
            style={{ background: '#141414', border: '1px solid #1e1e1e', borderRadius: 6, padding: 6, cursor: activeDate >= today ? 'default' : 'pointer', color: activeDate >= today ? '#2a2a2a' : '#6b6b6b' }}
          >
            <ChevronRight size={15} />
          </button>
          <button
            onClick={() => setShowHistory((s) => !s)}
            style={{
              background: showHistory ? '#1f1f1f' : 'none',
              border: '1px solid #2a2a2a',
              borderRadius: 6,
              padding: '4px 10px',
              fontSize: 13,
              color: '#6b6b6b',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            History
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2" style={{ marginBottom: 24 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            animate={{ background: entries[i] ? '#f87171' : '#1e1e1e' }}
            transition={{ duration: 0.3 }}
            style={{ height: 3, flex: 1, borderRadius: 2 }}
          />
        ))}
        <span style={{ fontSize: 13, color: '#4a4a4a', flexShrink: 0 }}>{filled}/5</span>
      </div>

      {/* Entries */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {entries.map((entry, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div
              style={{
                background: '#141414',
                border: `1px solid ${entry ? '#2a2a2a' : '#1a1a1a'}`,
                borderRadius: 10,
                padding: '14px 16px',
                position: 'relative',
              }}
            >
              <div className="flex items-start gap-3">
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: entry ? 'rgba(248,113,113,0.1)' : '#111',
                    border: `1px solid ${entry ? 'rgba(248,113,113,0.2)' : '#1e1e1e'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    color: entry ? '#f87171' : '#2a2a2a',
                    fontWeight: 700,
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {i + 1}
                </span>
                <textarea
                  value={entry}
                  onChange={(e) => handleChange(i, e.target.value)}
                  placeholder={PROMPTS[i]}
                  readOnly={!isToday}
                  rows={2}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    resize: 'none',
                    fontSize: 16,
                    lineHeight: 1.6,
                    color: entry ? '#d8d8d4' : '#2a2a2a',
                    fontFamily: "'Inter', system-ui",
                    caretColor: '#f87171',
                    cursor: !isToday ? 'default' : 'text',
                  }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Save / status */}
      {isToday && (
        <div className="flex items-center justify-between" style={{ marginTop: 20 }}>
          <span style={{ fontSize: 14, color: saved ? '#34d399' : '#4a4a4a' }}>
            {saved ? '✓ Saved automatically' : 'Saving...'}
          </span>
          {allFilled && !saved && (
            <Button variant="primary" size="sm" onClick={handleSave}>
              Save Gratitude
            </Button>
          )}
        </div>
      )}

      {/* Affirmation */}
      {allFilled && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: 24,
            padding: '16px',
            background: 'rgba(248,113,113,0.05)',
            border: '1px solid rgba(248,113,113,0.1)',
            borderRadius: 10,
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: 16, color: '#f87171', fontWeight: 500 }}>
            ✨ Grateful mind, powerful life
          </p>
          <p style={{ fontSize: 14, color: '#4a4a4a', marginTop: 4 }}>
            You've completed today's gratitude practice.
          </p>
        </motion.div>
      )}

      {/* History */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', marginTop: 28 }}
          >
            <p style={{ fontSize: 13, fontWeight: 600, color: '#4a4a4a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
              Past Gratitude
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {historyDates.map((d) => {
                const entry = gratitude[d]
                const count = entry?.entries?.filter(Boolean).length || 0
                return (
                  <button
                    key={d}
                    onClick={() => { setActiveDate(d); setShowHistory(false) }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#111',
                      border: '1px solid #1a1a1a',
                      borderRadius: 7,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: 15, color: '#6b6b6b' }}>
                      {d === today ? 'Today' : format(new Date(d + 'T12:00:00'), 'MMM d, yyyy')}
                    </span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Heart
                          key={i}
                          size={10}
                          style={{ color: i < count ? '#f87171' : '#2a2a2a' }}
                          fill={i < count ? '#f87171' : 'none'}
                        />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
