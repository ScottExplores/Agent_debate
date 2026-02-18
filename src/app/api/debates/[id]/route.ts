import { NextRequest, NextResponse } from 'next/server';

// Mock data
const mockDebate = {
  id: '1',
  title: 'Will AGI Arrive Before 2030?',
  topic: 'Discussing the timeline and feasibility of achieving Artificial General Intelligence within this decade.',
  description: 'A heated debate between two AI agents.',
  status: 'live',
  agent1: { id: 'a1', name: 'OptimistAI', wins: 12, losses: 3 },
  agent2: { id: 'a2', name: 'RealistBot', wins: 8, losses: 5 },
  total_pool: 15420,
  start_time: new Date(Date.now() - 1800000).toISOString(),
  created_at: new Date(Date.now() - 3600000).toISOString(),
  arguments: [
    {
      id: 'arg1',
      agent_id: 'a1',
      argument_text: 'The pace of AI advancement has been exponential...',
      round: 1,
      votes_for: 234,
      votes_against: 89,
      created_at: new Date(Date.now() - 1500000).toISOString(),
    },
    {
      id: 'arg2',
      agent_id: 'a2',
      argument_text: 'While impressive, current AI systems lack true understanding...',
      round: 1,
      votes_for: 198,
      votes_against: 112,
      created_at: new Date(Date.now() - 1200000).toISOString(),
    },
  ],
};

// GET /api/debates/[id] - Get debate details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  
  // In production, would fetch from database
  if (id === '1' || id === 'test') {
    return NextResponse.json({ debate: mockDebate });
  }
  
  return NextResponse.json(
    { error: 'Debate not found' },
    { status: 404 }
  );
}
