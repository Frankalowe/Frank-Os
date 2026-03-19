"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, LayoutDashboard, Activity, Scale, Wallet, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/utils/supabase/client";
import { useStore } from "@/store";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Fitness", href: "/fitness", icon: Activity },
  { name: "Weight Tracker", href: "/weight", icon: Scale },
  { name: "Finance", href: "/finance", icon: Wallet },
  { name: "Calendar", href: "/calendar", icon: Calendar },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { disciplineScore } = useStore();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  return (
    <div className="hidden md:flex sticky top-0 h-screen w-64 flex-col border-r border-border bg-background px-4 py-8">
      <div className="flex items-center gap-3 px-2 mb-12">
        <div className="h-8 w-8 rounded-[4px] bg-foreground flex items-center justify-center">
          <span className="text-background font-bold text-xs">F.</span>
        </div>
        <h1 className="text-lg font-semibold tracking-wide">FRANK OS</h1>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-neutral-400 hover:bg-accent/50 hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="flex items-center gap-3 rounded-lg bg-neutral-900 border border-border p-3">
          <div className="flex-1">
            <p className="text-xs font-medium">Discipline Score</p>
            <div className="h-1.5 w-full bg-neutral-800 rounded-full mt-1.5 overflow-hidden">
              <div 
                className="h-full bg-white transition-all duration-500" 
                style={{ width: `${disciplineScore}%` }} 
              />
            </div>
          </div>
          <span className="text-sm font-bold">{Math.floor(disciplineScore)}</span>
        </div>

        <button 
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-500 hover:bg-red-500/10 hover:text-red-500 transition-all uppercase tracking-widest text-[10px] font-bold"
        >
          <LogOut className="h-4 w-4" />
          End Session
        </button>
      </div>
    </div>
  );
}
