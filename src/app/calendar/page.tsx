"use client";

import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

// Generate mock data for the current month view
// We'll simulate a 35-day grid (5 weeks) ending around today
const generateMockDays = () => {
  const days = [];
  const today = 19; // Pretend today is the 19th
  
  for (let i = 0; i < 35; i++) {
    const dayOffset = i - 3; // Start from late previous month
    const isCurrentMonth = dayOffset > 0 && dayOffset <= 31;
    const isToday = dayOffset === today;
    const isFuture = dayOffset > today;
    
    let status = "none";
    if (isCurrentMonth && !isFuture && !isToday) {
      const r = Math.random();
      if (r > 0.2) status = "success";
      else status = "missed";
    }

    days.push({
      id: i,
      dayNumber: isCurrentMonth ? dayOffset : (dayOffset <= 0 ? 28 + dayOffset : dayOffset - 31),
      isCurrentMonth,
      isToday,
      isFuture,
      status, // 'success', 'missed', 'none'
    });
  }
  return days;
};

const mockDays = generateMockDays();

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<number | null>(19);

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 md:space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
          <div className="p-2 bg-neutral-900 rounded-lg border border-border shadow-inner hidden md:block">
            <CalendarIcon className="w-6 h-6 text-cyan-400" />
          </div>
          Mission Calendar
        </h1>
        <div className="flex items-center gap-3 self-end md:self-auto text-sm font-medium">
          <div className="bg-neutral-900 px-4 py-2 rounded-full border border-border text-neutral-400">
            Avg Score: <span className="text-white font-bold">84</span>
          </div>
          <div className="bg-neutral-900 px-4 py-2 rounded-full border border-border text-neutral-400">
            Streak: <span className="text-emerald-400 font-bold">3 Days</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Calendar Grid */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-4 md:p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
          
          <div className="flex items-center justify-between mb-8 px-2">
            <h2 className="text-lg font-bold text-white tracking-wide">March 2026</h2>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-lg hover:bg-neutral-800 transition-colors text-neutral-400 hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className="p-2 rounded-lg hover:bg-neutral-800 transition-colors text-neutral-400 hover:text-white">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2">
            {daysOfWeek.map(day => (
              <div key={day} className="text-center text-[10px] font-bold tracking-wider text-neutral-500 mb-2">
                {day}
              </div>
            ))}
            
            {mockDays.map((day) => (
              <button
                key={day.id}
                onClick={() => setSelectedDate(day.dayNumber)}
                disabled={day.isFuture || !day.isCurrentMonth}
                className={cn(
                  "relative aspect-square rounded-xl flex items-center justify-center text-sm font-medium transition-all duration-200 border",
                  !day.isCurrentMonth ? "opacity-20 border-transparent text-neutral-600 bg-transparent" :
                  day.isFuture ? "border-transparent bg-neutral-900/40 text-neutral-600 cursor-not-allowed" :
                  day.isToday ? "border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]" :
                  "hover:border-neutral-700 bg-neutral-900/60 border-neutral-800 text-neutral-300",
                  selectedDate === day.dayNumber && !day.isFuture && day.isCurrentMonth ? "ring-2 ring-white ring-offset-2 ring-offset-background" : ""
                )}
              >
                <span className="z-10">{day.dayNumber}</span>
                
                {/* Status Indicator Dots */}
                {!day.isFuture && day.isCurrentMonth && !day.isToday && (
                  <div className="absolute bottom-1.5 w-full flex justify-center gap-0.5">
                    {day.status === 'success' ? (
                      <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></div>
                    ) : day.status === 'missed' ? (
                      <div className="w-1 h-1 rounded-full bg-red-500 opacity-60"></div>
                    ) : null}
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-border text-xs text-neutral-500 font-medium tracking-wide">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></div>
               TARGETS MET
             </div>
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-red-500 opacity-60"></div>
               MISSED
             </div>
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full border border-cyan-500 bg-cyan-500/10"></div>
               TODAY
             </div>
          </div>
        </div>

        {/* Right Column: Daily Log */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl flex flex-col h-full">
          <h3 className="text-sm font-semibold mb-6 text-neutral-400 tracking-wide uppercase flex items-center justify-between">
            <span>Daily Log</span>
            {selectedDate && <span className="text-cyan-400 font-bold">MAR {selectedDate}</span>}
          </h3>

          {!selectedDate ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50">
              <CalendarIcon className="w-12 h-12 mb-4 text-neutral-600" />
              <p className="text-sm">Select a date to view historical mission logs.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-neutral-900 border border-border">
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-2xl font-black text-white">92<span className="text-sm font-medium text-neutral-500">/100</span></span>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-1 rounded">Excellent</span>
                </div>
                <p className="text-xs text-neutral-500 uppercase tracking-wide">Discipline Score</p>
              </div>

              <div className="space-y-3">
                <div className="flex gap-4 p-3 rounded-xl hover:bg-neutral-900/50 transition-colors border border-transparent hover:border-border">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-neutral-200">Completed 60 Pushups</p>
                    <p className="text-xs text-neutral-500 mt-1">Logged at 07:30 AM</p>
                  </div>
                </div>
                <div className="flex gap-4 p-3 rounded-xl hover:bg-neutral-900/50 transition-colors border border-transparent hover:border-border">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-neutral-200">Stayed under LKR 3,000</p>
                    <p className="text-xs text-neutral-500 mt-1">Total spent: LKR 1,200</p>
                  </div>
                </div>
                {selectedDate % 3 === 0 && (
                  <div className="flex gap-4 p-3 rounded-xl hover:bg-neutral-900/50 transition-colors border border-transparent hover:border-border">
                    <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-neutral-200 line-through opacity-70">Read 10 pages</p>
                      <p className="text-xs text-red-500/70 mt-1">Missed target (-10 pts)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
