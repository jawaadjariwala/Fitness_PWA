import React from 'react';
import { DailyLog } from '../types';
import { Plus, Dumbbell, Utensils, Flame } from 'lucide-react';

interface DashboardProps {
  log: DailyLog | null;
  onNavigate: (view: 'log-workout' | 'log-meal') => void;
  currentDate: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ log, onNavigate, currentDate }) => {
  const calories = log?.totalCalories || 0;
  const target = log?.targetCalories || 2000;
  const progress = Math.min((calories / target) * 100, 100);
  
  const workoutCount = log?.exercises?.length || 0;
  
  const formattedDate = new Date(currentDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      {/* Header */}
      <div className="mb-8 pt-4">
        <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">Today</h2>
        <h1 className="text-3xl font-bold text-white tracking-tight">{formattedDate}</h1>
      </div>

      {/* Stats Area */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* Calorie Card */}
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
            <div 
              className="h-full bg-emerald-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <div className="flex justify-between items-start">
            <div className="p-2 bg-emerald-500/10 rounded-full">
              <Flame className="w-5 h-5 text-emerald-500" />
            </div>
            <span className="text-xs font-medium text-zinc-500">{Math.round(progress)}%</span>
          </div>

          <div>
            <div className="text-2xl font-bold text-white">{calories}</div>
            <div className="text-xs text-zinc-500 font-medium">kcal consumed</div>
          </div>
        </div>

        {/* Workout Card */}
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-5 flex flex-col justify-between h-32">
           <div className="flex justify-between items-start">
            <div className="p-2 bg-cyan-500/10 rounded-full">
              <Dumbbell className="w-5 h-5 text-cyan-500" />
            </div>
          </div>

          <div>
            <div className="text-2xl font-bold text-white">{workoutCount}</div>
            <div className="text-xs text-zinc-500 font-medium">{workoutCount === 1 ? 'Workout' : 'Workouts'}</div>
          </div>
        </div>
      </div>

      {/* Main Content / Empty State Visualization */}
      <div className="flex-1 flex flex-col items-center justify-center text-center pb-8 opacity-80">
        <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 border border-zinc-800 shadow-2xl">
          <Dumbbell className="w-10 h-10 text-zinc-600" />
        </div>
        <h3 className="text-zinc-300 font-medium mb-2">Ready to train?</h3>
        <p className="text-zinc-500 text-sm max-w-[200px]">
          Track your sets, reps, and nutrition to hit your goals.
        </p>
      </div>

      {/* Action Buttons - Aesthetic Pill Style */}
      <div className="flex flex-col gap-4 pb-6">
        <button
          onClick={() => onNavigate('log-workout')}
          className="w-full bg-cyan-600 active:bg-cyan-700 active:scale-[0.98] text-white rounded-full p-4 flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/20 transition-all"
        >
          <Plus className="w-6 h-6" />
          <span className="text-lg font-bold tracking-wide">Add Workout</span>
        </button>

        <button
          onClick={() => onNavigate('log-meal')}
          className="w-full bg-zinc-900 active:bg-zinc-800 active:scale-[0.98] border border-zinc-800 text-zinc-300 rounded-full p-4 flex items-center justify-center gap-2 transition-all hover:text-white"
        >
          <Utensils className="w-5 h-5" />
          <span className="text-lg font-semibold tracking-wide">Log Meal</span>
        </button>
      </div>
    </div>
  );
};