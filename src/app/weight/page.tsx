"use client";

import { useState, useEffect } from "react";
import { Scale, Plus, History, ArrowDown } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useStore } from "@/store";

export default function WeightPage() {
  const [weight, setWeight] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addWeightLog, weightLogs, setWeightLogs } = useStore();
  const supabase = createClient();

  useEffect(() => {
    const fetchLogs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("weight_logs")
        .select("*")
        .order("date", { ascending: false });

      if (data) {
        setWeightLogs(data.map((d: any) => ({
          id: d.id,
          date: d.date,
          weight: d.weight
        })));
      }
    };
    fetchLogs();
  }, []);

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("Verification required for medical data entry.");
        return;
      }

      const val = parseFloat(weight);
      const { data, error } = await supabase
        .from("weight_logs")
        .insert({
          user_id: user.id,
          weight: val
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        addWeightLog({
          id: data.id,
          date: data.date,
          weight: data.weight
        });
      }
    } catch (err: any) {
      alert(`Sync Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
      setWeight("");
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <div className="p-2 bg-neutral-900 rounded-lg border border-border">
            <Scale className="w-6 h-6 text-cyan-400" />
          </div>
          Weight Tracker
        </h1>
        <div className="text-sm font-medium text-neutral-400 bg-neutral-900 px-4 py-2 rounded-full border border-border">
          Goal: <span className="text-white font-bold">70.0 kg</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Log Weight Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800 transition-colors group-hover:bg-cyan-500"></div>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            Daily Weigh-In
          </h2>
          
          <form onSubmit={handleLogWeight} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">
                Current Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 72.5"
                className="w-full bg-neutral-900 border border-border rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !weight}
              className="w-full bg-white text-black font-bold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Logging..." : (
                <>
                  <Plus className="w-5 h-5" />
                  Save Record
                </>
              )}
            </button>
          </form>
        </div>

        {/* AI Insight Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            Frank OS Insight
          </h2>
          
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-neutral-900/50 border border-border">
              <p className="text-sm text-neutral-500 leading-relaxed font-medium">
                {weightLogs.length === 0 
                  ? "Awaiting initial log entries to generate trend insights and establish body composition targets."
                  : `Average recorded weight: ${(weightLogs.reduce((a, b) => a + b.weight, 0) / weightLogs.length).toFixed(1)} kg over ${weightLogs.length} days.`
                }
              </p>
            </div>
            
            <div className={`grid grid-cols-2 gap-4 pt-2 ${weightLogs.length === 0 ? "opacity-50 grayscale pointer-events-none" : ""}`}>
               <div className="p-4 rounded-xl border border-border bg-neutral-900/50 flex flex-col items-center justify-center">
                 <ArrowDown className="w-5 h-5 text-neutral-500 mb-1" />
                 <span className="text-2xl font-bold text-neutral-600">
                    {weightLogs.length > 0 ? (weightLogs[weightLogs.length - 1].weight - 70).toFixed(1) : "--"}
                 </span>
                 <span className="text-xs text-neutral-600 uppercase tracking-wider mt-1">Kg to Goal</span>
               </div>
               <div className="p-4 rounded-xl border border-border bg-neutral-900/50 flex flex-col items-center justify-center">
                 <History className="w-5 h-5 text-neutral-500 mb-1" />
                 <span className="text-2xl font-bold text-neutral-600">
                    {weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight.toFixed(1) : "--"}
                 </span>
                 <span className="text-xs text-neutral-600 uppercase tracking-wider mt-1">Current Wgt</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
