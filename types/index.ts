export type Difficulty = 'easy' | 'medium' | 'hard';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'custom';
export type TaskStatus = 'pending' | 'completed' | 'skipped';

export interface DailyTask {
  id: string;
  day: number;
  title: string;
  description: string;
  duration: string;
  status: TaskStatus;
  completedAt?: string;
  notes?: string;
}

export interface WeeklyCheckpoint {
  week: number;
  title: string;
  description: string;
  milestone: string;
  completed: boolean;
}

export interface DailyMotivation {
  day: number;
  quote: string;
  tip: string;
}

export interface HabitPlan {
  id: string;
  goal: string;
  reason: string;
  duration: 7 | 14 | 30;
  difficulty: Difficulty;
  preferredTime: TimeOfDay;
  customTime?: string;
  tasks: DailyTask[];
  checkpoints: WeeklyCheckpoint[];
  motivations: DailyMotivation[];
  transformationSummary: string;
  createdAt: string;
  currentDay: number;
  currentStreak: number;
  longestStreak: number;
  completedDays: number;
}

export interface HabitFormData {
  goal: string;
  reason: string;
  duration: 7 | 14 | 30;
  difficulty: Difficulty;
  preferredTime: TimeOfDay;
  customTime?: string;
  extraContext?: string;
}

export interface UserProgress {
  totalPlans: number;
  completedPlans: number;
  currentStreak: number;
  longestStreak: number;
  totalTasksCompleted: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export const BADGES: Badge[] = [
  { id: 'streak_3', name: '3 Day Streak', description: 'Complete 3 days in a row', icon: 'flame' },
  { id: 'streak_7', name: 'Week Warrior', description: 'Complete 7 days in a row', icon: 'star' },
  { id: 'streak_15', name: 'Consistency King', description: 'Complete 15 days in a row', icon: 'crown' },
  { id: 'streak_30', name: 'Habit Master', description: 'Complete 30 days in a row', icon: 'trophy' },
  { id: 'first_plan', name: 'First Step', description: 'Create your first habit plan', icon: 'rocket' },
  { id: 'five_plans', name: 'Goal Setter', description: 'Create 5 habit plans', icon: 'target' },
];
