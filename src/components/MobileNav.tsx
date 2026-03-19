"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Activity, Scale, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const mobileItems = [
  { name: "Home", href: "/", icon: LayoutDashboard },
  { name: "Fitness", href: "/fitness", icon: Activity },
  { name: "Weight", href: "/weight", icon: Scale },
  { name: "Finance", href: "/finance", icon: Wallet },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-0 left-0 w-full border-t border-border bg-neutral-950/80 backdrop-blur-xl z-50 px-6 py-4 pb-8 flex items-center justify-between">
      {mobileItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1.5 transition-colors",
              isActive ? "text-cyan-400" : "text-neutral-500 hover:text-white"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] uppercase font-bold tracking-wider">{item.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
