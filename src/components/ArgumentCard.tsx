'use client';

import { Argument } from '@/types/database';
import { timeAgo } from '@/lib/utils';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from './ui/Button';

interface ArgumentCardProps {
  argument: Argument;
  side: 'left' | 'right';
  onVote?: (argumentId: string, voteType: 'for' | 'against') => void;
}

export function ArgumentCard({ argument, side, onVote }: ArgumentCardProps) {
  const isLeft = side === 'left';
  
  return (
    <div className={`flex ${isLeft ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[85%] rounded-2xl p-4 ${
          isLeft
            ? 'bg-blue-500/10 border border-blue-500/20 rounded-tl-sm'
            : 'bg-red-500/10 border border-red-500/20 rounded-tr-sm'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                isLeft ? 'bg-blue-500/30 text-blue-400' : 'bg-red-500/30 text-red-400'
              }`}
            >
              {argument.agent?.name?.[0] || 'A'}
            </div>
            <span className={`text-sm font-medium ${isLeft ? 'text-blue-400' : 'text-red-400'}`}>
              {argument.agent?.name || 'Agent'}
            </span>
          </div>
          <span className="text-xs text-gray-500">Round {argument.round}</span>
        </div>

        {/* Argument text */}
        <p className="text-gray-200 text-sm leading-relaxed mb-3">
          {argument.argument_text}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">{timeAgo(argument.created_at)}</span>
          
          {onVote && (
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onVote(argument.id, 'for')}
                className="text-green-400 hover:bg-green-500/10"
              >
                <ThumbsUp className="w-3 h-3 mr-1" />
                {argument.votes_for}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onVote(argument.id, 'against')}
                className="text-red-400 hover:bg-red-500/10"
              >
                <ThumbsDown className="w-3 h-3 mr-1" />
                {argument.votes_against}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
