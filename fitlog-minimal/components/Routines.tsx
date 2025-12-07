import React, { useState } from 'react';
import { ArrowLeft, ChevronRight, Dumbbell, Flame, BicepsFlexed, ArrowUpFromLine, ArrowDownToLine, PersonStanding, Activity, Sparkles } from 'lucide-react';

interface RoutineExercise {
  name: string;
  sets: number;
  reps: string;
  section?: string;
}

interface Routine {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  exercises: RoutineExercise[];
}

const ROUTINE_DATA: Routine[] = [
  {
    id: 'warmup',
    title: 'Warm Up & Stretch',
    description: 'Pre-workout activation & post-workout recovery.',
    icon: Sparkles,
    color: 'text-indigo-400',
    exercises: [
      // Pre-Workout
      { section: 'Pre-Workout (Dynamic)', name: 'Jumping Jacks', sets: 2, reps: '60 sec' },
      { section: 'Pre-Workout (Dynamic)', name: 'Arm Circles', sets: 2, reps: '30 sec' },
      { section: 'Pre-Workout (Dynamic)', name: 'Torso Twists', sets: 2, reps: '30 sec' },
      { section: 'Pre-Workout (Dynamic)', name: 'Leg Swings', sets: 2, reps: '15/leg' },
      { section: 'Pre-Workout (Dynamic)', name: 'Inchworms', sets: 2, reps: '10 reps' },
      
      // Post-Workout
      { section: 'Post-Workout (Static)', name: 'Hamstring Stretch', sets: 2, reps: '30 sec' },
      { section: 'Post-Workout (Static)', name: 'Quad Stretch', sets: 2, reps: '30 sec' },
      { section: 'Post-Workout (Static)', name: 'Chest Opener', sets: 2, reps: '30 sec' },
      { section: 'Post-Workout (Static)', name: 'Child\'s Pose', sets: 2, reps: '45 sec' },
      { section: 'Post-Workout (Static)', name: 'Cobra Stretch', sets: 2, reps: '45 sec' }
    ]
  },
  {
    id: 'push',
    title: 'Push Day',
    description: 'Chest, Shoulders & Triceps focus.',
    icon: ArrowUpFromLine,
    color: 'text-cyan-400',
    exercises: [
      { name: 'Barbell Bench Press', sets: 3, reps: '8-10' },
      { name: 'Overhead Press (OHP)', sets: 3, reps: '8-12' },
      { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12' },
      { name: 'Lateral Raises', sets: 3, reps: '15-20' },
      { name: 'Tricep Rope Pushdowns', sets: 3, reps: '12-15' }
    ]
  },
  {
    id: 'pull',
    title: 'Pull Day',
    description: 'Back & Biceps hypertrophy.',
    icon: ArrowDownToLine,
    color: 'text-emerald-400',
    exercises: [
      { name: 'Deadlift', sets: 3, reps: '5' },
      { name: 'Pull-Ups', sets: 3, reps: 'AMRAP' },
      { name: 'Barbell Rows', sets: 3, reps: '8-10' },
      { name: 'Face Pulls', sets: 3, reps: '15-20' },
      { name: 'Barbell Bicep Curls', sets: 3, reps: '10-12' }
    ]
  },
  {
    id: 'legs',
    title: 'Leg Day',
    description: 'Quads, Hamstrings & Glutes.',
    icon: PersonStanding,
    color: 'text-rose-400',
    exercises: [
      { name: 'Barbell Squat', sets: 3, reps: '5-8' },
      { name: 'Romanian Deadlift (RDL)', sets: 3, reps: '8-10' },
      { name: 'Leg Press', sets: 3, reps: '10-12' },
      { name: 'Walking Lunges', sets: 3, reps: '12 per leg' },
      { name: 'Standing Calf Raises', sets: 4, reps: '15-20' }
    ]
  },
  {
    id: 'full_body',
    title: 'Full Body',
    description: 'Compound movements for total body.',
    icon: Activity,
    color: 'text-yellow-400',
    exercises: [
      { name: 'Barbell Squat', sets: 3, reps: '8-10' },
      { name: 'Bench Press', sets: 3, reps: '8-10' },
      { name: 'Bent Over Row', sets: 3, reps: '8-10' },
      { name: 'Overhead Press', sets: 3, reps: '10-12' },
      { name: 'Dumbbell Lunges', sets: 3, reps: '12 per leg' }
    ]
  },
  {
    id: 'arms',
    title: 'Arm Blaster',
    description: 'Focused Bicep & Tricep isolation.',
    icon: BicepsFlexed,
    color: 'text-purple-400',
    exercises: [
      { name: 'Barbell Curl', sets: 4, reps: '8-12' },
      { name: 'Skullcrushers', sets: 4, reps: '8-12' },
      { name: 'Hammer Curls', sets: 3, reps: '10-15' },
      { name: 'Tricep Dips', sets: 3, reps: 'Failure' },
      { name: 'Preacher Curls', sets: 3, reps: '12-15' }
    ]
  },
  {
    id: 'abs',
    title: 'Core & Abs',
    description: 'Stability and abdominal strength.',
    icon: Flame,
    color: 'text-orange-400',
    exercises: [
      { name: 'Hanging Leg Raises', sets: 3, reps: '10-15' },
      { name: 'Cable Crunches', sets: 3, reps: '12-15' },
      { name: 'Plank', sets: 3, reps: '60 sec' },
      { name: 'Russian Twists', sets: 3, reps: '20 total' },
      { name: 'Ab Wheel Rollout', sets: 3, reps: '10-12' }
    ]
  }
];

export const Routines: React.FC = () => {
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);

  if (selectedRoutine) {
    return (
      <div className="flex flex-col h-full animate-in fade-in duration-300 slide-in-from-right-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 pt-2">
          <button 
            onClick={() => setSelectedRoutine(null)} 
            className="p-3 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">Routine</h2>
            <h1 className="text-2xl font-bold text-white tracking-tight">{selectedRoutine.title}</h1>
          </div>
        </div>

        {/* Exercises List - Clean No-Icon Style */}
        <div className="flex-1 overflow-y-auto no-scrollbar pb-24 space-y-3">
          {selectedRoutine.exercises.map((ex, idx) => {
            // Check if we need to render a section header
            const showHeader = ex.section && (idx === 0 || selectedRoutine.exercises[idx - 1].section !== ex.section);
            
            return (
              <React.Fragment key={idx}>
                {showHeader && (
                  <h4 className={`text-xs font-bold uppercase tracking-widest mt-6 mb-2 ml-1 ${selectedRoutine.color}`}>
                    {ex.section}
                  </h4>
                )}
                
                <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-4 flex flex-row items-center justify-between backdrop-blur-sm hover:bg-zinc-900/60 transition-colors">
                  <h3 className="text-base font-bold text-white leading-tight pr-4">{ex.name}</h3>
                  
                  <div className="flex flex-col items-end shrink-0">
                    <span className={`text-sm font-bold ${selectedRoutine.color}`}>{ex.sets} Sets</span>
                    <span className="text-xs text-zinc-500 font-medium">
                      {ex.reps}
                      {!(ex.reps.includes('sec') || ex.reps.includes('min') || ex.reps.includes('reps')) && ' Reps'}
                    </span>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          
          <div className="mt-8 p-6 rounded-3xl bg-zinc-900/20 border border-dashed border-zinc-800 text-center">
            <p className="text-zinc-500 text-sm">
              Note: Warm up properly before starting your working sets.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
       <div className="mb-6 pt-4">
        <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">Library</h2>
        <h1 className="text-3xl font-bold text-white tracking-tight">Routines</h1>
      </div>

      <div className="grid grid-cols-1 gap-3 overflow-y-auto no-scrollbar pb-24">
        {ROUTINE_DATA.map((routine) => {
          const Icon = routine.icon;
          return (
            <button
              key={routine.id}
              onClick={() => setSelectedRoutine(routine)}
              className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-4 text-left transition-all active:scale-[0.98] hover:bg-zinc-900/60 group flex items-center gap-4"
            >
              <div className={`p-3 bg-zinc-950 rounded-xl border border-zinc-800 ${routine.color} shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-white leading-tight mb-0.5">{routine.title}</h3>
                <p className="text-xs text-zinc-500 font-medium truncate">{routine.description}</p>
              </div>

              <div className="text-zinc-600 group-hover:text-zinc-400 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};