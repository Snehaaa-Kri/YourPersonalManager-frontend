import { cn } from '../../lib/utils'

// ─── Page Header ────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions, children }) {
  return (
    <div
      className="flex items-start justify-between"
      style={{ marginBottom: 28 }}
    >
      <div>
        <h1 style={{ fontSize: 23, fontWeight: 600, color: '#e8e8e6', lineHeight: 1.2 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 15, color: '#4a4a4a', marginTop: 4 }}>{subtitle}</p>
        )}
        {children}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

// ─── Card ────────────────────────────────────────────────────
export function Card({ children, className, style, onClick }) {
  return (
    <div
      className={cn('card', className)}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ─── Button ──────────────────────────────────────────────────
export function Button({
  children, onClick, variant = 'default', size = 'md',
  className, disabled, type = 'button', icon,
}) {
  const sizes = {
    xs: { padding: '3px 8px', fontSize: 13 },
    sm: { padding: '5px 10px', fontSize: 14 },
    md: { padding: '7px 14px', fontSize: 15 },
    lg: { padding: '10px 20px', fontSize: 16 },
    icon: { padding: '7px', fontSize: 15 },
  }

  const variants = {
    default: {
      background: '#1a1a1a',
      border: '1px solid #2a2a2a',
      color: '#e8e8e6',
    },
    primary: {
      background: '#34d399',
      border: '1px solid #34d399',
      color: '#0c0c0c',
    },
    ghost: {
      background: 'transparent',
      border: '1px solid transparent',
      color: '#6b6b6b',
    },
    danger: {
      background: 'rgba(248,113,113,0.1)',
      border: '1px solid rgba(248,113,113,0.2)',
      color: '#f87171',
    },
    amber: {
      background: 'rgba(251,191,36,0.1)',
      border: '1px solid rgba(251,191,36,0.2)',
      color: '#fbbf24',
    },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...sizes[size],
        ...variants[variant],
        borderRadius: 7,
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        transition: 'all 0.15s',
        fontFamily: 'inherit',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.filter = 'brightness(1.1)'
          if (variant === 'ghost') e.currentTarget.style.background = '#1a1a1a'
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.filter = ''
        if (variant === 'ghost') e.currentTarget.style.background = 'transparent'
      }}
      className={className}
    >
      {icon && icon}
      {children}
    </button>
  )
}

// ─── Badge ───────────────────────────────────────────────────
export function Badge({ children, color = '#34d399', bg }) {
  return (
    <span
      className="badge"
      style={{
        color,
        background: bg || `${color}18`,
        border: `1px solid ${color}30`,
      }}
    >
      {children}
    </span>
  )
}

// ─── Input ───────────────────────────────────────────────────
export function Input({
  value, onChange, placeholder, type = 'text',
  className, style, onKeyDown, autoFocus, ref,
}) {
  return (
    <input
      ref={ref}
      type={type}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      autoFocus={autoFocus}
      style={{
        background: '#141414',
        border: '1px solid #2a2a2a',
        borderRadius: 7,
        padding: '7px 12px',
        fontSize: 15,
        color: '#e8e8e6',
        outline: 'none',
        fontFamily: 'inherit',
        width: '100%',
        transition: 'border-color 0.15s',
        ...style,
      }}
      onFocus={(e) => (e.currentTarget.style.borderColor = '#34d399')}
      onBlur={(e) => (e.currentTarget.style.borderColor = '#2a2a2a')}
      className={className}
    />
  )
}

// ─── Textarea ────────────────────────────────────────────────
export function Textarea({ value, onChange, placeholder, rows = 3, style }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      style={{
        background: '#141414',
        border: '1px solid #2a2a2a',
        borderRadius: 7,
        padding: '8px 12px',
        fontSize: 15,
        color: '#e8e8e6',
        outline: 'none',
        fontFamily: 'inherit',
        width: '100%',
        resize: 'vertical',
        transition: 'border-color 0.15s',
        lineHeight: 1.6,
        ...style,
      }}
      onFocus={(e) => (e.currentTarget.style.borderColor = '#34d399')}
      onBlur={(e) => (e.currentTarget.style.borderColor = '#2a2a2a')}
    />
  )
}

