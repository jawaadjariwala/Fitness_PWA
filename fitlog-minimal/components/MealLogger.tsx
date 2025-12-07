import React, { useState } from 'react';
import { ArrowLeft, Trash2, Beef, Plus, Utensils, X, Flame, Settings, Calculator, ChevronRight, ChevronDown } from 'lucide-react';
import { DailyLog, MealEntry } from '../types';
import { addMeal, deleteMeal, updateCalorieTarget } from '../firebase';

interface MealLoggerProps {
  userId: string;
  dateStr: string;
  log: DailyLog | null;
  onBack: () => void;
}

// --- Goal Calculator Modal ---

type CalculatorStep = 'select-method' | 'manual-input' | 'calc-input' | 'calc-result';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

const GoalCalculatorModal = ({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (target: number) => void }) => {
  const [step, setStep] = useState<CalculatorStep>('select-method');
  
  // Manual Input State
  const [manualTarget, setManualTarget] = useState('');

  // Calculator State
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weight, setWeight] = useState(''); // lbs
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [age, setAge] = useState('');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [calculatedResult, setCalculatedResult] = useState<number>(0);

  if (!isOpen) return null;

  const calculateTDEE = () => {
    // Mifflin-St Jeor Equation
    // Men: 10W (kg) + 6.25H (cm) - 5A + 5
    // Women: 10W (kg) + 6.25H (cm) - 5A - 161
    
    const wKg = parseFloat(weight) * 0.453592;
    const hCm = ((parseInt(heightFt) * 12) + parseInt(heightIn)) * 2.54;
    const aYrs = parseInt(age);

    let bmr = (10 * wKg) + (6.25 * hCm) - (5 * aYrs);
    
    if (gender === 'male') {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    const multipliers: Record<ActivityLevel, number> = {
      'sedentary': 1.2,      // Little or no exercise
      'light': 1.375,        // Light exercise 1-3 days/week
      'moderate': 1.55,      // Moderate exercise 3-5 days/week
      'active': 1.725,       // Hard exercise 6-7 days/week
      'very_active': 1.9     // Very hard exercise & physical job
    };

    const tdee = Math.round(bmr * multipliers[activity]);
    setCalculatedResult(tdee);
    setStep('calc-result');
  };

  const renderContent = () => {
    switch (step) {
      case 'select-method':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-6">Set Calorie Goal</h3>
            <button 
              onClick={() => setStep('manual-input')}
              className="w-full bg-zinc-800 hover:bg-zinc-700 p-4 rounded-2xl flex items-center justify-between group transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="bg-zinc-700 p-2 rounded-full">
                   <Settings className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-white">Set Manually</div>
                  <div className="text-xs text-zinc-500">Enter your own calorie target</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-white" />
            </button>

            <button 
              onClick={() => setStep('calc-input')}
              className="w-full bg-zinc-800 hover:bg-zinc-700 p-4 rounded-2xl flex items-center justify-between group transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="bg-zinc-700 p-2 rounded-full">
                   <Calculator className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-white">Calculate for Me</div>
                  <div className="text-xs text-zinc-500">Based on your weight, height & age</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-white" />
            </button>
          </div>
        );

      case 'manual-input':
        return (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <button onClick={() => setStep('select-method')} className="text-zinc-500 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="text-xl font-bold text-white">Manual Entry</h3>
            </div>
            
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Target Calories</label>
            <input
              autoFocus
              type="number"
              inputMode="numeric"
              value={manualTarget}
              onChange={(e) => setManualTarget(e.target.value)}
              placeholder="2000"
              className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 text-center text-3xl font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset mb-6"
            />
            
            <button 
              onClick={() => {
                if(manualTarget) {
                  onSave(parseInt(manualTarget));
                  onClose();
                }
              }}
              disabled={!manualTarget}
              className="w-full bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-4 rounded-full font-bold transition-colors shadow-lg shadow-emerald-900/20"
            >
              Set Goal
            </button>
          </div>
        );

      case 'calc-input':
        return (
          <div className="h-[400px] overflow-y-auto no-scrollbar px-1">
             <div className="flex items-center gap-2 mb-6">
              <button onClick={() => setStep('select-method')} className="text-zinc-500 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="text-xl font-bold text-white">Calculator</h3>
            </div>

            <div className="space-y-4">
              {/* Gender */}
              <div className="flex bg-zinc-950 rounded-2xl p-1 border border-zinc-800">
                <button 
                  onClick={() => setGender('male')}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${gender === 'male' ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-emerald-500/50' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Male
                </button>
                <button 
                  onClick={() => setGender('female')}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${gender === 'female' ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-emerald-500/50' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Female
                </button>
              </div>

              {/* Weight & Age */}
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">WEIGHT (LBS)</label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-3 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
                  />
                </div>
                 <div className="flex-1">
                  <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">AGE</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-3 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
                  />
                </div>
              </div>

              {/* Height */}
              <div>
                <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">HEIGHT</label>
                <div className="flex gap-4">
                   <div className="flex-1 relative">
                      <input
                        type="number"
                        placeholder="FT"
                        value={heightFt}
                        onChange={(e) => setHeightFt(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-3 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
                      />
                   </div>
                   <div className="flex-1 relative">
                      <input
                        type="number"
                        placeholder="IN"
                        value={heightIn}
                        onChange={(e) => setHeightIn(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-3 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
                      />
                   </div>
                </div>
              </div>

              {/* Activity */}
              <div>
                 <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">ACTIVITY LEVEL</label>
                 <div className="relative">
                   <select 
                    value={activity}
                    onChange={(e) => setActivity(e.target.value as ActivityLevel)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-3 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset appearance-none pr-10"
                   >
                     <option value="sedentary">Sedentary (Office Job)</option>
                     <option value="light">Lightly Active (1-3 days)</option>
                     <option value="moderate">Moderately Active (3-5 days)</option>
                     <option value="active">Active (6-7 days)</option>
                     <option value="very_active">Very Active (Physical Job)</option>
                   </select>
                   <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-zinc-500">
                     <ChevronDown className="w-5 h-5" />
                   </div>
                 </div>
              </div>

               <button 
                onClick={calculateTDEE}
                disabled={!weight || !age || !heightFt || !heightIn}
                className="w-full bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-4 rounded-full font-bold transition-colors mt-2"
              >
                Calculate
              </button>
            </div>
          </div>
        );

      case 'calc-result':
        return (
          <div className="text-center py-4">
            <h3 className="text-xl font-bold text-white mb-2">Recommended Goal</h3>
            <p className="text-zinc-400 text-sm mb-6">Based on your metrics and activity level.</p>
            
            <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 mb-8 inline-block min-w-[200px]">
              <div className="text-5xl font-bold text-white tracking-tighter">{calculatedResult}</div>
              <div className="text-emerald-500 font-bold text-sm mt-1 uppercase tracking-wider">Calories / Day</div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setStep('calc-input')}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-4 rounded-full font-bold transition-colors"
              >
                Back
              </button>
              <button 
                onClick={() => {
                  onSave(calculatedResult);
                  onClose();
                }}
                className="flex-[2] bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-full font-bold transition-colors shadow-lg shadow-emerald-900/20"
              >
                Use This Goal
              </button>
            </div>
          </div>
        );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-xl relative animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white z-10">
          <X className="w-5 h-5" />
        </button>
        {renderContent()}
      </div>
    </div>
  );
};


// --- Main Component ---

// Modal for adding a new Meal
const AddMealModal = ({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (meal: Omit<MealEntry, 'id' | 'timestamp'>) => Promise<void> }) => {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!name || !calories) return;
    
    setIsSubmitting(true);
    try {
      await onSave({
        name,
        calories: parseInt(calories),
        protein: protein ? parseInt(protein) : 0,
      });
      // Reset and close
      setName('');
      setCalories('');
      setProtein('');
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-xl relative animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-bold text-white mb-6 tracking-tight">Add Meal</h3>
        
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Food / Meal Name</label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Oatmeal & Eggs"
              className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset transition-all placeholder:text-zinc-600"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Calories</label>
              <input
                type="number"
                inputMode="numeric"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="e.g. 450"
                className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset transition-all font-bold"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Protein (g)</label>
              <input
                type="number"
                inputMode="numeric"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="e.g. 30"
                className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset transition-all font-bold"
              />
            </div>
          </div>
        </div>
        
        <button 
          onClick={handleSubmit}
          disabled={!name || !calories || isSubmitting}
          className="w-full bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-4 rounded-full font-bold transition-colors mt-8 flex justify-center items-center gap-2 shadow-lg shadow-emerald-900/20"
        >
          {isSubmitting ? 'Adding...' : 'Add Meal'}
        </button>
      </div>
    </div>
  );
};

// Internal Component: Delete Confirmation Modal
const DeleteModal = ({ isOpen, onClose, onConfirm }: { isOpen: boolean, onClose: () => void, onConfirm: () => void }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-xl scale-100 animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold text-white mb-2 tracking-tight">Delete Meal?</h3>
        <p className="text-zinc-400 text-sm mb-6">This will update your daily total.</p>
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

export const MealLogger: React.FC<MealLoggerProps> = ({ userId, dateStr, log, onBack }) => {
  const [isAddMealOpen, setIsAddMealOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<MealEntry | null>(null);

  const handleAddMeal = async (mealData: Omit<MealEntry, 'id' | 'timestamp'>) => {
    try {
      const newMeal: MealEntry = {
        id: crypto.randomUUID(),
        ...mealData,
        timestamp: Date.now(),
      };
      await addMeal(userId, dateStr, newMeal);
    } catch (err) {
      console.error(err);
      alert("Failed to save meal.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    try {
      await deleteMeal(userId, dateStr, deleteItem);
      setDeleteItem(null);
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const handleSaveGoal = async (target: number) => {
    await updateCalorieTarget(userId, dateStr, target);
  };

  const meals = log?.meals || [];
  const totalCalories = log?.totalCalories || 0;
  const totalProtein = log?.totalProtein || 0;
  const targetCalories = log?.targetCalories || 2000;

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <AddMealModal 
        isOpen={isAddMealOpen} 
        onClose={() => setIsAddMealOpen(false)} 
        onSave={handleAddMeal} 
      />

      <DeleteModal 
        isOpen={!!deleteItem} 
        onClose={() => setDeleteItem(null)} 
        onConfirm={confirmDelete} 
      />

      <GoalCalculatorModal 
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={handleSaveGoal}
      />

      {/* Header */}
      <div className="flex items-center gap-4 mb-8 pt-4">
        <button onClick={onBack} className="p-3 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
           <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">Nutrition</h2>
           <h1 className="text-3xl font-bold text-white tracking-tight">Log Meal</h1>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-5 backdrop-blur-sm relative group">
           <button 
            onClick={() => setIsGoalModalOpen(true)}
            className="absolute top-4 right-4 p-1.5 bg-zinc-800/50 rounded-full text-zinc-500 hover:text-white hover:bg-zinc-700 transition-colors"
           >
             <Settings className="w-3.5 h-3.5" />
           </button>

           <div className="flex items-start justify-between mb-4">
              <div className="p-2 bg-emerald-500/10 rounded-full">
                <Flame className="w-5 h-5 text-emerald-500" />
              </div>
           </div>
           <div>
              <div className="flex items-baseline gap-1">
                 <div className="text-2xl font-bold text-white">{totalCalories}</div>
                 <div className="text-xs text-zinc-500">/ {targetCalories}</div>
              </div>
              <div className="text-xs text-zinc-500 font-medium">Calories</div>
           </div>
        </div>
        
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-5 backdrop-blur-sm">
           <div className="flex items-start justify-between mb-4">
              <div className="p-2 bg-rose-500/10 rounded-full">
                <Beef className="w-5 h-5 text-rose-500" />
              </div>
           </div>
           <div>
              <div className="text-2xl font-bold text-white">{totalProtein}g</div>
              <div className="text-xs text-zinc-500 font-medium">Protein</div>
           </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
        {meals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-600 border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
            <Utensils className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-sm font-medium">No meals added yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {meals.slice().reverse().map((meal) => (
              <div key={meal.id} className="bg-zinc-900/40 border border-zinc-800/60 backdrop-blur-sm rounded-3xl p-5 flex justify-between items-center group">
                <div>
                  <h4 className="font-bold text-white text-lg">{meal.name}</h4>
                  <p className="text-zinc-500 text-xs mt-1 font-medium">
                    {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                      <div className="text-emerald-400 font-bold text-base">
                        {meal.calories}
                        <span className="text-xs text-emerald-500/70 ml-1">kcal</span>
                      </div>
                      {meal.protein > 0 && (
                          <div className="text-zinc-400 text-xs font-bold">
                            {meal.protein}g Protein
                          </div>
                      )}
                  </div>
                  <button 
                    onClick={() => setDeleteItem(meal)}
                    className="p-2 text-zinc-600 hover:text-red-500 hover:bg-zinc-800/50 rounded-full transition-all"
                    aria-label="Delete meal"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Add Meal Button (Bottom) */}
      <div className="fixed bottom-6 left-0 right-0 px-6 flex justify-center pointer-events-none z-20">
        <button
          onClick={() => setIsAddMealOpen(true)}
          className="pointer-events-auto bg-emerald-600 active:bg-emerald-700 text-white w-full max-w-md shadow-xl shadow-emerald-900/20 rounded-full py-5 flex items-center justify-center gap-2 font-bold text-lg transition-all active:scale-[0.98]"
        >
          <Plus className="w-6 h-6" />
          Add Meal
        </button>
      </div>
    </div>
  );
};