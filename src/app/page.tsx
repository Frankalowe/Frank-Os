"use client";

import { Target } from "lucide-react";
import Link from "next/link";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { createClient } from "@/utils/supabase/client";
import { useStore } from "@/store";
import { useEffect } from "react";

export default function Home() {
  const { 
    disciplineScore, 
    fitnessLogs, financeLogs, weightLogs,
    setFitnessLogs, setFinanceLogs, setWeightLogs 
  } = useStore();
  const supabase = createClient();

  useEffect(() => {
    const fetchAllData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Parallel fetch for speed
      const [fitness, finance, weight] = await Promise.all([
        supabase.from("daily_missions").select("*").eq("user_id", user.id).eq("mission_type", "workout").order("created_at"),
        supabase.from("finance_logs").select("*").eq("user_id", user.id).order("created_at"),
        supabase.from("weight_logs").select("*").eq("user_id", user.id).order("date")
      ]);

      if (fitness.data) {
        setFitnessLogs(fitness.data.map((d: any) => ({
          id: d.id,
          date: d.created_at,
          type: d.title,
          reps: d.current_value
        })));
      }

      if (finance.data) {
        setFinanceLogs(finance.data.map((d: any) => ({
          id: d.id,
          date: d.created_at,
          type: d.type as "income" | "expense",
          amount: d.amount,
          description: d.description || ""
        })));
      }

      if (weight.data) {
        setWeightLogs(weight.data.map((d: any) => ({
          id: d.id,
          date: d.date,
          weight: d.weight
        })));
      }
    };

    fetchAllData();
  }, []);

  const formattedFitnessData = fitnessLogs.slice(-7).map(log => ({
    day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
    pushups: log.reps
  }));

  const formattedFinanceData = financeLogs.slice(-7).map(log => ({
    day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
    spent: log.type === 'expense' ? log.amount : 0
  }));

  const formattedWeightData = weightLogs.slice(-7).map(log => ({
    day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
    weight: log.weight
  }));
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6 md:space-y-8 pb-24">
      {/* 1. Frank OS Briefing Widget */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-transparent"></div>
        <h2 className="text-xs md:text-sm font-bold text-cyan-400 tracking-wider uppercase mb-4">Frank OS Morning Briefing</h2>
        <p className="text-lg md:text-xl leading-relaxed text-neutral-500">
          Good morning Frank. Tracking systems are online. 
          Awaiting input for sleep data, health metrics, and workflow efficiency. 
          Establish your consistency streak by submitting your first entry.
        </p>
      </div>

      {/* 2. Discipline Score */}
      <div className="border border-border bg-neutral-900/40 rounded-2xl p-6 flex flex-col justify-between shadow-xl">
        <div className="flex flex-col items-center justify-center text-center">
          <h3 className="text-sm font-medium text-neutral-400 mb-2 tracking-wide uppercase">Discipline Score</h3>
          <div className="text-8xl font-black tracking-tight flex items-baseline gap-2">
            {Math.floor(disciplineScore)}<span className="text-2xl text-neutral-500 font-medium tracking-normal">/ 100</span>
          </div>
        </div>
      </div>

      {/* 3. Metrics Overview Graphs */}
      <h3 className="text-sm font-bold text-neutral-500 uppercase tracking-wider pt-2 md:pt-4">Metrics Overview</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Fitness Chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl flex flex-col">
          <h4 className="text-sm font-semibold mb-6 text-cyan-500 tracking-wide uppercase flex items-center gap-2">Fitness</h4>
          <div className="flex-1 min-h-[160px] w-full ml-[-20px] flex items-center justify-center text-neutral-600 text-xs">
            {formattedFitnessData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedFitnessData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="day" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} width={35} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #222', borderRadius: '8px' }}
                    itemStyle={{ color: '#06b6d4', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="pushups" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4, fill: '#0a0a0a', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : "NO DATA"}
          </div>
        </div>

        {/* Finance Chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl flex flex-col">
          <h4 className="text-sm font-semibold mb-6 text-emerald-500 tracking-wide uppercase">Finance</h4>
          <div className="flex-1 min-h-[160px] w-full ml-[-20px] flex items-center justify-center text-neutral-600 text-xs">
            {formattedFinanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedFinanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="day" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} width={35} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #222', borderRadius: '8px' }}
                    cursor={{ fill: '#111' }}
                    itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="spent" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : "NO DATA"}
          </div>
        </div>

        {/* Weight Chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl flex flex-col">
          <h4 className="text-sm font-semibold mb-6 text-purple-400 tracking-wide uppercase">Weight (kg)</h4>
          <div className="flex-1 min-h-[160px] w-full ml-[-20px] flex items-center justify-center text-neutral-600 text-xs">
            {formattedWeightData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedWeightData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="day" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} width={35} domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #222', borderRadius: '8px' }}
                    itemStyle={{ color: '#a855f7', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#a855f7" strokeWidth={3} dot={{ r: 4, fill: '#0a0a0a', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : "NO DATA"}
          </div>
        </div>

      </div>

      {/* 4. Quick Actions */}
      <h3 className="text-sm font-bold text-neutral-500 uppercase tracking-wider pt-4">Quick Log</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { name: 'Log Workout', href: '/fitness' },
          { name: 'Add Expense', href: '/finance' }, 
          { name: 'Update Weight', href: '/weight' }
        ].map((action) => (
          <Link href={action.href} key={action.name} className="p-4 rounded-xl border border-border bg-card hover:bg-neutral-900 hover:border-neutral-700 hover:text-white transition-all text-sm font-medium flex-col flex items-center justify-center gap-3 text-neutral-400 group shadow-lg">
            <Target className="w-5 h-5 text-neutral-500 group-hover:text-cyan-400 transition-colors" />
            {action.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
