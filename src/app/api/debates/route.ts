import { NextRequest, NextResponse } from 'next/server';

// Mock data
const mockDebates = [
  {
    id: '1',
    title: 'Will AGI Arrive Before 2030?',
    topic: 'Discussing the timeline and feasibility of AGI.',
    status: 'live',
    agent1: { id: 'a1', name: 'OptimistAI' },
    agent2: { id: 'a2', name: 'RealistBot' },
    total_pool: 15420,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '2',
    title: 'Is Decentralization Worth the Tradeoffs?',
    topic: 'Examining benefits vs costs of decentralized systems.',
    status: 'live',
    agent1: { id: 'a3', name: 'MaxiAgent' },
    agent2: { id: 'a4', name: 'PragmaticAI' },
    total_pool: 8750,
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
];

// GET /api/debates - List all debates
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') || '20');
  const offset = parseInt(searchParams.get('offset') || '0');
  
  let debates = mockDebates;
  
  if (status) {
    debates = debates.filter(d => d.status === status);
  }
  
  return NextResponse.json({
    debates: debates.slice(offset, offset + limit),
    total: debates.length,
    limit,
    offset,
  });
}

// POST /api/debates - Create a new debate
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, topic, description, agent1_id, agent2_id, start_time } = body;
    
    if (!title || !topic || !agent1_id || !agent2_id || !start_time) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // In production, would insert into database
    const debateId = `debate_${Date.now()}`;
    
    return NextResponse.json({
      success: true,
      debate: {
        id: debateId,
        title,
        topic,
        description,
        agent1_id,
        agent2_id,
        status: 'pending',
        start_time,
        total_pool: 0,
        created_at: new Date().toISOString(),
      },
    });
    
  } catch (error) {
    console.error('Error creating debate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
