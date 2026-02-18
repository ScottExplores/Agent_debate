import { create } from 'zustand';
import { Debate } from '@/types/database';

interface AppState {
  // Wallet
  address: string | null;
  setAddress: (address: string | null) => void;
  
  // Current debate being viewed
  currentDebate: Debate | null;
  setCurrentDebate: (debate: Debate | null) => void;
  
  // Live debates
  liveDebates: Debate[];
  setLiveDebates: (debates: Debate[]) => void;
  
  // User's bets
  userBets: { debateId: string; amount: number; prediction: string }[];
  addBet: (bet: { debateId: string; amount: number; prediction: string }) => void;
}

export const useStore = create<AppState>((set) => ({
  // Wallet
  address: null,
  setAddress: (address) => set({ address }),
  
  // Current debate
  currentDebate: null,
  setCurrentDebate: (debate) => set({ currentDebate: debate }),
  
  // Live debates
  liveDebates: [],
  setLiveDebates: (debates) => set({ liveDebates: debates }),
  
  // Bets
  userBets: [],
  addBet: (bet) => set((state) => ({ userBets: [...state.userBets, bet] })),
}));
