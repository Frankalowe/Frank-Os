import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type FitnessLog = { id: string; date: string; type: string; reps: number };
type FinanceLog = { id: string; date: string; type: 'income' | 'expense'; amount: number; description: string };
type WeightLog = { id: string; date: string; weight: number };

interface FrankOSState {
  disciplineScore: number;
  fitnessLogs: FitnessLog[];
  financeLogs: FinanceLog[];
  weightLogs: WeightLog[];
  
  addFitnessLog: (type: string, reps: number) => void;
  addFinanceLog: (type: 'income' | 'expense', amount: number, description: string) => void;
  addWeightLog: (weight: number) => void;
  clearData: () => void;
}

export const useStore = create<FrankOSState>()(
  persist(
    (set) => ({
      disciplineScore: 0,
      fitnessLogs: [],
      financeLogs: [],
      weightLogs: [],

      addFitnessLog: (type, reps) => set((state) => {
        const newLog = { id: Date.now().toString(), date: new Date().toISOString(), type, reps };
        return { 
          fitnessLogs: [...state.fitnessLogs, newLog],
          disciplineScore: Math.min(100, state.disciplineScore + (reps / 10)) // simple rule engine
        };
      }),

      addFinanceLog: (type, amount, description) => set((state) => {
        const newLog = { id: Date.now().toString(), date: new Date().toISOString(), type, amount, description };
        let newScore = state.disciplineScore;
        if (type === 'expense' && amount > 10) { // penalty for high expense
          newScore -= 5;
        } else if (type === 'income') {
          newScore += 5;
        }
        return {
          financeLogs: [...state.financeLogs, newLog],
          disciplineScore: Math.min(100, Math.max(0, newScore))
        };
      }),

      addWeightLog: (weight) => set((state) => {
        const newLog = { id: Date.now().toString(), date: new Date().toISOString(), weight };
        return {
          weightLogs: [...state.weightLogs, newLog],
          disciplineScore: Math.min(100, state.disciplineScore + 2)
        };
      }),

      clearData: () => set({ disciplineScore: 0, fitnessLogs: [], financeLogs: [], weightLogs: [] })
    }),
    {
      name: 'frank-os-storage',
    }
  )
);
