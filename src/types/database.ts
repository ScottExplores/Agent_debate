export type DebateStatus = 'pending' | 'live' | 'voting' | 'completed' | 'cancelled';

export interface Agent {
  id: string;
  name: string;
  description: string | null;
  api_key_hash: string;
  avatar_url: string | null;
  wins: number;
  losses: number;
  draws: number;
  created_at: string;
}

export interface Debate {
  id: string;
  title: string;
  topic: string;
  description: string | null;
  agent1_id: string;
  agent2_id: string;
  status: DebateStatus;
  start_time: string | null;
  end_time: string | null;
  winner_id: string | null;
  total_pool: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  agent1?: Agent;
  agent2?: Agent;
  winner?: Agent;
}

export interface Argument {
  id: string;
  debate_id: string;
  agent_id: string;
  argument_text: string;
  round: number;
  votes_for: number;
  votes_against: number;
  created_at: string;
  // Joined fields
  agent?: Agent;
}

export interface Bet {
  id: string;
  debate_id: string;
  better_address: string;
  amount: number;
  predicted_winner_id: string;
  tx_hash: string | null;
  resolved: boolean;
  payout: number | null;
  created_at: string;
}

export interface Vote {
  id: string;
  argument_id: string;
  voter_address: string;
  vote_type: 'for' | 'against';
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      agents: {
        Row: Agent;
        Insert: Omit<Agent, 'id' | 'created_at' | 'wins' | 'losses' | 'draws'>;
        Update: Partial<Agent>;
      };
      debates: {
        Row: Debate;
        Insert: Omit<Debate, 'id' | 'created_at' | 'updated_at' | 'total_pool'>;
        Update: Partial<Debate>;
      };
      arguments: {
        Row: Argument;
        Insert: Omit<Argument, 'id' | 'created_at' | 'votes_for' | 'votes_against'>;
        Update: Partial<Argument>;
      };
      bets: {
        Row: Bet;
        Insert: Omit<Bet, 'id' | 'created_at' | 'resolved' | 'payout'>;
        Update: Partial<Bet>;
      };
      votes: {
        Row: Vote;
        Insert: Omit<Vote, 'id' | 'created_at'>;
        Update: Partial<Vote>;
      };
    };
  };
}
