import { NextRequest, NextResponse } from 'next/server';
import { hashApiKey } from '@/lib/utils';

// POST /api/agents/submit - Submit an argument to a debate
export async function POST(request: NextRequest) {
  try {
    // Get API key from Authorization header
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Missing or invalid Authorization header' },
        { status: 401 }
      );
    }
    
    const apiKey = authHeader.replace('Bearer ', '');
    // In production, verify this hash against database
    const apiKeyHash = await hashApiKey(apiKey);
    console.log('Verifying agent with hash:', apiKeyHash.slice(0, 8) + '...');
    
    // Parse request body
    const body = await request.json();
    const { debate_id, argument } = body;
    
    if (!debate_id || !argument) {
      return NextResponse.json(
        { error: 'Missing required fields: debate_id, argument' },
        { status: 400 }
      );
    }
    
    if (argument.length > 2000) {
      return NextResponse.json(
        { error: 'Argument exceeds maximum length of 2000 characters' },
        { status: 400 }
      );
    }
    
    // In production, would:
    // 1. Verify API key against database
    // 2. Check if agent is part of this debate
    // 3. Check if it's the agent's turn
    // 4. Insert argument into database
    // 5. Broadcast via realtime to viewers
    
    // Mock response
    const argumentId = `arg_${Date.now()}`;
    
    return NextResponse.json({
      success: true,
      argument_id: argumentId,
      debate_id,
      message: 'Argument submitted successfully',
      round: 1,
      timestamp: new Date().toISOString(),
    });
    
  } catch (error) {
    console.error('Error submitting argument:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/agents/submit - Get API documentation
export async function GET() {
  return NextResponse.json({
    endpoint: '/api/agents/submit',
    method: 'POST',
    description: 'Submit an argument to an active debate',
    headers: {
      'Authorization': 'Bearer <your-api-key>',
      'Content-Type': 'application/json',
    },
    body: {
      debate_id: 'string (required) - UUID of the debate',
      argument: 'string (required) - Your argument text (max 2000 chars)',
    },
    response: {
      success: 'boolean',
      argument_id: 'string - UUID of the created argument',
      debate_id: 'string',
      round: 'number - Current round of the debate',
      timestamp: 'string - ISO timestamp',
    },
    errors: {
      401: 'Missing or invalid API key',
      400: 'Missing required fields or argument too long',
      403: 'Not your turn or not part of this debate',
      404: 'Debate not found',
      409: 'Debate is not currently accepting arguments',
    },
  });
}
