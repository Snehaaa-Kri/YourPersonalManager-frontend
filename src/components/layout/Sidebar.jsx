import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, CheckSquare, Target, Calendar, BookOpen,
  Heart, TrendingUp, BarChart2, Briefcase, ChevronLeft,
  ChevronRight, Sparkles, PanelLeftClose, PanelLeft, LogOut,
} from 'lucide-react'
import useStore from '../../store/useStore'
import { format } from 'date-fns'

const NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Tasks', icon: CheckSquare, path: '/tasks' },
  { label: 'Goals', icon: Target, path: '/goals' },
  { label: 'Planner', icon: Calendar, path: '/planner' },
  { label: 'Journal', icon: BookOpen, path: '/journal' },
  { label: 'Gratitude', icon: Heart, path: '/gratitude' },
  { label: 'Improvements', icon: TrendingUp, path: '/improvements' },
  { label: 'Analytics', icon: BarChart2, path: '/analytics' },
  { label: 'Placement Hub', icon: Briefcase, path: '/placement' },
]

export default function Sidebar() {
  const sidebarCollapsed = useStore((s) => s.sidebarCollapsed)
  const setSidebarCollapsed = useStore((s) => s.setSidebarCollapsed)
  const user = useStore((s) => s.user)
  const logout = useStore((s) => s.logout)

  const today = format(new Date(), 'EEE, MMM d')
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'S'

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 56 : 220 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="fixed top-0 left-0 h-full z-40 flex flex-col"
      style={{
        background: '#111111',
        borderRight: '1px solid #1e1e1e',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center px-3 py-4 gap-3"
        style={{ borderBottom: '1px solid #1e1e1e', minHeight: 56 }}
      >
        <div
          className="flex-shrink-0 flex items-center justify-center rounded-lg"
          style={{ width: 32, height: 32, background: '#1a1a1a', border: '1px solid #2a2a2a' }}
        >
          <Sparkles size={15} style={{ color: '#34d399' }} />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <p style={{ fontSize: 15, fontWeight: 600, color: '#e8e8e6', lineHeight: 1 }}>
                Personal OS
              </p>
              <p style={{ fontSize: 13, color: '#4a4a4a', marginTop: 2 }}>{today}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 px-2 overflow-y-auto overflow-x-hidden">
        <div style={{ fontSize: 12, fontWeight: 600, color: '#3a3a3a', padding: '8px 8px 4px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {!sidebarCollapsed && 'Workspace'}
        </div>
        {NAV.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            title={sidebarCollapsed ? label : undefined}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={16} className="nav-icon flex-shrink-0" />
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  style={{ fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap' }}
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div style={{ borderTop: '1px solid #1e1e1e', padding: 8 }}>
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="nav-item w-full"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: 14, whiteSpace: 'nowrap' }}
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          onClick={logout}
          className="nav-item w-full"
          style={{ color: '#f87171', marginTop: 4 }}
          title={sidebarCollapsed ? 'Log Out' : undefined}
        >
          <LogOut size={16} />
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: 14, whiteSpace: 'nowrap' }}
              >
                Log Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <div className="flex items-center gap-2 px-2 py-2" style={{ borderTop: '1px solid #1e1e1e', marginTop: 8 }}>
          <div
            className="flex-shrink-0 rounded-full flex items-center justify-center"
            style={{ width: 22, height: 22, background: '#1f1f1f', border: '1px solid #2a2a2a', fontSize: 12, color: '#34d399', fontWeight: 700 }}
          >
            {initial}
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="overflow-hidden"
              >
                <p style={{ fontSize: 14, fontWeight: 500, color: '#a0a0a0', whiteSpace: 'nowrap' }}>
                  {user?.name || 'Sneha Kumari'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  )
}
