import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, isToday, isThisWeek, isThisMonth, parseISO } from 'date-fns'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 5) return 'Working late'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  if (hour < 21) return 'Good evening'
  return 'Good night'
}

export function formatDate(dateStr) {
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy')
  } catch {
    return dateStr
  }
}

export function formatTime(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

export function isDateToday(dateStr) {
  try { return isToday(parseISO(dateStr)) } catch { return false }
}
export function isDateThisWeek(dateStr) {
  try { return isThisWeek(parseISO(dateStr)) } catch { return false }
}
export function isDateThisMonth(dateStr) {
  try { return isThisMonth(parseISO(dateStr)) } catch { return false }
}

export function getPriorityColor(priority) {
  const map = {
    urgent: '#f87171',
    high: '#fbbf24',
    medium: '#34d399',
    low: '#6b6b6b',
  }
  return map[priority] || map.medium
}

export function getPriorityLabel(priority) {
  const map = {
    urgent: 'Urgent',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  }
  return map[priority] || 'Medium'
}

export function getStatusColor(status) {
  const map = {
    planned: '#6b6b6b',
    'in-progress': '#fbbf24',
    completed: '#34d399',
    missed: '#f87171',
    partial: '#f59e0b',
    skipped: '#a78bfa',
    delayed: '#6b6b6b',
  }
  return map[status] || '#6b6b6b'
}

export function getStatusBg(status) {
  const map = {
    planned: 'rgba(107,107,107,0.1)',
    'in-progress': 'rgba(251,191,36,0.1)',
    completed: 'rgba(52,211,153,0.1)',
    missed: 'rgba(248,113,113,0.1)',
    partial: 'rgba(245,158,11,0.1)',
    skipped: 'rgba(167,139,250,0.1)',
    delayed: 'rgba(107,107,107,0.1)',
  }
  return map[status] || map.planned
}

export const QUOTES = [
  "Do something today that your future self will thank you for.",
  "The secret of getting ahead is getting started.",
  "Small daily improvements lead to stunning results.",
  "Focus on being productive, not just busy.",
  "You don't have to be great to start, but you have to start to be great.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Don't count the days, make the days count.",
  "Every day is a new beginning. Take a deep breath and start again.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "Believe you can and you're halfway there.",
]

export function getDailyQuote() {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  return QUOTES[dayOfYear % QUOTES.length]
}

export function calcPlannerAccuracy(blocks) {
  if (!blocks || blocks.length === 0) return 0
  const done = blocks.filter((b) => b.status === 'completed').length
  const partial = blocks.filter((b) => b.status === 'partial').length
  return Math.round(((done + partial * 0.5) / blocks.length) * 100)
}

export function getTaskTypeColor(type) {
  const map = {
    daily: '#34d399',
    weekly: '#fbbf24',
    monthly: '#a78bfa',
    longterm: '#f87171',
    someday: '#6b6b6b',
  }
  return map[type] || '#6b6b6b'
}

export function getTaskTypeLabel(type) {
  const map = {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    longterm: 'Long Term',
    someday: 'Someday',
  }
  return map[type] || type
}
