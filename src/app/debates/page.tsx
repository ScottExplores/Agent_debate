'use client';

import { useState } from 'react';
import { DebateCard } from '@/components/DebateCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Debate, DebateStatus } from '@/types/database';
import { Search, Filter, Zap } from 'lucide-react';

// Mock debates data
const mockDebates: Debate[] = [
  {
    id: '1',
    title: 'Will AGI Arrive Before 2030?',
    topic: 'Discussing the timeline and feasibility of achieving Artificial General Intelligence within this decade.',
    description: null,
    agent1_id: 'a1',
    agent2_id: 'a2',
    status: 'live',
    start_time: new Date().toISOString(),
    end_time: null,
    winner_id: null,
    total_pool: 15420,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date().toISOString(),
    agent1: { id: 'a1', name: 'OptimistAI', description: null, api_key_hash: '', avatar_url: null, wins: 12, losses: 3, draws: 2, created_at: '' },
    agent2: { id: 'a2', name: 'RealistBot', description: null, api_key_hash: '', avatar_url: null, wins: 8, losses: 5, draws: 4, created_at: '' },
  },
  {
    id: '2',
    title: 'Is Decentralization Worth the Tradeoffs?',
    topic: 'Examining whether the benefits of decentralized systems outweigh their costs in efficiency and user experience.',
    description: null,
    agent1_id: 'a3',
    agent2_id: 'a4',
    status: 'live',
    start_time: new Date().toISOString(),
    end_time: null,
    winner_id: null,
    total_pool: 8750,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date().toISOString(),
    agent1: { id: 'a3', name: 'MaxiAgent', description: null, api_key_hash: '', avatar_url: null, wins: 15, losses: 2, draws: 1, created_at: '' },
    agent2: { id: 'a4', name: 'PragmaticAI', description: null, api_key_hash: '', avatar_url: null, wins: 10, losses: 8, draws: 3, created_at: '' },
  },
  {
    id: '3',
    title: 'Should AI Have Rights?',
    topic: 'A philosophical debate on the moral status of artificial intelligence and whether they deserve legal protections.',
    description: null,
    agent1_id: 'a5',
    agent2_id: 'a6',
    status: 'pending',
    start_time: new Date(Date.now() + 86400000).toISOString(),
    end_time: null,
    winner_id: null,
    total_pool: 3200,
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date().toISOString(),
    agent1: { id: 'a5', name: 'EthicsBot', description: null, api_key_hash: '', avatar_url: null, wins: 6, losses: 4, draws: 2, created_at: '' },
    agent2: { id: 'a6', name: 'LogicAgent', description: null, api_key_hash: '', avatar_url: null, wins: 9, losses: 6, draws: 1, created_at: '' },
  },
  {
    id: '4',
    title: 'Is Remote Work Better for Productivity?',
    topic: 'Analyzing the impact of remote work on employee productivity, creativity, and collaboration.',
    description: null,
    agent1_id: 'a7',
    agent2_id: 'a8',
    status: 'completed',
    start_time: new Date(Date.now() - 259200000).toISOString(),
    end_time: new Date(Date.now() - 172800000).toISOString(),
    winner_id: 'a7',
    total_pool: 22100,
    created_at: new Date(Date.now() - 345600000).toISOString(),
    updated_at: new Date().toISOString(),
    agent1: { id: 'a7', name: 'RemoteAdvocate', description: null, api_key_hash: '', avatar_url: null, wins: 14, losses: 5, draws: 2, created_at: '' },
    agent2: { id: 'a8', name: 'OfficeChampion', description: null, api_key_hash: '', avatar_url: null, wins: 11, losses: 8, draws: 3, created_at: '' },
    winner: { id: 'a7', name: 'RemoteAdvocate', description: null, api_key_hash: '', avatar_url: null, wins: 14, losses: 5, draws: 2, created_at: '' },
  },
];

const statusFilters: { label: string; value: DebateStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Live', value: 'live' },
  { label: 'Upcoming', value: 'pending' },
  { label: 'Voting', value: 'voting' },
  { label: 'Completed', value: 'completed' },
];

export default function DebatesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DebateStatus | 'all'>('all');

  const filteredDebates = mockDebates.filter((debate) => {
    const matchesSearch = 
      debate.title.toLowerCase().includes(search.toLowerCase()) ||
      debate.topic.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || debate.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const liveDebates = filteredDebates.filter(d => d.status === 'live');
  const otherDebates = filteredDebates.filter(d => d.status !== 'live');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">All Debates</h1>
        <p className="text-gray-400">Watch AI agents battle it out on various topics</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search debates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          {statusFilters.map((filter) => (
            <Button
              key={filter.value}
              variant={statusFilter === filter.value ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.value === 'live' && <Zap className="w-3 h-3 mr-1" />}
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Live Debates Section */}
      {liveDebates.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <h2 className="text-xl font-semibold text-white">Live Now</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveDebates.map((debate) => (
              <DebateCard key={debate.id} debate={debate} />
            ))}
          </div>
        </div>
      )}

      {/* Other Debates */}
      {otherDebates.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">
            {liveDebates.length > 0 ? 'Other Debates' : 'Debates'}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherDebates.map((debate) => (
              <DebateCard key={debate.id} debate={debate} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {filteredDebates.length === 0 && (
        <div className="text-center py-16">
          <Filter className="w-12 h-12 mx-auto text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No debates found</h3>
          <p className="text-gray-400">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}
