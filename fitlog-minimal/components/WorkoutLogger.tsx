import React, { useState } from 'react';
import { ArrowLeft, Check, Trash2, Plus, Dumbbell, MoreHorizontal, X } from 'lucide-react';
import { DailyLog, ExerciseEntry, WorkoutSet } from '../types';
import { saveExercises } from '../firebase';

interface WorkoutLoggerProps {
  userId: string;
  dateStr: string;
  log: DailyLog | null;
  onBack: () => void;
}

// Modal for deletion confirmation
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, message: string }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-xl relative animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold text-white mb-2 tracking-tight">{title}</h3>
        <p className="text-zinc-400 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-4 rounded-full font-bold transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-4 rounded-full font-bold transition-colors">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal for adding a new Exercise Container
const AddExerciseModal = ({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (name: string) => void }) => {
  const [name, setName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-xl relative animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-bold text-white mb-4 tracking-tight">Add Exercise</h3>
        <input
          autoFocus
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Barbell Bicep Curl"
          className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 mb-6 placeholder:text-zinc-600"
        />
        <button 
          onClick={() => {
            if (name.trim()) {
              onSave(name);
              setName('');
            }
          }} 
          disabled={!name.trim()}
          className="w-full bg-cyan-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-4 rounded-full font-bold transition-colors shadow-lg shadow-cyan-900/20"
        >
          Create Exercise
        </button>
      </div>
    </div>
  );
};

// Modal for adding a Set to an Exercise
const AddSetModal = ({ isOpen, onClose, onSave, exerciseName }: { isOpen: boolean, onClose: () => void, onSave: (reps: number, weight: number) => void, exerciseName: string }) => {
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-xl relative animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-bold text-white mb-1 tracking-tight">Add Set</h3>
        <p className="text-zinc-500 text-sm mb-8">{exerciseName}</p>
        
        <div className="flex gap-4 mb-8">
          <div className="flex-1">
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Weight (lbs)</label>
            <input
              type="number"
              inputMode="decimal"
              autoFocus
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Reps</label>
            <input
              type="number"
              inputMode="numeric"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
        
        <button 
          onClick={() => {
            if (reps && weight) {
              onSave(parseInt(reps), parseFloat(weight));
              setReps('');
              setWeight('');
            }
          }} 
          disabled={!reps || !weight}
          className="w-full bg-cyan-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-4 rounded-full font-bold transition-colors shadow-lg shadow-cyan-900/20"
        >
          Add Set
        </button>
      </div>
    </div>
  );
};

