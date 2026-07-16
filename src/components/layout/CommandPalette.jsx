import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, LayoutDashboard, CheckSquare, Target, Calendar,
  BookOpen, Heart, TrendingUp, BarChart2, Briefcase, X,
  Plus, ArrowRight,
} from 'lucide-react'
import useStore from '../../store/useStore'

const COMMANDS = [
  { id: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard, path: '/dashboard', category: 'Navigate' },
  { id: 'tasks', label: 'Go to Tasks', icon: CheckSquare, path: '/tasks', category: 'Navigate' },
  { id: 'goals', label: 'Go to Goals', icon: Target, path: '/goals', category: 'Navigate' },
  { id: 'planner', label: 'Go to Planner', icon: Calendar, path: '/planner', category: 'Navigate' },
  { id: 'journal', label: 'Open Journal', icon: BookOpen, path: '/journal', category: 'Navigate' },
  { id: 'gratitude', label: "Today's Gratitude", icon: Heart, path: '/gratitude', category: 'Navigate' },
  { id: 'improvements', label: 'Improvement Log', icon: TrendingUp, path: '/improvements', category: 'Navigate' },
  { id: 'analytics', label: 'View Analytics', icon: BarChart2, path: '/analytics', category: 'Navigate' },
  { id: 'placement', label: 'Placement Hub', icon: Briefcase, path: '/placement', category: 'Navigate' },
]

export default function CommandPalette() {
  const commandOpen = useStore((s) => s.commandOpen)
  const setCommandOpen = useStore((s) => s.setCommandOpen)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const filtered = COMMANDS.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    if (commandOpen) {
      setQuery('')
      setSelected(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [commandOpen])

  useEffect(() => {
    setSelected(0)
  }, [query])

  const handleSelect = (cmd) => {
    navigate(cmd.path)
    setCommandOpen(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      if (filtered[selected]) handleSelect(filtered[selected])
    } else if (e.key === 'Escape') {
      setCommandOpen(false)
    }
  }

  return (
    <AnimatePresence>
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24"
          onClick={() => setCommandOpen(false)}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 command-overlay"
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 520,
              maxWidth: '90vw',
              background: '#161616',
              border: '1px solid #2a2a2a',
              borderRadius: 12,
              boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
              overflow: 'hidden',
              position: 'relative',
              zIndex: 1,
            }}
          >
            {/* Search */}
            <div
              className="flex items-center gap-3 px-4"
              style={{ borderBottom: '1px solid #1e1e1e', height: 52 }}
            >
              <Search size={16} style={{ color: '#4a4a4a', flexShrink: 0 }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command or search..."
                style={{
                  flex: 1,
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  fontSize: 16,
                  color: '#e8e8e6',
                  '::placeholder': { color: '#4a4a4a' },
                }}
              />
              <div
                style={{
                  fontSize: 12,
                  color: '#3a3a3a',
                  background: '#1a1a1a',
                  border: '1px solid #2a2a2a',
                  borderRadius: 4,
                  padding: '2px 6px',
                  fontFamily: 'monospace',
                }}
              >
                ESC
              </div>
            </div>

            {/* Results */}
            <div style={{ maxHeight: 340, overflowY: 'auto', padding: '6px 0' }}>
              {filtered.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: '#4a4a4a', fontSize: 15 }}>
                  No results found
                </div>
              ) : (
                filtered.map((cmd, i) => {
                  const Icon = cmd.icon
                  const isSelected = i === selected
                  return (
                    <button
                      key={cmd.id}
                      onClick={() => handleSelect(cmd)}
                      onMouseEnter={() => setSelected(i)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '9px 14px',
                        background: isSelected ? '#1f1f1f' : 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 0.1s',
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: isSelected ? '#2a2a2a' : '#1a1a1a',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={14} style={{ color: isSelected ? '#34d399' : '#4a4a4a' }} />
                      </div>
                      <div className="flex-1">
                        <p style={{ fontSize: 15, color: '#e8e8e6', fontWeight: 500 }}>{cmd.label}</p>
                        <p style={{ fontSize: 13, color: '#4a4a4a' }}>{cmd.category}</p>
                      </div>
                      {isSelected && <ArrowRight size={14} style={{ color: '#34d399' }} />}
                    </button>
                  )
                })
              )}
            </div>

            {/* Footer hint */}
            <div
              style={{
                borderTop: '1px solid #1e1e1e',
                padding: '8px 14px',
                display: 'flex',
                gap: 12,
                fontSize: 13,
                color: '#3a3a3a',
              }}
            >
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
