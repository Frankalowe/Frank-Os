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
  
  addFitnessLog: (type: string, reps: number) => void;
  editFitnessLog: (id: string, type: string, reps: number) => void;
  deleteFitnessLog: (id: string) => void;

  addFinanceLog: (type: 'income' | 'expense', amount: number, description: string) => void;
  editFinanceLog: (id: string, type: 'income' | 'expense', amount: number, description: string) => void;
  deleteFinanceLog: (id: string) => void;

  addWeightLog: (weight: number) => void;
  editWeightLog: (id: string, weight: number) => void;
  deleteWeightLog: (id: string) => void;

  clearData: () => void;
}

const calculateDisciplineScore = (
  fitnessLogs: FitnessLog[],
  financeLogs: FinanceLog[],
  weightLogs: WeightLog[]
): number => {
  let score = 0;

  // 1. Fitness Motivation (+1 point for every 10 total reps)
  const totalReps = fitnessLogs.reduce((sum, log) => sum + log.reps, 0);
  score += Math.floor(totalReps / 10);

  // 2. Financial Discipline (-5 for expense > 3000, +5 for income)
  financeLogs.forEach(log => {
    if (log.type === 'expense' && log.amount > 3000) {
      score -= 5;
    } else if (log.type === 'income') {
      score += 5;
    }
  });

  // 3. Health Focus (+2 points for each weigh-in)
  score += weightLogs.length * 2;

  // Date utilities for streaks
  const now = new Date().getTime();
  
  const allLogs = [
    ...fitnessLogs.map(l => new Date(l.date).getTime()),
    ...financeLogs.map(l => new Date(l.date).getTime()),
    ...weightLogs.map(l => new Date(l.date).getTime())
  ];

  if (allLogs.length > 0) {
    const latestActivity = Math.max(...allLogs);
    const hoursSinceLastActivity = (now - latestActivity) / (1000 * 60 * 60);

    // 4. Consistency Bonus (+5 points if activity in last 24h)
    if (hoursSinceLastActivity <= 24) {
      score += 5;
    }

    // 5. Inactivity Penalty (-5 points for every 48 hours without activity)
    if (hoursSinceLastActivity >= 48) {
      const penaltyPeriods = Math.floor(hoursSinceLastActivity / 48);
      score -= penaltyPeriods * 5;
    }
  }

  // Bound score between 0 and 100
  return Math.max(0, Math.min(100, score));
};

export const useStore = create<FrankOSState>()(
  persist(
    (set) => ({
      disciplineScore: 0,
      fitnessLogs: [],
      financeLogs: [],
      weightLogs: [],

      addFitnessLog: (type, reps) => set((state) => {
        const newLogs = [...state.fitnessLogs, { id: Date.now().toString(), date: new Date().toISOString(), type, reps }];
        return { 
          fitnessLogs: newLogs,
          disciplineScore: calculateDisciplineScore(newLogs, state.financeLogs, state.weightLogs)
        };
      }),
      editFitnessLog: (id, type, reps) => set((state) => {
        const newLogs = state.fitnessLogs.map(log => log.id === id ? { ...log, type, reps } : log);
        return {
          fitnessLogs: newLogs,
          disciplineScore: calculateDisciplineScore(newLogs, state.financeLogs, state.weightLogs)
        }
      }),
      deleteFitnessLog: (id) => set((state) => {
        const newLogs = state.fitnessLogs.filter(log => log.id !== id);
        return {
          fitnessLogs: newLogs,
          disciplineScore: calculateDisciplineScore(newLogs, state.financeLogs, state.weightLogs)
        }
      }),

      addFinanceLog: (type, amount, description) => set((state) => {
        const newLogs = [...state.financeLogs, { id: Date.now().toString(), date: new Date().toISOString(), type, amount, description }];
        return {
          financeLogs: newLogs,
          disciplineScore: calculateDisciplineScore(state.fitnessLogs, newLogs, state.weightLogs)
        };
      }),
      editFinanceLog: (id, type, amount, description) => set((state) => {
        const newLogs = state.financeLogs.map(log => log.id === id ? { ...log, type, amount, description } : log);
        return {
          financeLogs: newLogs,
          disciplineScore: calculateDisciplineScore(state.fitnessLogs, newLogs, state.weightLogs)
        }
      }),
      deleteFinanceLog: (id) => set((state) => {
        const newLogs = state.financeLogs.filter(log => log.id !== id);
        return {
          financeLogs: newLogs,
          disciplineScore: calculateDisciplineScore(state.fitnessLogs, newLogs, state.weightLogs)
        }
      }),

      addWeightLog: (weight) => set((state) => {
        const newLogs = [...state.weightLogs, { id: Date.now().toString(), date: new Date().toISOString(), weight }];
        return {
          weightLogs: newLogs,
          disciplineScore: calculateDisciplineScore(state.fitnessLogs, state.financeLogs, newLogs)
        };
      }),
      editWeightLog: (id, weight) => set((state) => {
        const newLogs = state.weightLogs.map(log => log.id === id ? { ...log, weight } : log);
        return {
          weightLogs: newLogs,
          disciplineScore: calculateDisciplineScore(state.fitnessLogs, state.financeLogs, newLogs)
        }
      }),
      deleteWeightLog: (id) => set((state) => {
        const newLogs = state.weightLogs.filter(log => log.id !== id);
        return {
          weightLogs: newLogs,
          disciplineScore: calculateDisciplineScore(state.fitnessLogs, state.financeLogs, newLogs)
        }
      }),

      clearData: () => set({ disciplineScore: 0, fitnessLogs: [], financeLogs: [], weightLogs: [] })
    }),
    {
      name: 'frank-os-storage',
    }
  )
);
