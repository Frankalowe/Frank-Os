"use client";

import { Calendar as CalendarIcon, Target, TrendingUp } from "lucide-react";

export default function CalendarPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto h-[calc(100vh-2rem)] flex flex-col pb-8 mt-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <div className="p-2 bg-neutral-900 rounded-lg border border-border shadow-inner">
            <CalendarIcon className="w-6 h-6 text-cyan-400" />
          </div>
          Mission Calendar
        </h1>
        <div className="text-sm font-medium text-neutral-400 bg-neutral-900 px-4 py-2 rounded-full border border-border">
          Current Streak: <span className="text-emerald-400 font-bold">3 Days</span>
        </div>
      </div>

      <div className="flex-1 rounded-2xl border border-border bg-card shadow-xl overflow-hidden flex flex-col relative justify-center items-center text-center p-12">
        <div className="absolute top-0 left-0 w-full h-1 bg-neutral-800"></div>
        
        <div className="w-20 h-20 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-6">
          <CalendarIcon className="w-10 h-10 text-neutral-500 opacity-50" />
        </div>
        
        <h2 className="text-2xl font-bold mb-3 tracking-tight">Chronological View Loading</h2>
        <p className="text-neutral-400 max-w-md mx-auto leading-relaxed mb-8">
          The chronological mission view is currently under construction. Frank OS is compiling your historical consistency and discipline data.
        </p>
        
        <div className="flex items-center gap-4">
          <div className="px-6 py-3 rounded-xl bg-neutral-900 border border-border flex items-center gap-2 text-sm text-neutral-400">
            <Target className="w-4 h-4" />
            Active Missions Data
          </div>
          <div className="px-6 py-3 rounded-xl bg-neutral-900 border border-border flex items-center gap-2 text-sm text-neutral-400">
            <TrendingUp className="w-4 h-4" />
            Discipline History
          </div>
        </div>
      </div>
    </div>
  );
}
