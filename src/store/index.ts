import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FitnessLog = { id: string; date: string; type: string; reps: number };
export type FinanceLog = { id: string; date: string; type: 'income' | 'expense'; amount: number; description: string };
export type WeightLog = { id: string; date: string; weight: number };

interface FrankOSState {
  disciplineScore: number;
  fitnessLogs: FitnessLog[];
  financeLogs: FinanceLog[];
  weightLogs: WeightLog[];
  
  setFitnessLogs: (logs: FitnessLog[]) => void;
  setFinanceLogs: (logs: FinanceLog[]) => void;
  setWeightLogs: (logs: WeightLog[]) => void;
  
  addFitnessLog: (log: FitnessLog) => void;
  addFinanceLog: (log: FinanceLog) => void;
  addWeightLog: (log: WeightLog) => void;
  
  clearData: () => void;
}

export const useStore = create<FrankOSState>()(
  persist(
    (set) => ({
      disciplineScore: 0,
      fitnessLogs: [],
      financeLogs: [],
      weightLogs: [],

      setFitnessLogs: (fitnessLogs) => set((state) => ({ 
        fitnessLogs,
        // Recalculate score based on current data if needed, or fetch from profiles
      })),
      setFinanceLogs: (financeLogs) => set({ financeLogs }),
      setWeightLogs: (weightLogs) => set({ weightLogs }),

      addFitnessLog: (log) => set((state) => ({ 
        fitnessLogs: [...state.fitnessLogs, log],
        disciplineScore: Math.min(100, state.disciplineScore + (log.reps / 10))
      })),

      addFinanceLog: (log) => set((state) => {
        let newScore = state.disciplineScore;
        if (log.type === 'expense' && log.amount > 10) {
          newScore -= 5;
        } else if (log.type === 'income') {
          newScore += 5;
        }
        return {
          financeLogs: [...state.financeLogs, log],
          disciplineScore: Math.min(100, Math.max(0, newScore))
        };
      }),

      addWeightLog: (log) => set((state) => ({
        weightLogs: [...state.weightLogs, log],
        disciplineScore: Math.min(100, state.disciplineScore + 2)
      })),

      clearData: () => set({ disciplineScore: 0, fitnessLogs: [], financeLogs: [], weightLogs: [] })
    }),
    {
      name: 'frank-os-storage',
    }
  )
);
