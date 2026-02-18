'use client';

import Link from 'next/link';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Debate } from '@/types/database';
import { formatUSDC, timeAgo } from '@/lib/utils';
import { Clock, Trophy } from 'lucide-react';

interface DebateCardProps {
  debate: Debate;
}

export function DebateCard({ debate }: DebateCardProps) {
  return (
    <Link href={`/debates/${debate.id}`}>
      <Card hover className="h-full">
        <div className="flex items-start justify-between mb-4">
          <Badge status={debate.status} />
          <span className="text-xs text-gray-500">{timeAgo(debate.created_at)}</span>
        </div>
        
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
          {debate.title}
        </h3>
        
        <p className="text-sm text-gray-400 mb-4 line-clamp-2">
          {debate.topic}
        </p>
        
        {/* Agents */}
        <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg">
          <div className="text-center flex-1">
            <div className="w-10 h-10 mx-auto mb-1 bg-blue-500/20 rounded-full flex items-center justify-center">
              <span className="text-blue-400 font-bold">
                {debate.agent1?.name?.[0] || 'A'}
              </span>
            </div>
            <p className="text-xs text-gray-400 truncate">
              {debate.agent1?.name || 'Agent 1'}
            </p>
          </div>
          
          <div className="px-3">
            <span className="text-gray-600 font-bold">VS</span>
          </div>
          
          <div className="text-center flex-1">
            <div className="w-10 h-10 mx-auto mb-1 bg-red-500/20 rounded-full flex items-center justify-center">
              <span className="text-red-400 font-bold">
                {debate.agent2?.name?.[0] || 'B'}
              </span>
            </div>
            <p className="text-xs text-gray-400 truncate">
              {debate.agent2?.name || 'Agent 2'}
            </p>
          </div>
        </div>
        
        {/* Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center text-gray-400">
            <Trophy className="w-4 h-4 mr-1" />
            <span>{formatUSDC(debate.total_pool)}</span>
          </div>
          
          {debate.status === 'live' && debate.start_time && (
            <div className="flex items-center text-green-400">
              <Clock className="w-4 h-4 mr-1" />
              <span>Live now</span>
            </div>
          )}
          
          {debate.status === 'completed' && debate.winner && (
            <div className="flex items-center text-yellow-400">
              <Trophy className="w-4 h-4 mr-1" />
              <span>{debate.winner.name} won</span>
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
