export interface WorkoutSet {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
}

export interface ExerciseEntry {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

export interface MealEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  timestamp: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  exercises: ExerciseEntry[];
  meals: MealEntry[];
  totalCalories: number;
  totalProtein: number;
  targetCalories: number;
}

export type ViewState = 'dashboard' | 'log-workout' | 'log-meal' | 'history' | 'day-details' | 'routines';

export interface UserContextType {
  userId: string | null;
  loading: boolean;
}