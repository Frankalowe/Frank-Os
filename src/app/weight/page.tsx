"use client";

import { useState } from "react";
import { Scale, Plus, History, ArrowDown, Pencil, Trash2, X, Check } from "lucide-react";
import { useStore } from "@/store";

export default function WeightPage() {
  const [weight, setWeight] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState("");
  const { addWeightLog, editWeightLog, deleteWeightLog, weightLogs } = useStore();

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    setIsSubmitting(true);
    addWeightLog(parseFloat(weight));
    setIsSubmitting(false);
    setWeight("");
  };

  const startEdit = (id: string, weight: number) => {
    setEditingId(id);
    setEditWeight(weight.toString());
  };

  const saveEdit = () => {
    if (editingId && editWeight) {
      editWeightLog(editingId, parseFloat(editWeight));
      setEditingId(null);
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
          Goal: <span className="text-white font-bold">75.0 kg</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Log Weight Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800 transition-colors group-hover:bg-cyan-500"></div>
          <h2 className="text-lg font-semibold mb-6">Daily Weigh-In</h2>
          
          <form onSubmit={handleLogWeight} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">Current Weight (kg)</label>
              <input
                type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 72.5"
                className="w-full bg-neutral-900 border border-border rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-medium"
              />
            </div>
            <button type="submit" disabled={isSubmitting || !weight}
              className="w-full bg-white text-black font-bold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmitting ? "Logging..." : (<><Plus className="w-5 h-5" /> Save Record</>)}
            </button>
          </form>
        </div>

        {/* Insight Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
          <h2 className="text-lg font-semibold mb-6">Frank OS Insight</h2>
          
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
                    {weightLogs.length > 0 ? (weightLogs[weightLogs.length - 1].weight - 75).toFixed(1) : "--"}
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

      {/* Weight History */}
      {weightLogs.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Weight History</h2>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {[...weightLogs].reverse().map(log => (
              <div key={log.id} className="flex items-center justify-between p-3 rounded-xl bg-neutral-900/50 border border-border group hover:border-neutral-700 transition-colors">
                {editingId === log.id ? (
                  <div className="flex items-center gap-3 flex-1">
                    <input type="number" step="0.1" value={editWeight} onChange={(e) => setEditWeight(e.target.value)}
                      className="w-24 bg-neutral-800 border border-border rounded-lg px-3 py-1.5 text-sm text-white font-medium" />
                    <span className="text-sm text-neutral-500">kg</span>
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
                      <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                      <span className="text-sm font-bold">{log.weight.toFixed(1)} kg</span>
                      <span className="text-xs text-neutral-600">{new Date(log.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(log.id, log.weight)} className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-500 hover:text-white transition-all">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => deleteWeightLog(log.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-all">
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
