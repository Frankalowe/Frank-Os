"use client";

import { useState } from "react";
import { Activity, Plus, TrendingUp, CheckCircle2, Dumbbell, Pencil, Trash2, X, Check } from "lucide-react";
import { useStore } from "@/store";

export default function FitnessPage() {
  const [exercise, setExercise] = useState("Pushups");
  const [reps, setReps] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editType, setEditType] = useState("");
  const [editReps, setEditReps] = useState("");
  const { addFitnessLog, editFitnessLog, deleteFitnessLog, fitnessLogs } = useStore();

  const handleLogWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reps) return;
    setIsSubmitting(true);
    addFitnessLog(exercise, parseInt(reps, 10));
    setIsSubmitting(false);
    setReps("");
  };

  const startEdit = (id: string, type: string, reps: number) => {
    setEditingId(id);
    setEditType(type);
    setEditReps(reps.toString());
  };

  const saveEdit = () => {
    if (editingId && editReps) {
      editFitnessLog(editingId, editType, parseInt(editReps, 10));
      setEditingId(null);
    }
  };

  const exerciseOptions = ["Pushups", "Crunches", "Squats", "Pull-ups", "Burpees", "Plank (Seconds)", "Running (km)"];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <div className="p-2 bg-neutral-900 rounded-lg border border-border">
            <Activity className="w-6 h-6 text-cyan-400" />
          </div>
          Fitness Tracker
        </h1>
        <div className="text-sm font-medium text-neutral-400 bg-neutral-900 px-4 py-2 rounded-full border border-border">
          Weekly Target: <span className="text-white font-bold">300 Reps</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Log Workout Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800 transition-colors group-hover:bg-cyan-500"></div>
          <h2 className="text-lg font-semibold mb-6">Log New Set</h2>
          
          <form onSubmit={handleLogWorkout} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">Exercise Type</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Dumbbell className="w-4 h-4 text-neutral-500" />
                </div>
                <select
                  value={exercise}
                  onChange={(e) => setExercise(e.target.value)}
                  className="w-full bg-neutral-900 border border-border rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-medium appearance-none"
                >
                  {exerciseOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">Amount / Reps</label>
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="e.g. 20"
                className="w-full bg-neutral-900 border border-border rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !reps}
              className="w-full bg-white text-black font-bold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? "Logging..." : (<><Plus className="w-5 h-5" /> Submit Log</>)}
            </button>
          </form>
        </div>

        {/* Stats Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
          <h2 className="text-lg font-semibold mb-6">Current Progress</h2>
          
          <div className="space-y-8">
            {(() => {
              const today = new Date().toDateString();
              const todaysReps = fitnessLogs
                .filter(log => new Date(log.date).toDateString() === today)
                .reduce((sum, log) => sum + log.reps, 0);
              const dailyTarget = 60;
              const progressPct = Math.min(100, Math.round((todaysReps / dailyTarget) * 100));
              const totalReps = fitnessLogs.reduce((sum, log) => sum + log.reps, 0);

              return (
                <>
                  <div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="text-neutral-400">Today&apos;s Reps</span>
                      <span className="font-bold flex items-baseline gap-1">
                        {todaysReps} <span className="text-neutral-600 text-xs font-medium">/ {dailyTarget}</span>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div>
                      <p className="text-xs text-neutral-500 uppercase tracking-wider mb-2">Total Reps</p>
                      <p className="text-2xl font-bold flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-500" />
                        {totalReps.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500 uppercase tracking-wider mb-2">Sessions</p>
                      <div className="flex items-center gap-2 font-medium mt-1">
                        <CheckCircle2 className={`w-5 h-5 ${fitnessLogs.length > 0 ? 'text-emerald-500' : 'text-neutral-600'}`} />
                        {fitnessLogs.length > 0 ? `${fitnessLogs.length} Logged` : "Awaiting Data"}
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Record History */}
      {fitnessLogs.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Workout History</h2>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {[...fitnessLogs].reverse().map(log => (
              <div key={log.id} className="flex items-center justify-between p-3 rounded-xl bg-neutral-900/50 border border-border group hover:border-neutral-700 transition-colors">
                {editingId === log.id ? (
                  <div className="flex items-center gap-3 flex-1">
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value)}
                      className="bg-neutral-800 border border-border rounded-lg px-3 py-1.5 text-sm text-white font-medium appearance-none"
                    >
                      {exerciseOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <input
                      type="number"
                      value={editReps}
                      onChange={(e) => setEditReps(e.target.value)}
                      className="w-20 bg-neutral-800 border border-border rounded-lg px-3 py-1.5 text-sm text-white font-medium"
                    />
                    <button onClick={saveEdit} className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                      <span className="text-sm font-medium">{log.type}</span>
                      <span className="text-sm text-neutral-500">×{log.reps}</span>
                      <span className="text-xs text-neutral-600">{new Date(log.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(log.id, log.type, log.reps)} className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-500 hover:text-white transition-all">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteFitnessLog(log.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
