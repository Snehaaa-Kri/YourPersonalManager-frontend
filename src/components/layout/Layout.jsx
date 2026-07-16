import { Outlet, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar'
import useStore from '../../store/useStore'
import { useEffect } from 'react'
import { format } from 'date-fns'

export default function Layout() {
  const isAuthenticated = useStore((s) => s.isAuthenticated)
  const sidebarCollapsed = useStore((s) => s.sidebarCollapsed)
  const setCommandOpen = useStore((s) => s.setCommandOpen)
  const setActiveDate = useStore((s) => s.setActiveDate)
  const location = useLocation()

  const loadCloudData = useStore((s) => s.loadCloudData)
  const token = useStore((s) => s.token)

  // Update today's date
  useEffect(() => {
    setActiveDate(format(new Date(), 'yyyy-MM-dd'))
  }, [])

  // Load cloud data on mount
  useEffect(() => {
    if (token) {
      loadCloudData()
    }
  }, [token])

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Protect all layout child routes
  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />
  }


  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0c0c0c' }}>
      <Sidebar />
      <main
        className="flex-1 overflow-y-auto"
        style={{
          marginLeft: sidebarCollapsed ? '56px' : '220px',
          transition: 'margin-left 0.25s cubic-bezier(0.4,0,0.2,1)',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="min-h-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
