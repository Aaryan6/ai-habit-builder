import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HabitPlan, HabitFormData, UserProgress, Badge, BADGES, TaskStatus } from '../types';

interface HabitState {
  plans: HabitPlan[];
  currentPlanId: string | null;
  formData: Partial<HabitFormData>;
  userProgress: UserProgress;
  isGenerating: boolean;

  // Actions
  setFormData: (data: Partial<HabitFormData>) => void;
  resetFormData: () => void;
  addPlan: (plan: HabitPlan) => void;
  setCurrentPlan: (planId: string | null) => void;
  updateTaskStatus: (planId: string, taskId: string, status: TaskStatus) => void;
  updateTaskNotes: (planId: string, taskId: string, notes: string) => void;
  deletePlan: (planId: string) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  checkAndUpdateStreak: (planId: string) => void;
  getCurrentPlan: () => HabitPlan | null;
}

const initialProgress: UserProgress = {
  totalPlans: 0,
  completedPlans: 0,
  currentStreak: 0,
  longestStreak: 0,
  totalTasksCompleted: 0,
  badges: [],
};

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      plans: [],
      currentPlanId: null,
      formData: {},
      userProgress: initialProgress,
      isGenerating: false,

      setFormData: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data },
        })),

      resetFormData: () => set({ formData: {} }),

      addPlan: (plan) =>
        set((state) => {
          const newBadges = [...state.userProgress.badges];

          // Check for first plan badge
          if (state.plans.length === 0) {
            const badge = BADGES.find((b) => b.id === 'first_plan');
            if (badge && !newBadges.find((b) => b.id === 'first_plan')) {
              newBadges.push({ ...badge, unlockedAt: new Date().toISOString() });
            }
          }

          // Check for 5 plans badge
          if (state.plans.length === 4) {
            const badge = BADGES.find((b) => b.id === 'five_plans');
            if (badge && !newBadges.find((b) => b.id === 'five_plans')) {
              newBadges.push({ ...badge, unlockedAt: new Date().toISOString() });
            }
          }

          return {
            plans: [...state.plans, plan],
            currentPlanId: plan.id,
            userProgress: {
              ...state.userProgress,
              totalPlans: state.userProgress.totalPlans + 1,
              badges: newBadges,
            },
          };
        }),

      setCurrentPlan: (planId) => set({ currentPlanId: planId }),

      updateTaskStatus: (planId, taskId, status) =>
        set((state) => {
          const planIndex = state.plans.findIndex((p) => p.id === planId);
          if (planIndex === -1) return state;

          const plan = { ...state.plans[planIndex] };
          const taskIndex = plan.tasks.findIndex((t) => t.id === taskId);
          if (taskIndex === -1) return state;

          const task = { ...plan.tasks[taskIndex] };
          const wasCompleted = task.status === 'completed';
          task.status = status;

          if (status === 'completed') {
            task.completedAt = new Date().toISOString();
          }

          plan.tasks = [...plan.tasks];
          plan.tasks[taskIndex] = task;

          // Update completed days count
          const completedDays = new Set(
            plan.tasks.filter((t) => t.status === 'completed').map((t) => t.day)
          ).size;
          plan.completedDays = completedDays;

          // Calculate streak
          let streak = 0;
          const today = plan.currentDay;
          for (let day = today; day >= 1; day--) {
            const dayTasks = plan.tasks.filter((t) => t.day === day);
            const allCompleted = dayTasks.every((t) => t.status === 'completed');
            if (allCompleted && dayTasks.length > 0) {
              streak++;
            } else {
              break;
            }
          }
          plan.currentStreak = streak;
          if (streak > plan.longestStreak) {
            plan.longestStreak = streak;
          }

          const newPlans = [...state.plans];
          newPlans[planIndex] = plan;

          // Update badges
          const newBadges = [...state.userProgress.badges];
          const streakBadges = [
            { threshold: 3, id: 'streak_3' },
            { threshold: 7, id: 'streak_7' },
            { threshold: 15, id: 'streak_15' },
            { threshold: 30, id: 'streak_30' },
          ];

          for (const { threshold, id } of streakBadges) {
            if (streak >= threshold && !newBadges.find((b) => b.id === id)) {
              const badge = BADGES.find((b) => b.id === id);
              if (badge) {
                newBadges.push({ ...badge, unlockedAt: new Date().toISOString() });
              }
            }
          }

          return {
            plans: newPlans,
            userProgress: {
              ...state.userProgress,
              totalTasksCompleted: wasCompleted
                ? state.userProgress.totalTasksCompleted
                : status === 'completed'
                ? state.userProgress.totalTasksCompleted + 1
                : state.userProgress.totalTasksCompleted,
              currentStreak: Math.max(state.userProgress.currentStreak, streak),
              longestStreak: Math.max(state.userProgress.longestStreak, streak),
              badges: newBadges,
            },
          };
        }),

      updateTaskNotes: (planId, taskId, notes) =>
        set((state) => {
          const planIndex = state.plans.findIndex((p) => p.id === planId);
          if (planIndex === -1) return state;

          const plan = { ...state.plans[planIndex] };
          const taskIndex = plan.tasks.findIndex((t) => t.id === taskId);
          if (taskIndex === -1) return state;

          plan.tasks = [...plan.tasks];
          plan.tasks[taskIndex] = { ...plan.tasks[taskIndex], notes };

          const newPlans = [...state.plans];
          newPlans[planIndex] = plan;

          return { plans: newPlans };
        }),

      deletePlan: (planId) =>
        set((state) => ({
          plans: state.plans.filter((p) => p.id !== planId),
          currentPlanId: state.currentPlanId === planId ? null : state.currentPlanId,
        })),

      setIsGenerating: (isGenerating) => set({ isGenerating }),

      checkAndUpdateStreak: (planId) => {
        // Called to advance the day and check streaks
        set((state) => {
          const planIndex = state.plans.findIndex((p) => p.id === planId);
          if (planIndex === -1) return state;

          const plan = { ...state.plans[planIndex] };

          // Advance current day if not at the end
          if (plan.currentDay < plan.duration) {
            plan.currentDay += 1;
          }

          const newPlans = [...state.plans];
          newPlans[planIndex] = plan;

          return { plans: newPlans };
        });
      },

      getCurrentPlan: () => {
        const state = get();
        if (!state.currentPlanId) return null;
        return state.plans.find((p) => p.id === state.currentPlanId) || null;
      },
    }),
    {
      name: 'habit-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
