import React from 'react';
import { ArrowLeft, Dumbbell, Utensils, Beef } from 'lucide-react';
import { DailyLog } from '../types';

interface DayDetailsProps {
  log: DailyLog;
  onBack: () => void;
}

export const DayDetails: React.FC<DayDetailsProps> = ({ log, onBack }) => {
  const formattedDate = new Date(log.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const totalSets = (log.exercises || []).reduce((acc, ex) => acc + (ex.sets ? ex.sets.length : 0), 0);

  return (
    <div className="flex flex-col h-full bg-black animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 pt-2">
        <button 
          onClick={onBack} 
          className="p-2 -ml-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-white">Log Details</h2>
          <p className="text-zinc-500 text-xs">{formattedDate}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4">
          {/* Calories Card */}
          <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2 text-emerald-500">
              <Utensils className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Calories</span>
            </div>
            <p className="text-2xl font-bold text-white">{log.totalCalories || 0}</p>
            <p className="text-xs text-zinc-500">kcal consumed</p>
          </div>
          
          {/* Protein Card (New) or Combined with Calories if space is tight, but here replacing Workout count in prominence? No, let's make it a 2x2 grid or add a 3rd card? 
             Let's try to fit Protein nicely. 
          */}
          <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2 text-rose-400">
              <Beef className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Protein</span>
            </div>
            <p className="text-2xl font-bold text-white">{log.totalProtein || 0}g</p>
            <p className="text-xs text-zinc-500">consumed</p>
          </div>

          <div className="col-span-2 bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2 text-blue-500">
              <Dumbbell className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Workouts</span>
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{log.exercises?.length || 0}</span>
                <span className="text-sm text-zinc-400">Exercises</span>
            </div>
            <p className="text-xs text-zinc-500 mt-1">{totalSets} total sets completed</p>
          </div>
        </div>

        {/* Exercises List */}
        <div>
          <h3 className="text-zinc-400 text-sm font-medium mb-3 flex items-center gap-2">
            <Dumbbell className="w-4 h-4" />
            Exercises
          </h3>
          {!log.exercises || log.exercises.length === 0 ? (
            <p className="text-zinc-600 text-sm italic pl-1">No exercises logged.</p>
          ) : (
            <div className="space-y-4">
              {log.exercises.map((ex) => (
                <div key={ex.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                  <h4 className="font-semibold text-white mb-3">{ex.name}</h4>
                  
                  {ex.sets && ex.sets.length > 0 ? (
                    <div className="space-y-2">
                       {/* Sets Table Header */}
                       <div className="grid grid-cols-[30px_1fr_1fr] text-xs font-medium text-zinc-500 uppercase tracking-wide px-2">
                         <div>#</div>
                         <div>Lbs</div>
                         <div>Reps</div>
                       </div>
                       
                       {/* Sets Rows */}
                       {ex.sets.map((set, idx) => (
                         <div key={set.id} className="grid grid-cols-[30px_1fr_1fr] items-center bg-black/40 rounded-lg px-2 py-2 border border-zinc-800/30">
                           <div className="text-zinc-500 text-xs font-bold">{idx + 1}</div>
                           <div className="text-white font-medium">{set.weight}</div>
                           <div className="text-white font-medium">{set.reps}</div>
                         </div>
                       ))}
                    </div>
                  ) : (
                    <p className="text-zinc-600 text-xs italic">No sets recorded.</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Meals List */}
        <div>
          <h3 className="text-zinc-400 text-sm font-medium mb-3 flex items-center gap-2">
             <Utensils className="w-4 h-4" />
             Meals
          </h3>
          {!log.meals || log.meals.length === 0 ? (
            <p className="text-zinc-600 text-sm italic pl-1">No meals logged.</p>
          ) : (
             <div className="space-y-3">
              {log.meals.slice().reverse().map((meal) => (
                <div key={meal.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-white">{meal.name}</h4>
                    <p className="text-zinc-500 text-xs mt-0.5">
                      {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-emerald-400 font-bold text-sm">
                        {meal.calories} kcal
                    </span>
                    {(meal.protein || 0) > 0 && (
                        <span className="text-zinc-500 text-xs font-medium">
                            {meal.protein}g protein
                        </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};