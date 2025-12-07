import React, { useEffect, useState } from 'react';
import { getHistoryLogs } from '../firebase';
import { DailyLog } from '../types';
import { Calendar, ChevronRight } from 'lucide-react';

interface HistoryProps {
  userId: string;
  onSelectLog: (log: DailyLog) => void;
}

export const History: React.FC<HistoryProps> = ({ userId, onSelectLog }) => {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const fetchedLogs = await getHistoryLogs(userId);
        setLogs(fetchedLogs);
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [userId]);

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-white mb-6">History</h2>
      
      {loading ? (
        <div className="text-center text-zinc-500 py-10">Loading history...</div>
      ) : logs.length === 0 ? (
        <div className="text-center text-zinc-600 py-12 bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-800">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No history found</p>
        </div>
      ) : (
        <div className="space-y-3 overflow-y-auto no-scrollbar pb-20">
          {logs.map((log) => (
            <button 
              key={log.date} 
              onClick={() => onSelectLog(log)}
              className="w-full text-left bg-zinc-900 border border-zinc-800 rounded-xl p-4 active:scale-[0.98] transition-all hover:bg-zinc-800 group"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-medium">
                  {new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 text-xs">{log.date}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                   <span className="text-zinc-300">{log.totalCalories || 0} kcal</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                   <span className="text-zinc-300">{(log.exercises || []).length} Exercises</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};