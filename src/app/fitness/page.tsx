"use client";

import { useState } from "react";
import { Activity, Plus, TrendingUp, CheckCircle2, Dumbbell } from "lucide-react";

import { createClient } from "@/utils/supabase/client";
import { useStore } from "@/store";
import { useEffect } from "react";

export default function FitnessPage() {
  const [exercise, setExercise] = useState("Pushups");
  const [reps, setReps] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addFitnessLog, fitnessLogs, setFitnessLogs } = useStore();
  const supabase = createClient();

  useEffect(() => {
    const fetchLogs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("daily_missions")
        .select("*")
        .eq("mission_type", "workout")
        .order("created_at", { ascending: false });

      if (data) {
        setFitnessLogs(data.map((d: any) => ({
          id: d.id,
          date: d.created_at,
          type: d.title,
          reps: d.current_value
        })));
      }
    };
    fetchLogs();
  }, []);

  const handleLogWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reps) return;

    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("Authentication required for administrative data entry.");
        return;
      }

      const newReps = parseInt(reps, 10);
      const { data, error } = await supabase
        .from("daily_missions")
        .insert({
          user_id: user.id,
          mission_type: "workout",
          title: exercise,
          current_value: newReps,
          completed: true
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        addFitnessLog({
          id: data.id,
          date: data.created_at,
          type: data.title,
          reps: data.current_value
        });
      }
    } catch (err: any) {
      alert(`Sync Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
      setReps("");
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

      <div className="p-4 rounded-xl bg-neutral-900/50 border border-border">
        <p className="text-sm text-neutral-500 leading-relaxed font-medium">
          {fitnessLogs.length === 0
            ? "Awaiting your first workout log to initialize metrics."
            : `You have logged ${fitnessLogs.length} workouts so far. Keep building that discipline.`
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Log Workout Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800 transition-colors group-hover:bg-cyan-500"></div>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            Log New Set
          </h2>
          
          <form onSubmit={handleLogWorkout} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">
                Exercise Type
              </label>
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
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">
                Amount / Reps
              </label>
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
              {isSubmitting ? (
                "Logging..."
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Submit Log
                </>
              )}
            </button>
          </form>
        </div>

        {/* Stats Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            Current Progress
          </h2>
          
          <div className="space-y-8">
            <div>
              <div className="flex justify-between text-sm mb-3">
                <span className="text-neutral-400">Today&apos;s Target</span>
                <span className="font-bold flex items-baseline gap-1 text-neutral-500">
                  0 <span className="text-neutral-600 text-xs font-medium">/ 0</span>
                </span>
              </div>
              <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 w-[0%] rounded-full" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div>
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-2">Consistency</p>
                <p className="text-2xl font-bold flex items-center gap-2 text-neutral-500">
                  <TrendingUp className="w-5 h-5 text-neutral-600" />
                  {fitnessLogs.length} Sessions
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-2">Status</p>
                <div className="flex items-center gap-2 text-neutral-500 font-medium mt-1">
                  <CheckCircle2 className="w-5 h-5 text-neutral-600" />
                  Awaiting Data
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