// ─── Select ──────────────────────────────────────────────────
export function Select({ value, onChange, options, style }) {
  return (
    <select
      value={value}
      onChange={onChange}
      style={{
        background: '#141414',
        border: '1px solid #2a2a2a',
        borderRadius: 7,
        padding: '6px 10px',
        fontSize: 15,
        color: '#e8e8e6',
        outline: 'none',
        fontFamily: 'inherit',
        cursor: 'pointer',
        ...style,
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} style={{ background: '#141414' }}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

// ─── Modal ───────────────────────────────────────────────────
import { motion, AnimatePresence } from 'framer-motion'

export function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.18 }}
        style={{
          width,
          maxWidth: '90vw',
          maxHeight: '85vh',
          overflowY: 'auto',
          background: '#161616',
          border: '1px solid #2a2a2a',
          borderRadius: 12,
          padding: 24,
          position: 'relative',
          zIndex: 1,
          boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
        }}
      >
        {title && (
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: '#e8e8e6' }}>{title}</h2>
            <button
              onClick={onClose}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a4a', padding: 4 }}
            >
              ✕
            </button>
          </div>
        )}
        {children}
      </motion.div>
    </div>
  )
}

// ─── Progress Bar ────────────────────────────────────────────
export function ProgressBar({ value, color = '#34d399', height = 4 }) {
  return (
    <div className="progress-track" style={{ height }}>
      <div
        className="progress-fill"
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          height,
          background: color,
        }}
      />
    </div>
  )
}

// ─── Empty State ─────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      style={{ padding: '48px 24px' }}
    >
      {Icon && (
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: '#1a1a1a',
            border: '1px solid #2a2a2a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <Icon size={22} style={{ color: '#3a3a3a' }} />
        </div>
      )}
      <p style={{ fontSize: 16, fontWeight: 500, color: '#4a4a4a', marginBottom: 4 }}>{title}</p>
      {description && (
        <p style={{ fontSize: 14, color: '#3a3a3a', marginBottom: action ? 16 : 0 }}>{description}</p>
      )}
      {action && action}
    </div>
  )
}

// ─── Divider ─────────────────────────────────────────────────
export function Divider({ label }) {
  if (!label) {
    return <div style={{ height: 1, background: '#1e1e1e', margin: '8px 0' }} />
  }
  return (
    <div className="flex items-center gap-3" style={{ margin: '12px 0' }}>
      <div style={{ flex: 1, height: 1, background: '#1e1e1e' }} />
      <span style={{ fontSize: 13, color: '#3a3a3a', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 1, background: '#1e1e1e' }} />
    </div>
  )
}

// ─── Stat Card ───────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = '#34d399', sub }) {
  return (
    <div
      style={{
        background: '#141414',
        border: '1px solid #1e1e1e',
        borderRadius: 10,
        padding: '14px 16px',
      }}
    >
      <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
        <span style={{ fontSize: 13, color: '#4a4a4a', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
        {Icon && (
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: `${color}12`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={13} style={{ color }} />
          </div>
        )}
      </div>
      <p style={{ fontSize: 30, fontWeight: 700, color: '#e8e8e6', lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ fontSize: 13, color: '#4a4a4a', marginTop: 4 }}>{sub}</p>}
    </div>
  )
}

// ─── Checkbox ────────────────────────────────────────────────
export function Checkbox({ checked, onChange, size = 16 }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: size,
        height: size,
        borderRadius: 4,
        border: checked ? '2px solid #34d399' : '2px solid #2a2a2a',
        background: checked ? '#34d399' : 'transparent',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'all 0.15s',
        padding: 0,
      }}
    >
      {checked && (
        <svg width={size - 6} height={size - 6} viewBox="0 0 10 10" fill="none">
          <path d="M2 5l2.5 2.5L8 3" stroke="#0c0c0c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}
