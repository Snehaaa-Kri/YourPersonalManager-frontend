import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format } from 'date-fns'
import { api } from '../lib/api'

const today = () => format(new Date(), 'yyyy-MM-dd')

const useStore = create(
  persist(
    (set, get) => ({
      // ─── Tasks ───────────────────────────────────────────────
      tasks: [],
      completedTasks: [],

      addTask: (task) =>
        set((s) => ({
          tasks: [
            ...s.tasks,
            {
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              completedAt: null,
              status: 'active',
              priority: 'medium',
              tags: [],
              notes: '',
              progress: 0,
              ...task,
            },
          ],
        })),

      updateTask: (id, updates) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      completeTask: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          completedTasks: [
            ...s.completedTasks,
            { ...task, completedAt: new Date().toISOString(), status: 'completed' },
          ],
        }))
      },

      undoCompleteTask: (id) => {
        const task = get().completedTasks.find((t) => t.id === id)
        if (!task) return
        set((s) => ({
          completedTasks: s.completedTasks.filter((t) => t.id !== id),
          tasks: [{ ...task, completedAt: null, status: 'active' }, ...s.tasks],
        }))
      },

      deleteTask: (id) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
        })),

      reorderTasks: (tasks) => set({ tasks }),

      // ─── Goals ───────────────────────────────────────────────
      goals: [],
      focusGoal: null,

      setFocusGoal: (goal) => set({ focusGoal: goal }),

      addGoal: (goal) =>
        set((s) => ({
          goals: [
            ...s.goals,
            {
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              status: 'active',
              progress: 0,
              milestones: [],
              ...goal,
            },
          ],
        })),

      updateGoal: (id, updates) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
        })),

      deleteGoal: (id) =>
        set((s) => ({
          goals: s.goals.filter((g) => g.id !== id),
          focusGoal: s.focusGoal?.id === id ? null : s.focusGoal,
        })),

      addMilestone: (goalId, milestone) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: [
                    ...g.milestones,
                    { id: crypto.randomUUID(), done: false, ...milestone },
                  ],
                }
              : g
          ),
        })),

      toggleMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.map((m) =>
                    m.id === milestoneId ? { ...m, done: !m.done } : m
                  ),
                }
              : g
          ),
        })),

      // ─── Planner ─────────────────────────────────────────────
      planner: {},
      // Track which dates have been auto-imported from the ideal day
      plannerImported: {},  // { 'yyyy-MM-dd': idealDayVersion }

      // Ideal Day — template created once, auto-imported into each day
      idealDay: [],
      idealDayVersion: 0,  // increments on every ideal day change

      // activeTimers: { [blockId]: { startedAt, date, pausedAt?, elapsed (ms so far) } }
      activeTimers: {},

      addTimeBlock: (date, block) =>
        set((s) => ({
          planner: {
            ...s.planner,
            [date]: [
              ...(s.planner[date] || []),
              {
                id: crypto.randomUUID(),
                status: 'planned',
                actualStart: null,
                actualEnd: null,
                actualMinutes: null,
                ...block,
              },
            ],
          },
        })),

      updateTimeBlock: (date, id, updates) =>
        set((s) => ({
          planner: {
            ...s.planner,
            [date]: (s.planner[date] || []).map((b) =>
              b.id === id ? { ...b, ...updates } : b
            ),
          },
        })),

      deleteTimeBlock: (date, id) =>
        set((s) => ({
          planner: {
            ...s.planner,
            [date]: (s.planner[date] || []).filter((b) => b.id !== id),
          },
        })),

      reorderBlocks: (date, blocks) =>
        set((s) => ({ planner: { ...s.planner, [date]: blocks } })),

      // ─── Ideal Day Template ──────────────────────────────────
      addIdealBlock: (block) =>
        set((s) => ({
          idealDay: [
            ...s.idealDay,
            { id: crypto.randomUUID(), color: '#34d399', ...block },
          ],
          idealDayVersion: s.idealDayVersion + 1,
        })),

      updateIdealBlock: (id, updates) =>
        set((s) => ({
          idealDay: s.idealDay.map((b) => (b.id === id ? { ...b, ...updates } : b)),
          idealDayVersion: s.idealDayVersion + 1,
        })),

      deleteIdealBlock: (id) =>
        set((s) => ({
          idealDay: s.idealDay.filter((b) => b.id !== id),
          idealDayVersion: s.idealDayVersion + 1,
        })),

      reorderIdealBlocks: (blocks) =>
        set((s) => ({ idealDay: blocks, idealDayVersion: s.idealDayVersion + 1 })),

      // Auto-import: only imports if this date hasn't been imported with current version
      autoImportIdealDay: (date) =>
        set((s) => {
          const currentVersion = s.idealDayVersion
          const importedVersion = s.plannerImported[date]
          // Skip if already imported with current or newer version, or if date is in the past
          // and was already imported with any version (preserve history)
          const todayStr = format(new Date(), 'yyyy-MM-dd')
          const isPast = date < todayStr
          if (isPast && importedVersion !== undefined) return {}
          if (importedVersion === currentVersion) return {}
          if (s.idealDay.length === 0) return {}

          // For past dates, never re-import
          if (isPast) return {}

          // For today & future: if already has blocks from a different version, replace them
          const existingBlocks = s.planner[date] || []
          const imported = s.idealDay.map((b) => {
            const match = existingBlocks.find(
              (ex) => ex.templateId === b.id || (ex.title === b.title && ex.startTime === b.startTime)
            )
            return {
              ...b,
              id: match ? match.id : crypto.randomUUID(),
              templateId: b.id,
              status: match ? match.status : 'planned',
              actualStart: match ? match.actualStart : null,
              actualEnd: match ? match.actualEnd : null,
              actualMinutes: match ? match.actualMinutes : null,
              elapsedMs: match ? match.elapsedMs : 0,
            }
          })

          // Keep any manually-added blocks (those without templateId match)
          const existingManual = existingBlocks.filter(
            (b) => b.manuallyAdded
          )

          return {
            planner: {
              ...s.planner,
              [date]: [...imported, ...existingManual],
            },
            plannerImported: {
              ...s.plannerImported,
              [date]: currentVersion,
            },
          }
        }),

      // Manual import (force)
      importIdealDay: (date, overwrite = false) =>
        set((s) => {
          const existingBlocks = s.planner[date] || []
          const imported = s.idealDay.map((b) => {
            const match = overwrite ? null : existingBlocks.find(
              (ex) => ex.templateId === b.id || (ex.title === b.title && ex.startTime === b.startTime)
            )
            return {
              ...b,
              id: match ? match.id : crypto.randomUUID(),
              templateId: b.id,
              status: match ? match.status : 'planned',
              actualStart: match ? match.actualStart : null,
              actualEnd: match ? match.actualEnd : null,
              actualMinutes: match ? match.actualMinutes : null,
              elapsedMs: match ? match.elapsedMs : 0,
            }
          })
          return {
            planner: {
              ...s.planner,
              [date]: overwrite ? imported : [
                ...imported,
                ...existingBlocks.filter(ex => !imported.some(imp => imp.id === ex.id))
              ],
            },
            plannerImported: {
              ...s.plannerImported,
              [date]: s.idealDayVersion,
            },
          }
        }),

      // ─── Timer Actions ───────────────────────────────────────
      startTimer: (blockId, date) =>
        set((s) => {
          const existing = s.activeTimers[blockId]
          return {
            activeTimers: {
              ...s.activeTimers,
              [blockId]: {
                startedAt: new Date().toISOString(),
                date,
                elapsed: existing?.elapsed || 0,
                pausedAt: null,
              },
            },
            planner: {
              ...s.planner,
              [date]: (s.planner[date] || []).map((b) =>
                b.id === blockId
                  ? { ...b, status: 'in-progress', actualStart: b.actualStart || new Date().toISOString() }
                  : b
              ),
            },
          }
        }),

      pauseTimer: (blockId) =>
        set((s) => {
          const timer = s.activeTimers[blockId]
          if (!timer || timer.pausedAt) return {}
          const now = new Date()
          const sessionMs = now - new Date(timer.startedAt)
          return {
            activeTimers: {
              ...s.activeTimers,
              [blockId]: {
                ...timer,
                pausedAt: now.toISOString(),
                elapsed: (timer.elapsed || 0) + sessionMs,
              },
            },
          }
        }),

      resumeTimer: (blockId) =>
        set((s) => {
          const timer = s.activeTimers[blockId]
          if (!timer || !timer.pausedAt) return {}
          return {
            activeTimers: {
              ...s.activeTimers,
              [blockId]: {
                ...timer,
                startedAt: new Date().toISOString(),
                pausedAt: null,
              },
            },
          }
        }),

      stopTimer: (blockId, date, finalStatus, actualMinutes) =>
        set((s) => {
          const timer = s.activeTimers[blockId]
          let totalElapsed = timer?.elapsed || 0
          if (timer && !timer.pausedAt) {
            totalElapsed += new Date() - new Date(timer.startedAt)
          }
          const timers = { ...s.activeTimers }
          delete timers[blockId]
          return {
            activeTimers: timers,
            planner: {
              ...s.planner,
              [date]: (s.planner[date] || []).map((b) =>
                b.id === blockId
                  ? {
                      ...b,
                      status: finalStatus || b.status,
                      actualEnd: new Date().toISOString(),
                      actualMinutes: actualMinutes ?? Math.round(totalElapsed / 60000),
                      elapsedMs: totalElapsed,
                    }
                  : b
              ),
            },
          }
        }),

      // ─── Journal ─────────────────────────────────────────────
      journals: {},

      saveJournal: (date, content) =>
        set((s) => ({
          journals: {
            ...s.journals,
            [date]: {
              content,
              savedAt: new Date().toISOString(),
              date,
            },
          },
        })),

      // ─── Gratitude ───────────────────────────────────────────
      gratitude: {},

      saveGratitude: (date, entries) =>
        set((s) => ({
          gratitude: {
            ...s.gratitude,
            [date]: { entries, savedAt: new Date().toISOString(), date },
          },
        })),

      // ─── Improvement Log ─────────────────────────────────────
      improvements: [],

      addImprovement: (item) =>
        set((s) => ({
          improvements: [
            { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...item },
            ...s.improvements,
          ],
        })),

      updateImprovement: (id, updates) =>
        set((s) => ({
          improvements: s.improvements.map((i) => (i.id === id ? { ...i, ...updates } : i)),
        })),

      deleteImprovement: (id) =>
        set((s) => ({
          improvements: s.improvements.filter((i) => i.id !== id),
        })),

      // ─── Placement Hub ───────────────────────────────────────
      companies: [],
      dsaProblems: [],
      csSubjects: {
        OS: [],
        DBMS: [],
        CN: [],
        OOP: [],
      },
      mockInterviews: [],
      oaAttempts: [],

      addCompany: (company) =>
        set((s) => ({
          companies: [
            ...s.companies,
            { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...company },
          ],
        })),

      updateCompany: (id, updates) =>
        set((s) => ({
          companies: s.companies.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteCompany: (id) =>
        set((s) => ({ companies: s.companies.filter((c) => c.id !== id) })),

      addDsaProblem: (problem) =>
        set((s) => ({
          dsaProblems: [
            ...s.dsaProblems,
            { id: crypto.randomUUID(), solved: false, createdAt: new Date().toISOString(), ...problem },
          ],
        })),

      toggleDsaProblem: (id) =>
        set((s) => ({
          dsaProblems: s.dsaProblems.map((p) =>
            p.id === id ? { ...p, solved: !p.solved } : p
          ),
        })),

      toggleCsSubjectTopic: (subject, topicId) =>
        set((s) => ({
          csSubjects: {
            ...s.csSubjects,
            [subject]: s.csSubjects[subject].map((t) =>
              t.id === topicId ? { ...t, done: !t.done } : t
            ),
          },
        })),

      initCsTopics: (subject, topics) =>
        set((s) => ({
          csSubjects: {
            ...s.csSubjects,
            [subject]: topics,
          },
        })),

      addMockInterview: (interview) =>
        set((s) => ({
          mockInterviews: [
            { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...interview },
            ...s.mockInterviews,
          ],
        })),

      addOaAttempt: (attempt) =>
        set((s) => ({
          oaAttempts: [
            { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...attempt },
            ...s.oaAttempts,
          ],
        })),

      updateOaAttempt: (id, updates) =>
        set((s) => ({
          oaAttempts: s.oaAttempts.map((o) => (o.id === id ? { ...o, ...updates } : o)),
        })),

      // ─── UI State ────────────────────────────────────────────
      sidebarCollapsed: false,
      commandOpen: false,
      activeDate: today(),

      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      setCommandOpen: (v) => set({ commandOpen: v }),
      setActiveDate: (d) => set({ activeDate: d }),

      // ─── Auth & Cloud Sync ───────────────────────────────────
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      syncError: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      setSyncError: (err) => set({ syncError: err }),

      login: async (login, password) => {
        set({ isLoading: true, syncError: null });
        try {
          const response = await api.login(login, password);
          if (response.success) {
            set({
              user: response.user,
              token: response.token,
              isAuthenticated: true,
              syncError: null
            });
            await get().loadCloudData();
          }
        } catch (err) {
          set({ syncError: err.message });
          throw err;
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (name, email, phone, password) => {
        set({ isLoading: true, syncError: null });
        try {
          const response = await api.register(name, email, phone, password);
          if (response.success) {
            set({
              user: response.user,
              token: response.token,
              isAuthenticated: true,
              syncError: null
            });
            await get().syncCloudData();
          }
        } catch (err) {
          set({ syncError: err.message });
          throw err;
        } finally {
          set({ isLoading: false });
        }
      },

      googleLogin: async (credential) => {
        set({ isLoading: true, syncError: null });
        try {
          const response = await api.googleLogin(credential);
          if (response.success) {
            set({
              user: response.user,
              token: response.token,
              isAuthenticated: true,
              syncError: null
            });
            await get().loadCloudData();
          }
        } catch (err) {
          set({ syncError: err.message });
          throw err;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          syncError: null,
          tasks: [],
          completedTasks: [],
          goals: [],
          focusGoal: null,
          planner: {},
          plannerImported: {},
          idealDay: [],
          idealDayVersion: 0,
          activeTimers: {},
          journals: {},
          gratitude: {},
          improvements: [],
          companies: [],
          dsaProblems: [],
          csSubjects: { OS: [], DBMS: [], CN: [], OOP: [] },
          mockInterviews: [],
          oaAttempts: []
        });
      },

      loadCloudData: async () => {
        const token = get().token;
        if (!token) return;
        set({ isLoading: true, syncError: null });
        try {
          window.isSyncingFromServer = true;
          const response = await api.fetchUserData(token);
          if (response.success && response.data) {
            const cloudData = response.data;
            const updates = {};
            const fields = [
              'tasks', 'completedTasks', 'goals', 'focusGoal',
              'planner', 'plannerImported', 'idealDay', 'idealDayVersion',
              'activeTimers', 'journals', 'gratitude', 'improvements',
              'companies', 'dsaProblems', 'csSubjects', 'mockInterviews',
              'oaAttempts'
            ];
            fields.forEach((f) => {
              if (cloudData[f] !== undefined) {
                updates[f] = cloudData[f];
              }
            });
            set(updates);
          }
        } catch (err) {
          console.error('Failed to load cloud data:', err.message);
          set({ syncError: err.message });
        } finally {
          set({ isLoading: false });
          setTimeout(() => {
            window.isSyncingFromServer = false;
          }, 100);
        }
      },

      syncCloudData: async () => {
        const token = get().token;
        const user = get().user;
        if (!token || !user) return;
        try {
          const state = get();
          const dataToSync = {
            tasks: state.tasks,
            completedTasks: state.completedTasks,
            goals: state.goals,
            focusGoal: state.focusGoal,
            planner: state.planner,
            plannerImported: state.plannerImported,
            idealDay: state.idealDay,
            idealDayVersion: state.idealDayVersion,
            activeTimers: state.activeTimers,
            journals: state.journals,
            gratitude: state.gratitude,
            improvements: state.improvements,
            companies: state.companies,
            dsaProblems: state.dsaProblems,
            csSubjects: state.csSubjects,
            mockInterviews: state.mockInterviews,
            oaAttempts: state.oaAttempts,
          };
          await api.saveUserData(token, dataToSync);
        } catch (err) {
          console.error('Failed to sync cloud data:', err.message);
        }
      },
    }),
    {
      name: 'personal-os-v1',
      version: 1,
      partialize: (state) => {
        const { isLoading, syncError, isSyncingFromServer, ...rest } = state;
        return rest;
      }
    }
  )
)

// Auto-sync subscriber
let syncTimeout = null;

useStore.subscribe((state, prevState) => {
  if (!state.token || !state.user || window.isSyncingFromServer) return;

  const fields = [
    'tasks', 'completedTasks', 'goals', 'focusGoal',
    'planner', 'plannerImported', 'idealDay', 'idealDayVersion',
    'activeTimers', 'journals', 'gratitude', 'improvements',
    'companies', 'dsaProblems', 'csSubjects', 'mockInterviews',
    'oaAttempts'
  ];

  const hasChanged = fields.some(f => state[f] !== prevState[f]);

  if (hasChanged) {
    if (syncTimeout) clearTimeout(syncTimeout);
    syncTimeout = setTimeout(() => {
      useStore.getState().syncCloudData();
    }, 1500);
  }
});

export default useStore
