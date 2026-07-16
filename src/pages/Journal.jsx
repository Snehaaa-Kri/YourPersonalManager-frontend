import { useState, useEffect, useRef, useCallback } from 'react'
import { format, subDays, addDays } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Maximize2, Minimize2, ChevronLeft, ChevronRight, Save } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import useStore from '../store/useStore'
import { Button } from '../components/ui/index'

export default function Journal() {
  const journals = useStore((s) => s.journals)
  const saveJournal = useStore((s) => s.saveJournal)

  const today = format(new Date(), 'yyyy-MM-dd')
  const [activeDate, setActiveDate] = useState(today)
  const [content, setContent] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [saved, setSaved] = useState(true)
  const [showHistory, setShowHistory] = useState(false)
  const [preview, setPreview] = useState(false)
  const saveTimerRef = useRef(null)
  const textareaRef = useRef(null)

  // Load content when date changes
  useEffect(() => {
    setContent(journals[activeDate]?.content || '')
    setSaved(true)
  }, [activeDate])

  // Autosave
  const handleChange = (e) => {
    setContent(e.target.value)
    setSaved(false)
    clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      saveJournal(activeDate, e.target.value)
      setSaved(true)
    }, 800)
  }

  const handleManualSave = () => {
    saveJournal(activeDate, content)
    setSaved(true)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleManualSave()
      }
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isFullscreen, content, activeDate])

  const isToday = activeDate === today
  const journalDates = Object.keys(journals).sort((a, b) => b.localeCompare(a))

  const journalContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: isFullscreen ? '100vh' : 'auto' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between"
        style={{
          padding: isFullscreen ? '16px 32px' : '0 0 20px 0',
          borderBottom: '1px solid #1e1e1e',
          marginBottom: isFullscreen ? 0 : 20,
          background: isFullscreen ? '#0c0c0c' : 'transparent',
        }}
      >
        <div className="flex items-center gap-4">
          {/* Date Nav */}
          <button
            onClick={() => setActiveDate(format(subDays(new Date(activeDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', padding: 4 }}
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <p style={{ fontSize: 17, fontWeight: 600, color: '#e8e8e6' }}>
              {isToday ? "Today's Journal" : format(new Date(activeDate + 'T12:00:00'), 'MMMM d, yyyy')}
            </p>
            {!isToday && (
              <button
                onClick={() => setActiveDate(today)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 13,
                  color: '#34d399',
                  fontFamily: 'inherit',
                  padding: 0,
                }}
              >
                ← Back to today
              </button>
            )}
          </div>
          <button
            onClick={() => setActiveDate(format(addDays(new Date(activeDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))}
            disabled={activeDate >= today}
            style={{ background: 'none', border: 'none', cursor: activeDate >= today ? 'default' : 'pointer', color: activeDate >= today ? '#2a2a2a' : '#4a4a4a', padding: 4 }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span style={{ fontSize: 13, color: saved ? '#34d399' : '#4a4a4a' }}>
            {saved ? '✓ Saved' : 'Unsaved...'}
          </span>
          <button
            onClick={() => setPreview((p) => !p)}
            style={{
              background: preview ? '#1f1f1f' : 'none',
              border: '1px solid #2a2a2a',
              borderRadius: 6,
              padding: '4px 10px',
              fontSize: 13,
              color: '#6b6b6b',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {preview ? 'Edit' : 'Preview'}
          </button>
          {!isFullscreen && (
            <button
              onClick={() => setShowHistory((s) => !s)}
              style={{
                background: 'none',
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
          )}
          <button
            onClick={() => setIsFullscreen((f) => !f)}
            style={{
              background: 'none',
              border: '1px solid #2a2a2a',
              borderRadius: 6,
              padding: '4px 8px',
              cursor: 'pointer',
              color: '#6b6b6b',
            }}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* Prompt hint */}
      {isToday && !content && (
        <div style={{ padding: isFullscreen ? '12px 32px' : '0 0 12px 0', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {["What happened today?", "What did I learn?", "How am I feeling?"].map((prompt) => (
            <button
              key={prompt}
              onClick={() => setContent(prompt + '\n\n')}
              style={{
                background: 'none',
                border: '1px solid #1e1e1e',
                borderRadius: 6,
                padding: '4px 10px',
                fontSize: 13,
                color: '#3a3a3a',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Editor */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: isFullscreen ? '20px 32px' : 0 }}>
        {preview ? (
          <div
            className="editor-content"
            style={{
              flex: 1,
              minHeight: 400,
              padding: '16px 0',
              overflowY: 'auto',
            }}
          >
            {content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            ) : (
              <p style={{ color: '#2a2a2a', fontStyle: 'italic' }}>Nothing written yet...</p>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleChange}
            placeholder={isToday ? "What's on your mind today? Write freely..." : "No entry for this day."}
            readOnly={!isToday}
            style={{
              flex: 1,
              width: '100%',
              minHeight: isFullscreen ? 'calc(100vh - 200px)' : 480,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              resize: 'none',
              fontSize: 17,
              lineHeight: 1.85,
              color: '#d8d8d4',
              fontFamily: "'Inter', system-ui",
              padding: 0,
              caretColor: '#34d399',
            }}
          />
        )}
      </div>

      {/* Word count */}
      <div
        style={{
          padding: isFullscreen ? '8px 32px' : '8px 0 0',
          borderTop: '1px solid #1e1e1e',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 13,
          color: '#3a3a3a',
        }}
      >
        <span>{content.trim().split(/\s+/).filter(Boolean).length} words</span>
        <span>{content.length} chars</span>
      </div>
    </div>
  )

  if (isFullscreen) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: '#0c0c0c',
          zIndex: 999,
          overflow: 'auto',
        }}
      >
        {journalContent}
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: 800, margin: '0 auto' }}>
      <div className="flex" style={{ gap: 24 }}>
        <div style={{ flex: 1 }}>
          {journalContent}
        </div>

        {/* History sidebar */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 200 }}
              exit={{ opacity: 0, width: 0 }}
              style={{ overflow: 'hidden', flexShrink: 0 }}
            >
              <div style={{ width: 200, paddingLeft: 16, borderLeft: '1px solid #1e1e1e' }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#4a4a4a', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Past Journals
                </p>
                {journalDates.length === 0 ? (
                  <p style={{ fontSize: 14, color: '#2a2a2a' }}>No past entries</p>
                ) : (
                  journalDates.map((d) => (
                    <button
                      key={d}
                      onClick={() => { setActiveDate(d); setShowHistory(false) }}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        background: d === activeDate ? '#1f1f1f' : 'none',
                        border: 'none',
                        borderRadius: 6,
                        padding: '6px 8px',
                        fontSize: 14,
                        color: d === activeDate ? '#e8e8e6' : '#4a4a4a',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        marginBottom: 2,
                      }}
                    >
                      {d === today ? 'Today' : format(new Date(d + 'T12:00:00'), 'MMM d, yyyy')}
                      <br />
                      <span style={{ fontSize: 12, color: '#2a2a2a' }}>
                        {journals[d]?.content?.trim().split(/\s+/).filter(Boolean).length || 0} words
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
