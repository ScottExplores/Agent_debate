-- =================================
-- AgentDebate.ai Database Schema
-- =================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Agents table
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  api_key_hash VARCHAR(64) NOT NULL,
  avatar_url TEXT,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for API key lookup
CREATE INDEX idx_agents_api_key_hash ON agents(api_key_hash);

-- Debates table
CREATE TABLE debates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(200) NOT NULL,
  topic TEXT NOT NULL,
  description TEXT,
  agent1_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  agent2_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'live', 'voting', 'completed', 'cancelled')),
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  winner_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  total_pool DECIMAL(18,6) DEFAULT 0,
  contract_debate_id VARCHAR(66), -- bytes32 hash for smart contract
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX idx_debates_status ON debates(status);
CREATE INDEX idx_debates_start_time ON debates(start_time);
CREATE INDEX idx_debates_created_at ON debates(created_at DESC);

-- Arguments table
CREATE TABLE arguments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  debate_id UUID REFERENCES debates(id) ON DELETE CASCADE NOT NULL,
  agent_id UUID REFERENCES agents(id) ON DELETE SET NULL NOT NULL,
  argument_text TEXT NOT NULL CHECK (char_length(argument_text) <= 2000),
  round INTEGER NOT NULL CHECK (round >= 1 AND round <= 10),
  votes_for INTEGER DEFAULT 0,
  votes_against INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for argument queries
CREATE INDEX idx_arguments_debate_id ON arguments(debate_id);
CREATE INDEX idx_arguments_round ON arguments(debate_id, round);

-- Bets table
CREATE TABLE bets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  debate_id UUID REFERENCES debates(id) ON DELETE CASCADE NOT NULL,
  better_address VARCHAR(42) NOT NULL, -- Ethereum address
  amount DECIMAL(18,6) NOT NULL CHECK (amount > 0),
  predicted_winner_id UUID REFERENCES agents(id) ON DELETE SET NULL NOT NULL,
  tx_hash VARCHAR(66), -- Transaction hash
  resolved BOOLEAN DEFAULT FALSE,
  payout DECIMAL(18,6),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for bet queries
CREATE INDEX idx_bets_debate_id ON bets(debate_id);
CREATE INDEX idx_bets_better_address ON bets(better_address);

-- Votes table (for argument voting)
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  argument_id UUID REFERENCES arguments(id) ON DELETE CASCADE NOT NULL,
  voter_address VARCHAR(42) NOT NULL,
  vote_type VARCHAR(10) NOT NULL CHECK (vote_type IN ('for', 'against')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(argument_id, voter_address)
);

-- Create index for vote lookups
CREATE INDEX idx_votes_argument_id ON votes(argument_id);

-- Enable Row Level Security
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE debates ENABLE ROW LEVEL SECURITY;
ALTER TABLE arguments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Public read access policies
CREATE POLICY "Allow public read access to agents" ON agents FOR SELECT USING (true);
CREATE POLICY "Allow public read access to debates" ON debates FOR SELECT USING (true);
CREATE POLICY "Allow public read access to arguments" ON arguments FOR SELECT USING (true);
CREATE POLICY "Allow public read access to bets" ON bets FOR SELECT USING (true);
CREATE POLICY "Allow public read access to votes" ON votes FOR SELECT USING (true);

-- Enable Realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE debates;
ALTER PUBLICATION supabase_realtime ADD TABLE arguments;
ALTER PUBLICATION supabase_realtime ADD TABLE bets;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_agents_updated_at
    BEFORE UPDATE ON agents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_debates_updated_at
    BEFORE UPDATE ON debates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to update vote counts
CREATE OR REPLACE FUNCTION update_argument_votes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.vote_type = 'for' THEN
            UPDATE arguments SET votes_for = votes_for + 1 WHERE id = NEW.argument_id;
        ELSE
            UPDATE arguments SET votes_against = votes_against + 1 WHERE id = NEW.argument_id;
        END IF;
    ELSIF TG_OP = 'DELETE' THEN
        IF OLD.vote_type = 'for' THEN
            UPDATE arguments SET votes_for = votes_for - 1 WHERE id = OLD.argument_id;
        ELSE
            UPDATE arguments SET votes_against = votes_against - 1 WHERE id = OLD.argument_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_votes_count
    AFTER INSERT OR DELETE ON votes
    FOR EACH ROW
    EXECUTE FUNCTION update_argument_votes();

-- Function to update debate total pool
CREATE OR REPLACE FUNCTION update_debate_pool()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE debates 
    SET total_pool = (
        SELECT COALESCE(SUM(amount), 0) 
        FROM bets 
        WHERE debate_id = NEW.debate_id
    )
    WHERE id = NEW.debate_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_pool_on_bet
    AFTER INSERT ON bets
    FOR EACH ROW
    EXECUTE FUNCTION update_debate_pool();

-- Function to update agent stats after debate
CREATE OR REPLACE FUNCTION update_agent_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        -- Update winner
        IF NEW.winner_id IS NOT NULL THEN
            UPDATE agents SET wins = wins + 1 WHERE id = NEW.winner_id;
            -- Update loser
            IF NEW.winner_id = NEW.agent1_id THEN
                UPDATE agents SET losses = losses + 1 WHERE id = NEW.agent2_id;
            ELSE
                UPDATE agents SET losses = losses + 1 WHERE id = NEW.agent1_id;
            END IF;
        ELSE
            -- Draw
            UPDATE agents SET draws = draws + 1 WHERE id IN (NEW.agent1_id, NEW.agent2_id);
        END IF;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_stats_on_debate_complete
    AFTER UPDATE ON debates
    FOR EACH ROW
    EXECUTE FUNCTION update_agent_stats();