export const WorkoutLogger: React.FC<WorkoutLoggerProps> = ({ userId, dateStr, log, onBack }) => {
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false);
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null); // For Adding Set
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'exercise' | 'set', exerciseId: string, setId?: string } | null>(null);

  const exercises = log?.exercises || [];

  const handleAddExercise = async (name: string) => {
    const newExercise: ExerciseEntry = {
      id: crypto.randomUUID(),
      name,
      sets: []
    };
    const updatedExercises = [...exercises, newExercise];
    await saveExercises(userId, dateStr, updatedExercises);
    setIsAddExerciseOpen(false);
  };

  const handleDeleteExercise = async (exerciseId: string) => {
    const updatedExercises = exercises.filter(ex => ex.id !== exerciseId);
    await saveExercises(userId, dateStr, updatedExercises);
  };

  const handleAddSet = async (reps: number, weight: number) => {
    if (!activeExerciseId) return;
    
    const newSet: WorkoutSet = {
      id: crypto.randomUUID(),
      reps,
      weight,
      completed: true
    };

    const updatedExercises = exercises.map(ex => {
      if (ex.id === activeExerciseId) {
        return { ...ex, sets: [...ex.sets, newSet] };
      }
      return ex;
    });

    await saveExercises(userId, dateStr, updatedExercises);
    setActiveExerciseId(null);
  };

  const handleDeleteSet = async (exerciseId: string, setId: string) => {
    const updatedExercises = exercises.map(ex => {
      if (ex.id === exerciseId) {
        return { ...ex, sets: ex.sets.filter(s => s.id !== setId) };
      }
      return ex;
    });
    await saveExercises(userId, dateStr, updatedExercises);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'exercise') {
      await handleDeleteExercise(deleteTarget.exerciseId);
    } else if (deleteTarget.type === 'set' && deleteTarget.setId) {
      await handleDeleteSet(deleteTarget.exerciseId, deleteTarget.setId);
    }
    setDeleteTarget(null);
  };

  const activeExerciseName = exercises.find(ex => ex.id === activeExerciseId)?.name || '';

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <AddExerciseModal 
        isOpen={isAddExerciseOpen} 
        onClose={() => setIsAddExerciseOpen(false)} 
        onSave={handleAddExercise} 
      />
      
      <AddSetModal
        isOpen={!!activeExerciseId}
        exerciseName={activeExerciseName}
        onClose={() => setActiveExerciseId(null)}
        onSave={handleAddSet}
      />

      <DeleteConfirmationModal 
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={deleteTarget?.type === 'exercise' ? "Delete Exercise?" : "Delete Set?"}
        message={deleteTarget?.type === 'exercise' ? "This will remove the exercise and all its sets." : "This will remove this set permanently."}
      />

      {/* Header */}
      <div className="flex items-center gap-4 mb-8 pt-4">
        <button onClick={onBack} className="p-3 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
           <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">Workout</h2>
           <h1 className="text-3xl font-bold text-white tracking-tight">Log Session</h1>
        </div>
      </div>

      {/* List of Exercises */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-32 space-y-4">
        {exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-600 border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
            <Dumbbell className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-sm font-medium">No exercises added yet</p>
          </div>
        ) : (
          exercises.map((ex) => (
            <div key={ex.id} className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-4 relative group backdrop-blur-sm">
              {/* Exercise Header */}
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-white pr-8 tracking-tight">{ex.name}</h3>
                <button 
                  onClick={() => setDeleteTarget({ type: 'exercise', exerciseId: ex.id })}
                  className="p-2 -mr-2 -mt-2 text-zinc-600 hover:text-red-500 rounded-full hover:bg-zinc-800/50 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Sets Header */}
              {ex.sets.length > 0 && (
                <div className="grid grid-cols-[30px_1fr_1fr_1fr_40px] text-xs font-bold text-zinc-500 mb-2 px-2 uppercase tracking-widest">
                  <div className="text-center">Set</div>
                  <div className="text-center">Lbs</div>
                  <div className="text-center">Reps</div>
                  <div></div>
                </div>
              )}

              {/* Sets List */}
              <div className="space-y-2">
                {ex.sets.map((set, idx) => (
                  <div key={set.id} className="grid grid-cols-[30px_1fr_1fr_1fr_40px] items-center bg-black/40 rounded-xl px-2 py-2.5 border border-zinc-800/50">
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-400 text-[10px] font-bold flex items-center justify-center border border-zinc-700">
                        {idx + 1}
                      </div>
                    </div>
                    <div className="font-bold text-white text-base text-center">{set.weight}</div>
                    <div className="font-bold text-white text-base text-center">{set.reps}</div>
                    <div className="text-zinc-600 text-xs"></div>
                    <div className="flex justify-end">
                       <button 
                        onClick={() => setDeleteTarget({ type: 'set', exerciseId: ex.id, setId: set.id })}
                        className="p-2 text-zinc-600 hover:text-red-500 transition-colors hover:bg-zinc-800/50 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Set Button */}
              <div className="mt-3">
                <button 
                  onClick={() => setActiveExerciseId(ex.id)}
                  className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-cyan-400 font-bold text-sm transition-colors py-2.5 px-4 rounded-full border border-zinc-700/50"
                >
                  <Plus className="w-4 h-4" />
                  Add Set
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Add Exercise Button (Bottom) */}
      <div className="fixed bottom-6 left-0 right-0 px-6 flex justify-center pointer-events-none z-20">
        <button
          onClick={() => setIsAddExerciseOpen(true)}
          className="pointer-events-auto bg-cyan-600 active:bg-cyan-700 text-white w-full max-w-md shadow-xl shadow-cyan-900/20 rounded-full py-5 flex items-center justify-center gap-2 font-bold text-lg transition-all active:scale-[0.98]"
        >
          <Plus className="w-6 h-6" />
          Add Exercise
        </button>
      </div>
    </div>
  );
};