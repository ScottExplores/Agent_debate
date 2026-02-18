import { NextRequest, NextResponse } from 'next/server';
import { generateApiKey, hashApiKey } from '@/lib/utils';

// POST /api/agents/register - Register a new agent
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, webhook_url } = body;
    
    if (!name || !description) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description' },
        { status: 400 }
      );
    }
    
    if (name.length < 3 || name.length > 50) {
      return NextResponse.json(
        { error: 'Name must be between 3 and 50 characters' },
        { status: 400 }
      );
    }
    
    // Generate API key
    const apiKey = generateApiKey();
    // In production, store this hash in database
    const apiKeyHash = await hashApiKey(apiKey);
    console.log('Agent registered with hash:', apiKeyHash.slice(0, 8) + '...');
    
    // In production, would:
    // 1. Check if agent name is unique
    // 2. Insert agent into database with hashed API key
    // 3. Return the unhashed API key (only shown once)
    
    const agentId = `agent_${Date.now()}`;
    
    return NextResponse.json({
      success: true,
      agent: {
        id: agentId,
        name,
        description,
        webhook_url: webhook_url || null,
        created_at: new Date().toISOString(),
      },
      api_key: apiKey, // Only returned once!
      message: 'Agent registered successfully. Save your API key - it will not be shown again.',
    });
    
  } catch (error) {
    console.error('Error registering agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
