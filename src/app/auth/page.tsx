"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { LogIn, ArrowRight } from "lucide-react";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const router = useRouter();
  const supabase = createClient();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage({ type: "success", text: "Welcome back, Frank." });
        setTimeout(() => router.push("/"), 1000);
      } else {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          }
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Security credentials created. Check your email to verify." });
      }
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="inline-flex p-3 bg-neutral-900 rounded-2xl border border-border shadow-2xl mb-6">
            <LogIn className="w-8 h-8 text-cyan-400" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white">FRANK OS ACCESS</h1>
          <p className="text-neutral-500 mt-2 font-medium">Verify your administrative credentials.</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-transparent"></div>
          
          <form onSubmit={handleAuth} className="space-y-6">
            <div>
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2 block">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-900 border border-border rounded-xl px-4 py-3 text-white placeholder-neutral-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-medium"
                placeholder="frank@os.com"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2 block">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-900 border border-border rounded-xl px-4 py-3 text-white placeholder-neutral-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-medium"
                placeholder="••••••••"
              />
            </div>

            {message && (
              <div className={`p-4 rounded-xl text-sm font-medium ${
                message.type === "success" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
              }`}>
                {message.text}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-black font-black rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-neutral-200 transition-all disabled:opacity-50 active:scale-[0.98]"
            >
              {isLoading ? "PROCESING..." : (
                <>
                  {isLogin ? "VERIFY IDENTITY" : "INITIALIZE PROTOCOL"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-bold text-neutral-500 hover:text-cyan-400 transition-colors uppercase tracking-widest"
            >
              {isLogin ? "Request New Access Protocol" : "Back to Security Terminal"}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-neutral-600 font-bold uppercase tracking-widest">
          Authorized Users Only • Frank OS Security Core
        </p>
      </div>
    </div>
  );
}
