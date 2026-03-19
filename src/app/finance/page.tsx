"use client";

import { useState } from "react";
import { Wallet, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useStore } from "@/store";
import { useEffect } from "react";

export default function FinancePage() {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addFinanceLog, financeLogs, setFinanceLogs } = useStore();
  const supabase = createClient();

  useEffect(() => {
    const fetchLogs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("finance_logs")
        .select("*")
        .order("created_at", { ascending: false });

      if (data) {
        setFinanceLogs(data.map((d: any) => ({
          id: d.id,
          date: d.created_at,
          type: d.type as "income" | "expense",
          amount: d.amount,
          description: d.description || ""
        })));
      }
    };
    fetchLogs();
  }, []);

  const handleLogTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;

    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("Verification required for financial data entry.");
        return;
      }

      const val = parseFloat(amount);
      const { data, error } = await supabase
        .from("finance_logs")
        .insert({
          user_id: user.id,
          type,
          amount: val,
          description
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        addFinanceLog({
          id: data.id,
          date: data.created_at,
          type: data.type as "income" | "expense",
          amount: data.amount,
          description: data.description || ""
        });
      }
    } catch (err: any) {
      alert(`Sync Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
      setAmount("");
      setDescription("");
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <div className="p-2 bg-neutral-900 rounded-lg border border-border">
            <Wallet className="w-6 h-6 text-cyan-400" />
          </div>
          Finance Tracker
        </h1>
        <div className="text-sm font-medium text-neutral-400 bg-neutral-900 px-4 py-2 rounded-full border border-border">
          Daily Limit: <span className="text-white font-bold">LKR 3,000</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Log Transaction Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl relative overflow-hidden group">
          <div className={`absolute top-0 left-0 w-full h-1 transition-colors ${type === 'expense' ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            Log Transaction
          </h2>
          
          <form onSubmit={handleLogTransaction} className="space-y-4">
            
            {/* Type Toggle */}
            <div className="flex p-1 bg-neutral-900 rounded-xl border border-border">
              <button
                type="button"
                onClick={() => setType("expense")}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${type === 'expense' ? 'bg-red-500/20 text-red-500' : 'text-neutral-500 hover:text-white'}`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType("income")}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${type === 'income' ? 'bg-emerald-500/20 text-emerald-500' : 'text-neutral-500 hover:text-white'}`}
              >
                Income
              </button>
            </div>

            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">
                Amount (LKR)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-neutral-500 font-bold text-[10px] uppercase tracking-wider">LKR</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className={`w-full bg-neutral-900 border border-border rounded-xl pl-11 pr-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 transition-all font-medium ${type === 'expense' ? 'focus:ring-red-500' : 'focus:ring-emerald-500'}`}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={type === 'expense' ? "e.g. Coffee" : "e.g. Client Payment"}
                className={`w-full bg-neutral-900 border border-border rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 transition-all font-medium ${type === 'expense' ? 'focus:ring-red-500' : 'focus:ring-emerald-500'}`}
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !amount || !description}
              className={`w-full text-black font-bold rounded-xl py-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${type === 'expense' ? 'bg-white hover:bg-neutral-200' : 'bg-emerald-400 hover:bg-emerald-300'}`}
            >
              {isSubmitting ? "Logging..." : (
                <>
                  <Plus className="w-5 h-5" />
                  Save {type === 'income' ? 'Income' : 'Expense'}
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
          
          <div className="space-y-8">
            <div>
              <div className="flex justify-between text-sm mb-3">
                <span className="text-neutral-400">Total Spent</span>
                <span className="font-bold flex items-baseline gap-1">
                  LKR {financeLogs.filter(l => l.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} <span className="text-neutral-500 text-xs font-medium">/ week</span>
                </span>
              </div>
              <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 rounded-full" 
                  style={{ width: `${Math.min(100, (financeLogs.filter(l => l.type === 'expense').reduce((a, b) => a + b.amount, 0) / 3000) * 100)}%` }}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
               <div className="p-4 rounded-xl border border-border bg-neutral-900/50 flex flex-col items-center justify-center">
                 <TrendingDown className="w-5 h-5 text-red-500/50 mb-1" />
                 <span className="text-2xl font-bold text-neutral-500">
                   LKR {financeLogs.filter(l => l.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}
                 </span>
                 <span className="text-[10px] text-neutral-500 uppercase tracking-wider mt-1 text-center">Spent</span>
               </div>
               <div className="p-4 rounded-xl border border-border bg-neutral-900/50 flex flex-col items-center justify-center">
                 <TrendingUp className="w-5 h-5 text-emerald-500/50 mb-1" />
                 <span className="text-2xl font-bold text-neutral-500">
                   LKR {financeLogs.filter(l => l.type === 'income').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}
                 </span>
                 <span className="text-[10px] text-neutral-500 uppercase tracking-wider mt-1 text-center">Income</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
