import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import Goals from './pages/Goals'
import Planner from './pages/Planner'
import Journal from './pages/Journal'
import Gratitude from './pages/Gratitude'
import ImprovementLog from './pages/ImprovementLog'
import Analytics from './pages/Analytics'
import PlacementHub from './pages/PlacementHub'
import CompletedTasks from './pages/CompletedTasks'
import CommandPalette from './components/layout/CommandPalette'
import Auth from './pages/Auth'

export default function App() {
  return (
    <BrowserRouter>
      <CommandPalette />
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/completed" element={<CompletedTasks />} />
          <Route path="goals" element={<Goals />} />
          <Route path="planner" element={<Planner />} />
          <Route path="journal" element={<Journal />} />
          <Route path="gratitude" element={<Gratitude />} />
          <Route path="improvements" element={<ImprovementLog />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="placement" element={<PlacementHub />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
