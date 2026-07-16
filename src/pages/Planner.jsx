import { useState, useEffect } from 'react'
import { format, addDays, subDays } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, ChevronLeft, ChevronRight, Trash2, GripVertical,
  Clock, CheckCircle2, X, Edit2, Play, Pause, Square, AlertCircle, Sparkles, Copy
} from 'lucide-react'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import useStore from '../store/useStore'
import {
  PageHeader, Button, Input, Modal, Select,
  EmptyState, Badge,
} from '../components/ui/index'
import { formatTime, getStatusColor, getStatusBg } from '../lib/utils'

const BLOCK_COLORS = [
  { value: '#34d399', label: 'Emerald' },
  { value: '#fbbf24', label: 'Amber' },
  { value: '#a78bfa', label: 'Purple' },
  { value: '#f87171', label: 'Red' },
  { value: '#6b6b6b', label: 'Gray' },
]

export default function Planner() {
  const planner = useStore((s) => s.planner)
  const idealDay = useStore((s) => s.idealDay)
  const activeTimers = useStore((s) => s.activeTimers)
  const idealDayVersion = useStore((s) => s.idealDayVersion)

  const addTimeBlock = useStore((s) => s.addTimeBlock)
  const updateTimeBlock = useStore((s) => s.updateTimeBlock)
  const deleteTimeBlock = useStore((s) => s.deleteTimeBlock)
  const reorderBlocks = useStore((s) => s.reorderBlocks)

  const addIdealBlock = useStore((s) => s.addIdealBlock)
  const updateIdealBlock = useStore((s) => s.updateIdealBlock)
  const deleteIdealBlock = useStore((s) => s.deleteIdealBlock)
  const reorderIdealBlocks = useStore((s) => s.reorderIdealBlocks)

  const autoImportIdealDay = useStore((s) => s.autoImportIdealDay)
  const importIdealDay = useStore((s) => s.importIdealDay)

  const startTimer = useStore((s) => s.startTimer)
  const pauseTimer = useStore((s) => s.pauseTimer)
  const resumeTimer = useStore((s) => s.resumeTimer)
  const stopTimer = useStore((s) => s.stopTimer)

  const [activeDate, setActiveDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [activeTab, setActiveTab] = useState('schedule') // 'schedule' | 'template'
  const [addOpen, setAddOpen] = useState(false)
  const [editBlock, setEditBlock] = useState(null)
  
  // Stop & partial completion modal states
  const [stoppingBlock, setStoppingBlock] = useState(null)
  const [partialBlock, setPartialBlock] = useState(null)
  const [manualMinutesBlock, setManualMinutesBlock] = useState(null)
  
  const [completionForm, setCompletionForm] = useState({
    status: 'completed',
    hours: 0,
    mins: 0,
  })

  // Alarm overlay state
  const [showAlarm, setShowAlarm] = useState(null)
  const [alarmedBlocks, setAlarmedBlocks] = useState({})

  // Force re-renders for timer ticking
  const [, forceUpdate] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => forceUpdate((x) => x + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  // Auto import whenever the date changes or version changes
  useEffect(() => {
    autoImportIdealDay(activeDate)
  }, [activeDate, idealDayVersion, autoImportIdealDay])

  // Request notification permissions
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  const blocks = planner[activeDate] || []
  const sortedBlocks = [...blocks].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  // Alarm audio logic
  const playAlarmSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const playTone = (freq, duration, start) => {
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, start)
        gain.gain.setValueAtTime(0.3, start)
        gain.gain.exponentialRampToValueAtTime(0.01, start + duration - 0.02)
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start(start)
        osc.stop(start + duration)
      }
      const now = audioCtx.currentTime
      playTone(880, 0.15, now)
      playTone(880, 0.15, now + 0.25)
      playTone(880, 0.15, now + 0.5)
    } catch (e) {
      console.warn("Audio Context blocked or unsupported:", e)
    }
  }

  // Trigger web notification
  const triggerNotification = (block) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`🚨 Task Timer Finished!`, {
        body: `Time to stop: "${block.title}"`,
        requireInteraction: true,
      })
    }
  }

  // Helper to calculate planned duration
  const getPlannedDurationMs = (block) => {
    if (!block.startTime || !block.endTime) return 0
    const [sh, sm] = block.startTime.split(':').map(Number)
    const [eh, em] = block.endTime.split(':').map(Number)
    let diffMins = (eh * 60 + em) - (sh * 60 + sm)
    if (diffMins < 0) diffMins += 24 * 60 // handles overnight tasks
    return diffMins * 60 * 1000
  }

  // Ticking check for alarms
  useEffect(() => {
    if (activeTab !== 'schedule') return
    sortedBlocks.forEach((block) => {
      const timer = activeTimers[block.id]
      if (timer && !timer.pausedAt) {
        const elapsed = (timer.elapsed || 0) + (new Date() - new Date(timer.startedAt))
        const planned = getPlannedDurationMs(block)
        if (planned > 0 && elapsed >= planned && !alarmedBlocks[block.id]) {
          setAlarmedBlocks((prev) => ({ ...prev, [block.id]: true }))
          setShowAlarm(block)
          playAlarmSound()
          triggerNotification(block)
        }
      }
    })
  }, [activeTimers, alarmedBlocks, sortedBlocks, activeTab])

  // Continuous alarm sound loop
  useEffect(() => {
    let soundInterval
    if (showAlarm) {
      playAlarmSound()
      soundInterval = setInterval(playAlarmSound, 1500)
    }
    return () => clearInterval(soundInterval)
  }, [showAlarm])

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    if (activeTab === 'template') {
      const oldIndex = idealDay.findIndex((b) => b.id === active.id)
      const newIndex = idealDay.findIndex((b) => b.id === over.id)
      reorderIdealBlocks(arrayMove(idealDay, oldIndex, newIndex))
    } else {
      const oldIndex = blocks.findIndex((b) => b.id === active.id)
      const newIndex = blocks.findIndex((b) => b.id === over.id)
      reorderBlocks(activeDate, arrayMove(blocks, oldIndex, newIndex))
    }
  }

  // Calculate statistics
  const completed = blocks.filter((b) => b.status === 'completed').length
  const missed = blocks.filter((b) => b.status === 'missed').length
  const partial = blocks.filter((b) => b.status === 'partial').length
  const accuracy = blocks.length ? Math.round(((completed + partial * 0.5) / blocks.length) * 100) : 0

  const prevDay = () => setActiveDate(format(subDays(new Date(activeDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))
  const nextDay = () => setActiveDate(format(addDays(new Date(activeDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))
  const isToday = activeDate === format(new Date(), 'yyyy-MM-dd')

  const getTimerElapsed = (blockId) => {
    const timer = activeTimers[blockId]
    if (!timer) return 0
    if (timer.pausedAt) return timer.elapsed || 0
    return (timer.elapsed || 0) + (new Date() - new Date(timer.startedAt))
  }

  const getTimerRemaining = (block) => {
    const planned = getPlannedDurationMs(block)
    const elapsed = getTimerElapsed(block.id)
    return Math.max(0, planned - elapsed)
  }

  const formatElapsed = (ms) => {
    const totalSecs = Math.floor(ms / 1000)
    const hrs = Math.floor(totalSecs / 3600)
    const mins = Math.floor((totalSecs % 3600) / 60)
    const secs = totalSecs % 60
    const pad = (num) => String(num).padStart(2, '0')
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
  }

  const handleStartTimer = (block) => {
    startTimer(block.id, activeDate)
  }

  const handleStopTimerClick = (block) => {
    const elapsedMs = getTimerElapsed(block.id)
    const elapsedMins = Math.round(elapsedMs / 60000)
    const hours = Math.floor(elapsedMins / 60)
    const mins = elapsedMins % 60
    setStoppingBlock(block)
    setCompletionForm({
      status: 'completed',
      hours,
      mins,
    })
  }

  const handleManualStatusChange = (block, status) => {
    if (status === 'partial') {
      setPartialBlock(block)
      setCompletionForm({
        status: 'partial',
        hours: 0,
        mins: 0,
      })
    } else if (status === 'completed') {
      // Prompt for manual hours to ensure accuracy
      setManualMinutesBlock(block)
      const plannedMins = Math.round(getPlannedDurationMs(block) / 60000)
      setCompletionForm({
        status: 'completed',
        hours: Math.floor(plannedMins / 60),
        mins: plannedMins % 60,
      })
    } else {
      updateTimeBlock(activeDate, block.id, { status, actualMinutes: status === 'missed' ? 0 : null })
    }
  }

  const saveCompletion = () => {
    const totalMins = Number(completionForm.hours) * 60 + Number(completionForm.mins)
    if (stoppingBlock) {
      stopTimer(stoppingBlock.id, activeDate, completionForm.status, totalMins)
      setStoppingBlock(null)
    } else if (partialBlock) {
      updateTimeBlock(activeDate, partialBlock.id, {
        status: 'partial',
        actualMinutes: totalMins,
      })
      setPartialBlock(null)
    } else if (manualMinutesBlock) {
      updateTimeBlock(activeDate, manualMinutesBlock.id, {
        status: 'completed',
        actualMinutes: totalMins,
      })
      setManualMinutesBlock(null)
    }
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: 900, margin: '0 auto' }}>
      
      {/* Header and Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" style={{ marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#e8e8e6', lineHeight: 1.1 }}>
            Daily Planner
          </h1>
          <p style={{ fontSize: 15, color: '#6b6b6b', marginTop: 4 }}>
            Design your ideal day template and track your daily performance
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: '#141414', border: '1px solid #2a2a2a', borderRadius: 8, padding: 3 }}>
          <button
            onClick={() => setActiveTab('schedule')}
            style={{
              padding: '6px 14px',
              fontSize: 14,
              fontWeight: 500,
              borderRadius: 6,
              background: activeTab === 'schedule' ? '#1f1f1f' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'schedule' ? '#e8e8e6' : '#6b6b6b',
              transition: 'all 0.15s',
            }}
          >
            Today's Schedule
          </button>
          <button
            onClick={() => setActiveTab('template')}
            style={{
              padding: '6px 14px',
              fontSize: 14,
              fontWeight: 500,
              borderRadius: 6,
              background: activeTab === 'template' ? '#1f1f1f' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'template' ? '#e8e8e6' : '#6b6b6b',
              transition: 'all 0.15s',
            }}
          >
            Ideal Day Template
          </button>
        </div>
      </div>

      {activeTab === 'schedule' ? (
        <div>
          {/* Date Selector and Stat Bar */}
          <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between" style={{ marginBottom: 24 }}>
            <div className="flex items-center gap-3">
              <button
                onClick={prevDay}
                style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 6, padding: 6, cursor: 'pointer', color: '#6b6b6b' }}
              >
                <ChevronLeft size={16} />
              </button>
              <div style={{ minWidth: 140, textAlign: 'center' }}>
                <p style={{ fontSize: 17, fontWeight: 600, color: '#e8e8e6' }}>
                  {isToday ? 'Today' : format(new Date(activeDate + 'T12:00:00'), 'EEEE')}
                </p>
                <p style={{ fontSize: 13, color: '#6b6b6b' }}>
                  {format(new Date(activeDate + 'T12:00:00'), 'MMMM d, yyyy')}
                </p>
              </div>
              <button
                onClick={nextDay}
                style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 6, padding: 6, cursor: 'pointer', color: '#6b6b6b' }}
              >
                <ChevronRight size={16} />
              </button>
              {!isToday && (
                <button
                  onClick={() => setActiveDate(format(new Date(), 'yyyy-MM-dd'))}
                  style={{
                    background: 'rgba(52, 211, 153, 0.08)',
                    border: '1px solid rgba(52, 211, 153, 0.2)',
                    borderRadius: 6,
                    padding: '4px 10px',
                    fontSize: 13,
                    color: '#34d399',
                    cursor: 'pointer',
                  }}
                >
                  Today
                </button>
              )}
            </div>

            {/* Performance Stats */}
            {blocks.length > 0 && (
              <div className="flex gap-4 items-center" style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 8, padding: '8px 16px' }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 11, color: '#6b6b6b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Success Rate</p>
                  <p style={{ fontSize: 18, fontWeight: 700, color: accuracy >= 75 ? '#34d399' : accuracy >= 45 ? '#fbbf24' : '#f87171' }}>
                    {accuracy}%
                  </p>
                </div>
                <div style={{ height: 20, width: 1, background: '#2a2a2a' }} />
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 11, color: '#6b6b6b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Done / Missed</p>
                  <p style={{ fontSize: 18, fontWeight: 700, color: '#e8e8e6' }}>
                    <span style={{ color: '#34d399' }}>{completed}</span>
                    <span style={{ color: '#6b6b6b' }}>/</span>
                    <span style={{ color: '#f87171' }}>{missed}</span>
                  </p>
                </div>
                {partial > 0 && (
                  <>
                    <div style={{ height: 20, width: 1, background: '#2a2a2a' }} />
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: 11, color: '#6b6b6b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Partial</p>
                      <p style={{ fontSize: 18, fontWeight: 700, color: '#f59e0b' }}>{partial}</p>
                    </div>
                  </>
                )}
              </div>
            )}

            <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setAddOpen(true)}>
              Add Custom Block
            </Button>
          </div>

          {/* Blocks List */}
          {sortedBlocks.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="Schedule is empty"
              description="Create an Ideal Plan under the template tab to auto-import it here, or add a custom block."
              action={
                <div className="flex gap-2">
                  <Button variant="default" size="sm" onClick={() => setActiveTab('template')}>
                    Go to Template
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
                    Add Block
                  </Button>
                </div>
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sortedBlocks.map((block) => {
                const timer = activeTimers[block.id]
                const isTimerActive = !!timer
                const isTimerPaused = timer?.pausedAt !== null && timer?.pausedAt !== undefined
                const remainingMs = getTimerRemaining(block)
                
                // Color codes
                let customBorderColor = block.color || '#34d399'
                let customBg = '#141414'
                
                if (block.status === 'completed') {
                  customBorderColor = '#34d399'
                  customBg = 'rgba(52, 211, 153, 0.02)'
                } else if (block.status === 'missed') {
                  customBorderColor = '#f87171'
                  customBg = 'rgba(248, 113, 113, 0.02)'
                } else if (block.status === 'partial') {
                  customBorderColor = '#f59e0b'
                  customBg = 'rgba(245, 158, 11, 0.02)'
                }

                return (
                  <div
                    key={block.id}
                    style={{
                      background: customBg,
                      border: `1px solid ${block.status !== 'planned' ? customBorderColor + '40' : '#2a2a2a'}`,
                      borderRadius: 10,
                      padding: '14px 18px',
                      borderLeft: `4px solid ${customBorderColor}`,
                      transition: 'all 0.2s',
                    }}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      
                      {/* Left: Time and Details */}
                      <div className="flex items-start gap-3 flex-1">
                        <div style={{ flexShrink: 0, width: 85, paddingTop: 2 }}>
                          <p style={{ fontSize: 14, fontWeight: 700, color: '#e8e8e6' }}>
                            {block.startTime ? formatTime(block.startTime) : '--:--'}
                          </p>
                          <p style={{ fontSize: 13, color: '#6b6b6b', marginTop: 1 }}>
                            to {block.endTime ? formatTime(block.endTime) : '--:--'}
                          </p>
                        </div>
                        <div>
                          <p style={{ fontSize: 16, fontWeight: 600, color: '#e8e8e6' }}>
                            {block.title}
                          </p>
                          {block.description && (
                            <p style={{ fontSize: 14, color: '#6b6b6b', marginTop: 2 }}>
                              {block.description}
                            </p>
                          )}
                          
                          {/* Actual duration chip */}
                          {block.actualMinutes !== null && block.actualMinutes !== undefined && (
                            <div className="inline-flex items-center gap-1" style={{ marginTop: 6, background: '#1c1c1c', padding: '2px 8px', borderRadius: 4, border: '1px solid #2a2a2a' }}>
                              <Clock size={10} style={{ color: '#6b6b6b' }} />
                              <span style={{ fontSize: 12, color: '#a0a0a0' }}>
                                Studied: {Math.floor(block.actualMinutes / 60)}h {block.actualMinutes % 60}m
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Timer Controls / Status Select */}
                      <div className="flex items-center gap-4 flex-wrap md:flex-nowrap">
                                               {/* Live Timer status */}
                        {isTimerActive && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#1c1c1c', border: '1px solid #2a2a2a', borderRadius: 6, padding: '4px 10px' }}>
                            <div
                              className="pulse-dot"
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                background: isTimerPaused ? '#fbbf24' : '#f87171',
                              }}
                            />
                            <span style={{ fontSize: 15, fontFamily: 'monospace', fontWeight: 600, color: '#e8e8e6' }}>
                              {formatElapsed(remainingMs)}
                            </span>
                            
                            {/* Pause/Resume/Stop Button Inline */}
                            <div style={{ display: 'flex', gap: 4, marginLeft: 6 }}>
                              {isTimerPaused ? (
                                <button
                                  onClick={() => resumeTimer(block.id)}
                                  title="Resume Timer"
                                  style={{ background: 'none', border: 'none', color: '#34d399', cursor: 'pointer', padding: 2 }}
                                >
                                  <Play size={14} fill="#34d399" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => pauseTimer(block.id)}
                                  title="Pause Timer"
                                  style={{ background: 'none', border: 'none', color: '#fbbf24', cursor: 'pointer', padding: 2 }}
                                >
                                  <Pause size={14} fill="#fbbf24" />
                                </button>
                              )}
                              <button
                                onClick={() => handleStopTimerClick(block)}
                                title="Stop and Log Timer"
                                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 2 }}
                              >
                                <Square size={14} fill="#f87171" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Start Task Timer Trigger */}
                        {!isTimerActive && block.status === 'planned' && block.startTime && block.endTime && block.startTime !== block.endTime && (
                          <button
                            onClick={() => handleStartTimer(block)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              background: 'rgba(52, 211, 153, 0.08)',
                              border: '1px solid rgba(52, 211, 153, 0.2)',
                              color: '#34d399',
                              padding: '5px 10px',
                              borderRadius: 6,
                              fontSize: 14,
                              fontWeight: 500,
                              cursor: 'pointer',
                            }}
                          >
                            <Play size={12} fill="#34d399" />
                            Start Task
                          </button>
                        )}

                        {/* Status Select dropdown */}
                        {!isTimerActive && (
                          <select
                            value={block.status}
                            onChange={(e) => handleManualStatusChange(block, e.target.value)}
                            style={{
                              background: getStatusBg(block.status),
                              border: `1px solid ${getStatusColor(block.status)}40`,
                              borderRadius: 6,
                              fontSize: 13,
                              color: getStatusColor(block.status),
                              padding: '4px 8px',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            <option value="planned" style={{ background: '#141414', color: '#a0a0a0' }}>Planned</option>
                            <option value="completed" style={{ background: '#141414', color: '#34d399' }}>Completed</option>
                            <option value="partial" style={{ background: '#141414', color: '#f59e0b' }}>Partial Completion</option>
                            <option value="missed" style={{ background: '#141414', color: '#f87171' }}>Missed (Wrong)</option>
                            <option value="skipped" style={{ background: '#141414', color: '#a78bfa' }}>Skipped</option>
                          </select>
                        )}

                        {/* Edit / Delete Buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditBlock(block)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', padding: 4 }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => deleteTimeBlock(activeDate, block.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', padding: 4 }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        /* IDEAL DAY TEMPLATE EDITOR */
        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" style={{ marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 600, color: '#e8e8e6' }}>
                Ideal Day Plan Template (v{idealDayVersion})
              </h3>
              <p style={{ fontSize: 14, color: '#6b6b6b', marginTop: 2 }}>
                Changes here will automatically update Today's schedule and all Future dates, leaving Past dates locked.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="default"
                size="sm"
                icon={<Copy size={13} />}
                onClick={() => importIdealDay(activeDate, true)}
                disabled={idealDay.length === 0}
              >
                Force Sync to {isToday ? 'Today' : 'Active Date'}
              </Button>
              <Button variant="primary" size="sm" icon={<Plus size={13} />} onClick={() => setAddOpen(true)}>
                Add Template Block
              </Button>
            </div>
          </div>

          {idealDay.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No ideal plan blocks"
              description="Build your perfect daily schedule time block by time block (e.g. 5:30 Wake up, 6-9 DSA)."
              action={<Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>Add First Block</Button>}
            />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={idealDay.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {idealDay.map((block) => (
                    <SortableIdealBlock
                      key={block.id}
                      block={block}
                      onEdit={() => setEditBlock(block)}
                      onDelete={() => deleteIdealBlock(block.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      )}

      {/* Fullscreen Alarm Modal Overlay */}
      <AnimatePresence>
        {showAlarm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999,
              background: 'rgba(15, 6, 6, 0.95)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              style={{
                background: '#1a1010',
                border: '2px solid #f87171',
                borderRadius: 16,
                padding: '32px 24px',
                maxWidth: 450,
                width: '100%',
                textAlign: 'center',
                boxShadow: '0 0 50px rgba(248, 113, 113, 0.3)',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'rgba(248, 113, 113, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                }}
              >
                <AlertCircle size={32} style={{ color: '#f87171' }} />
              </div>
              <h2 style={{ fontSize: 26, fontWeight: 700, color: '#f87171', marginBottom: 8 }}>
                Timer Completed!
              </h2>
              <p style={{ fontSize: 18, fontWeight: 600, color: '#e8e8e6', marginBottom: 12 }}>
                {showAlarm.title}
              </p>
              <p style={{ fontSize: 15, color: '#a0a0a0', marginBottom: 24 }}>
                Planned schedule: {formatTime(showAlarm.startTime)} to {formatTime(showAlarm.endTime)}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowAlarm(null)
                    handleStopTimerClick(showAlarm)
                  }}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Log Study Hours & Stop Task
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowAlarm(null)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Dismiss Alarm (Keep Timer Running)
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Dialogs */}
      <AnimatePresence>
        {/* ADD / EDIT BLOCK MODAL */}
        {addOpen && (
          <Modal open onClose={() => setAddOpen(false)} title={activeTab === 'template' ? 'Add Template Block' : 'Add Time Block'}>
            <AddBlockForm
              onClose={() => setAddOpen(false)}
              onAdd={(form) => {
                if (activeTab === 'template') {
                  addIdealBlock(form)
                } else {
                  addTimeBlock(activeDate, { ...form, manuallyAdded: true })
                }
                setAddOpen(false)
              }}
            />
          </Modal>
        )}

        {editBlock && (
          <Modal open onClose={() => setEditBlock(null)} title="Edit Block">
            <EditBlockForm
              block={editBlock}
              onClose={() => setEditBlock(null)}
              onSave={(updates) => {
                if (activeTab === 'template') {
                  updateIdealBlock(editBlock.id, updates)
                } else {
                  updateTimeBlock(activeDate, editBlock.id, updates)
                }
                setEditBlock(null)
              }}
            />
          </Modal>
        )}

        {/* LOG STUDY HOURS AND STATUS (Timer Stop Flow) */}
        {(stoppingBlock || partialBlock || manualMinutesBlock) && (
          <Modal
            open
            onClose={() => {
              setStoppingBlock(null)
              setPartialBlock(null)
              setManualMinutesBlock(null)
            }}
            title="Log Completion Details"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ fontSize: 15, color: '#a0a0a0' }}>
                Specify how much time you successfully spent studying for: <strong>{(stoppingBlock || partialBlock || manualMinutesBlock).title}</strong>
              </p>

              <div>
                <label style={{ fontSize: 13, color: '#6b6b6b', display: 'block', marginBottom: 6 }}>Select Status</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  <button
                    onClick={() => setCompletionForm({ ...completionForm, status: 'completed' })}
                    style={{
                      padding: '8px',
                      fontSize: 14,
                      fontWeight: 600,
                      borderRadius: 6,
                      background: completionForm.status === 'completed' ? 'rgba(52, 211, 153, 0.1)' : '#141414',
                      border: `1px solid ${completionForm.status === 'completed' ? '#34d399' : '#2a2a2a'}`,
                      color: completionForm.status === 'completed' ? '#34d399' : '#a0a0a0',
                      cursor: 'pointer',
                    }}
                  >
                    Completed
                  </button>
                  <button
                    onClick={() => setCompletionForm({ ...completionForm, status: 'partial' })}
                    style={{
                      padding: '8px',
                      fontSize: 14,
                      fontWeight: 600,
                      borderRadius: 6,
                      background: completionForm.status === 'partial' ? 'rgba(245, 158, 11, 0.1)' : '#141414',
                      border: `1px solid ${completionForm.status === 'partial' ? '#f59e0b' : '#2a2a2a'}`,
                      color: completionForm.status === 'partial' ? '#f59e0b' : '#a0a0a0',
                      cursor: 'pointer',
                    }}
                  >
                    Partial
                  </button>
                  <button
                    onClick={() => setCompletionForm({ ...completionForm, status: 'missed' })}
                    style={{
                      padding: '8px',
                      fontSize: 14,
                      fontWeight: 600,
                      borderRadius: 6,
                      background: completionForm.status === 'missed' ? 'rgba(248, 113, 113, 0.1)' : '#141414',
                      border: `1px solid ${completionForm.status === 'missed' ? '#f87171' : '#2a2a2a'}`,
                      color: completionForm.status === 'missed' ? '#f87171' : '#a0a0a0',
                      cursor: 'pointer',
                    }}
                  >
                    Missed (Wrong)
                  </button>
                </div>
              </div>

              {completionForm.status !== 'missed' && (
                <div>
                  <label style={{ fontSize: 13, color: '#6b6b6b', display: 'block', marginBottom: 4 }}>Duration Spent Studying</label>
                  <div className="flex gap-2 items-center">
                    <Input
                      type="number"
                      min="0"
                      max="24"
                      value={completionForm.hours}
                      onChange={(e) => setCompletionForm({ ...completionForm, hours: e.target.value })}
                      style={{ textAlign: 'center' }}
                      placeholder="Hours"
                    />
                    <span style={{ fontSize: 14, color: '#6b6b6b' }}>hours</span>
                    <Input
                      type="number"
                      min="0"
                      max="59"
                      value={completionForm.mins}
                      onChange={(e) => setCompletionForm({ ...completionForm, mins: e.target.value })}
                      style={{ textAlign: 'center' }}
                      placeholder="Mins"
                    />
                    <span style={{ fontSize: 14, color: '#6b6b6b' }}>mins</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2" style={{ marginTop: 8 }}>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setStoppingBlock(null)
                    setPartialBlock(null)
                    setManualMinutesBlock(null)
                  }}
                >
                  Cancel
                </Button>
                <Button variant="primary" onClick={saveCompletion}>
                  Save & Log Details
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

    </div>
  )
}

function SortableIdealBlock({ block, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        background: '#141414',
        border: '1px solid #2a2a2a',
        borderRadius: 9,
        padding: '12px 14px',
        borderLeft: `3px solid ${block.color || '#34d399'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'between',
        gap: 3,
      }}
    >
      <div {...attributes} {...listeners} className="drag-handle" style={{ color: '#404040', cursor: 'grab', display: 'flex', alignItems: 'center' }}>
        <GripVertical size={14} />
      </div>

      <div style={{ width: 85, flexShrink: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: '#e8e8e6' }}>{formatTime(block.startTime)}</p>
        <p style={{ fontSize: 13, color: '#6b6b6b' }}>to {formatTime(block.endTime)}</p>
      </div>

      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 15, fontWeight: 600, color: '#e8e8e6' }}>{block.title}</p>
        {block.description && (
          <p style={{ fontSize: 13, color: '#6b6b6b', marginTop: 1 }}>{block.description}</p>
        )}
      </div>

      <div style={{ display: 'flex', items: 'center', gap: 2 }}>
        <button onClick={onEdit} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', padding: 4 }}>
          <Edit2 size={13} />
        </button>
        <button onClick={onDelete} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', padding: 4 }}>
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}

function AddBlockForm({ onClose, onAdd }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    color: '#34d399',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    onAdd(form)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Input
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        placeholder="Task Title (e.g. DSA, Workout, Sleep)"
        autoFocus
      />
      <Input
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        placeholder="Details / Objectives"
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <label style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 4, display: 'block' }}>Start Time</label>
          <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 4, display: 'block' }}>End Time</label>
          <Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
        </div>
      </div>
      <div>
        <label style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 6, display: 'block' }}>Theme Color</label>
        <div className="flex gap-2">
          {BLOCK_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setForm({ ...form, color: c.value })}
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: c.value,
                border: form.color === c.value ? `2px solid #e8e8e6` : '2px solid transparent',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2" style={{ marginTop: 8 }}>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit">Create Block</Button>
      </div>
    </form>
  )
}

function EditBlockForm({ block, onClose, onSave }) {
  const [form, setForm] = useState({
    title: block.title || '',
    description: block.description || '',
    startTime: block.startTime || '',
    endTime: block.endTime || '',
    color: block.color || '#34d399',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Input
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        placeholder="Title"
        autoFocus
      />
      <Input
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        placeholder="Description"
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <label style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 4, display: 'block' }}>Start Time</label>
          <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
        </div>
        <div>
          <label style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 4, display: 'block' }}>End Time</label>
          <Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
        </div>
      </div>
      <div>
        <label style={{ fontSize: 13, color: '#6b6b6b', marginBottom: 6, display: 'block' }}>Theme Color</label>
        <div className="flex gap-2">
          {BLOCK_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setForm({ ...form, color: c.value })}
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: c.value,
                border: form.color === c.value ? `2px solid #e8e8e6` : '2px solid transparent',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2" style={{ marginTop: 8 }}>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit">Save Changes</Button>
      </div>
    </form>
  )
}
