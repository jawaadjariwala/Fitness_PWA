import React, { useEffect, useState } from 'react';
import { Activity, LayoutDashboard, History as HistoryIcon, BookOpen } from 'lucide-react';
import { subscribeToAuth, signInUser, subscribeToDailyLog } from './firebase';
import { DailyLog, ViewState } from './types';
import { Dashboard } from './components/Dashboard';
import { WorkoutLogger } from './components/WorkoutLogger';
import { MealLogger } from './components/MealLogger';
import { History } from './components/History';
import { DayDetails } from './components/DayDetails';
import { Routines } from './components/Routines';

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [currentLog, setCurrentLog] = useState<DailyLog | null>(null);
  const [selectedHistoryLog, setSelectedHistoryLog] = useState<DailyLog | null>(null);
  
  // Format today's date as YYYY-MM-DD
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  // Auth Effect
  useEffect(() => {
    // Subscribe to auth state changes using our wrapper
    const unsubscribe = subscribeToAuth(async (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        // Auto sign-in if no user
        const u = await signInUser();
        if (u) setUserId(u.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  // Data Subscription Effect
  useEffect(() => {
    if (!userId) return;

    // Subscribe to the daily log using our abstraction
    // This handles both Real Firestore and Mock LocalStorage
    const unsubscribe = subscribeToDailyLog(userId, dateStr, (log) => {
      setCurrentLog(log);
    });

    return () => unsubscribe();
  }, [userId, dateStr]);

  const handleHistorySelect = (log: DailyLog) => {
    setSelectedHistoryLog(log);
    setCurrentView('day-details');
  };

  const renderContent = () => {
    if (!userId) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-zinc-500">
          <Activity className="w-12 h-12 mb-4 animate-pulse text-blue-500" />
          <p>Initializing secure session...</p>
        </div>
      );
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            log={currentLog} 
            onNavigate={setCurrentView} 
            currentDate={dateStr}
          />
        );
      case 'log-workout':
        return (
          <WorkoutLogger 
            userId={userId} 
            dateStr={dateStr} 
            log={currentLog} 
            onBack={() => setCurrentView('dashboard')} 
          />
        );
      case 'log-meal':
        return (
          <MealLogger 
            userId={userId} 
            dateStr={dateStr} 
            log={currentLog} 
            onBack={() => setCurrentView('dashboard')} 
          />
        );
      case 'history':
        return <History userId={userId} onSelectLog={handleHistorySelect} />;
      case 'day-details':
        return selectedHistoryLog ? (
          <DayDetails 
            log={selectedHistoryLog} 
            onBack={() => setCurrentView('history')} 
          />
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-500">Log not found</div>
        );
      case 'routines':
        return <Routines />;
      default:
        return <Dashboard log={currentLog} onNavigate={setCurrentView} currentDate={dateStr} />;
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-200 flex justify-center">
      {/* Mobile container constraint */}
      <div className="w-full max-w-md h-screen bg-black flex flex-col relative shadow-2xl overflow-hidden">
        
        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-hidden">
          {renderContent()}
        </main>

        {/* Bottom Navigation */}
        {userId && (currentView === 'dashboard' || currentView === 'history' || currentView === 'routines') && (
          <nav className="h-20 bg-zinc-900/90 backdrop-blur-md border-t border-zinc-800 flex items-center justify-around px-6 pb-4 pt-2 z-50">
            <button 
              onClick={() => setCurrentView('dashboard')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${currentView === 'dashboard' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <LayoutDashboard className="w-6 h-6" />
              <span className="text-[10px] font-medium tracking-wide">Today</span>
            </button>
            
            <button 
              onClick={() => setCurrentView('routines')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${currentView === 'routines' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <BookOpen className="w-6 h-6" />
              <span className="text-[10px] font-medium tracking-wide">Routines</span>
            </button>

            <button 
              onClick={() => setCurrentView('history')}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${currentView === 'history' ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <HistoryIcon className="w-6 h-6" />
              <span className="text-[10px] font-medium tracking-wide">History</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}