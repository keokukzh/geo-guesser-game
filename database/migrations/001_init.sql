-- GeoGuessr Database Schema
-- Version: 1.0.0
-- Created: 2026-01-21
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    elo_rating INT DEFAULT 1200,
    total_games INT DEFAULT 0,
    wins INT DEFAULT 0,
    country VARCHAR(100),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Index for leaderboard queries
CREATE INDEX idx_users_elo_rating ON users(elo_rating DESC);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
-- ============================================
-- LOCATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL,
    country VARCHAR(100),
    difficulty INT CHECK (
        difficulty BETWEEN 1 AND 5
    ) DEFAULT 3,
    streetview_url TEXT,
    hints TEXT [] DEFAULT '{}',
    contributor_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
-- Index for random location queries
CREATE INDEX idx_locations_difficulty ON locations(difficulty);
CREATE INDEX idx_locations_country ON locations(country);
-- ============================================
-- MATCHES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player1_id UUID REFERENCES users(id) ON DELETE
    SET NULL,
        player2_id UUID REFERENCES users(id) ON DELETE
    SET NULL,
        winner_id UUID REFERENCES users(id) ON DELETE
    SET NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (
            status IN ('pending', 'active', 'completed', 'cancelled')
        ),
        player1_score INT DEFAULT 0,
        player2_score INT DEFAULT 0,
        started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        ended_at TIMESTAMP WITH TIME ZONE
);
-- Indexes for match queries
CREATE INDEX idx_matches_player1 ON matches(player1_id);
CREATE INDEX idx_matches_player2 ON matches(player2_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_matches_ended_at ON matches(ended_at DESC);
-- ============================================
-- MATCH ROUNDS TABLE (5 rounds per match)
-- ============================================
CREATE TABLE IF NOT EXISTS match_rounds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE
    SET NULL,
        round_number INT NOT NULL CHECK (
            round_number BETWEEN 1 AND 5
        ),
        player1_guess_lat FLOAT,
        player1_guess_lng FLOAT,
        player2_guess_lat FLOAT,
        player2_guess_lng FLOAT,
        player1_distance FLOAT,
        player2_distance FLOAT,
        player1_score INT,
        player2_score INT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(match_id, round_number)
);
-- Index for round queries
CREATE INDEX idx_match_rounds_match ON match_rounds(match_id);
-- ============================================
-- LEADERBOARD VIEW
-- ============================================
CREATE OR REPLACE VIEW leaderboard AS
SELECT id,
    username,
    elo_rating,
    total_games,
    wins,
    country,
    avatar_url,
    CASE
        WHEN total_games > 0 THEN ROUND((wins::NUMERIC / total_games) * 100, 1)
        ELSE 0
    END as win_rate,
    RANK() OVER (
        ORDER BY elo_rating DESC
    ) as rank
FROM users
WHERE total_games > 0
ORDER BY elo_rating DESC;
-- ============================================
-- HELPER FUNCTIONS
-- ============================================
-- Function to increment match score atomically
CREATE OR REPLACE FUNCTION increment_score(
        p_match_id UUID,
        p_score_field TEXT,
        p_amount INT
    ) RETURNS VOID AS $$ BEGIN IF p_score_field = 'player1_score' THEN
UPDATE matches
SET player1_score = player1_score + p_amount
WHERE id = p_match_id;
ELSIF p_score_field = 'player2_score' THEN
UPDATE matches
SET player2_score = player2_score + p_amount
WHERE id = p_match_id;
END IF;
END;
$$ LANGUAGE plpgsql;
-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;
-- Apply updated_at trigger to users
CREATE TRIGGER update_users_updated_at BEFORE
UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_rounds ENABLE ROW LEVEL SECURITY;
-- Users policies
CREATE POLICY "Users can view all profiles" ON users FOR
SELECT USING (true);
CREATE POLICY "Users can update own profile" ON users FOR
UPDATE USING (auth.uid() = id);
-- Locations policies  
CREATE POLICY "Anyone can view locations" ON locations FOR
SELECT USING (true);
CREATE POLICY "Authenticated users can add locations" ON locations FOR
INSERT WITH CHECK (auth.uid() IS NOT NULL);
-- Matches policies
CREATE POLICY "Players can view their matches" ON matches FOR
SELECT USING (
        player1_id = auth.uid()
        OR player2_id = auth.uid()
    );
CREATE POLICY "Authenticated users can create matches" ON matches FOR
INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Players can update their matches" ON matches FOR
UPDATE USING (
        player1_id = auth.uid()
        OR player2_id = auth.uid()
    );
-- Match rounds policies
CREATE POLICY "Players can view match rounds" ON match_rounds FOR
SELECT USING (
        EXISTS (
            SELECT 1
            FROM matches
            WHERE matches.id = match_rounds.match_id
                AND (
                    matches.player1_id = auth.uid()
                    OR matches.player2_id = auth.uid()
                )
        )
    );
CREATE POLICY "Players can insert match rounds" ON match_rounds FOR
INSERT WITH CHECK (
        EXISTS (
            SELECT 1
            FROM matches
            WHERE matches.id = match_rounds.match_id
                AND (
                    matches.player1_id = auth.uid()
                    OR matches.player2_id = auth.uid()
                )
        )
    );
CREATE POLICY "Players can update match rounds" ON match_rounds FOR
UPDATE USING (
        EXISTS (
            SELECT 1
            FROM matches
            WHERE matches.id = match_rounds.match_id
                AND (
                    matches.player1_id = auth.uid()
                    OR matches.player2_id = auth.uid()
                )
        )
    );
-- ============================================
-- GRANT PERMISSIONS (for service role)
-- ============================================
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;