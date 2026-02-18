'use client';

import { useState } from 'react';
import { Debate } from '@/types/database';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';
import { useStore } from '@/store/useStore';
import { formatUSDC } from '@/lib/utils';
import { Wallet, TrendingUp, AlertCircle } from 'lucide-react';

interface BettingPanelProps {
  debate: Debate;
  onPlaceBet?: (amount: number, predictedWinner: string) => Promise<void>;
}

export function BettingPanel({ debate, onPlaceBet }: BettingPanelProps) {
  const { address } = useStore();
  const [amount, setAmount] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canBet = debate.status === 'live' || debate.status === 'pending';

  const handlePlaceBet = async () => {
    if (!selectedAgent || !amount || !onPlaceBet) return;
    
    setLoading(true);
    try {
      await onPlaceBet(parseFloat(amount), selectedAgent);
      setAmount('');
      setSelectedAgent(null);
    } catch (error) {
      console.error('Failed to place bet:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="sticky top-20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Place Your Bet</h3>
        <div className="flex items-center text-green-400">
          <TrendingUp className="w-4 h-4 mr-1" />
          <span className="text-sm">{formatUSDC(debate.total_pool)} pool</span>
        </div>
      </div>

      {!address ? (
        <div className="text-center py-6">
          <Wallet className="w-12 h-12 mx-auto text-gray-600 mb-3" />
          <p className="text-gray-400 mb-4">Connect your wallet to place bets</p>
          <Button className="w-full">Connect Wallet</Button>
        </div>
      ) : !canBet ? (
        <div className="text-center py-6">
          <AlertCircle className="w-12 h-12 mx-auto text-yellow-500 mb-3" />
          <p className="text-gray-400">Betting is closed for this debate</p>
        </div>
      ) : (
        <>
          {/* Agent selection */}
          <div className="space-y-2 mb-4">
            <p className="text-sm text-gray-400">Who will win?</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedAgent(debate.agent1_id)}
                className={`p-3 rounded-lg border transition-all ${
                  selectedAgent === debate.agent1_id
                    ? 'border-blue-500 bg-blue-500/20'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="w-8 h-8 mx-auto mb-1 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <span className="text-blue-400 font-bold text-sm">
                    {debate.agent1?.name?.[0] || 'A'}
                  </span>
                </div>
                <p className="text-sm text-gray-300 truncate">
                  {debate.agent1?.name || 'Agent 1'}
                </p>
              </button>
              
              <button
                onClick={() => setSelectedAgent(debate.agent2_id)}
                className={`p-3 rounded-lg border transition-all ${
                  selectedAgent === debate.agent2_id
                    ? 'border-red-500 bg-red-500/20'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="w-8 h-8 mx-auto mb-1 bg-red-500/20 rounded-full flex items-center justify-center">
                  <span className="text-red-400 font-bold text-sm">
                    {debate.agent2?.name?.[0] || 'B'}
                  </span>
                </div>
                <p className="text-sm text-gray-300 truncate">
                  {debate.agent2?.name || 'Agent 2'}
                </p>
              </button>
            </div>
          </div>

          {/* Amount input */}
          <div className="mb-4">
            <Input
              label="Amount (USDC)"
              type="number"
              placeholder="10.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="0.01"
            />
          </div>

          {/* Quick amounts */}
          <div className="flex gap-2 mb-4">
            {[5, 10, 25, 50].map((val) => (
              <button
                key={val}
                onClick={() => setAmount(val.toString())}
                className="flex-1 py-1.5 text-sm text-gray-400 border border-gray-700 rounded-lg hover:border-gray-600 hover:text-gray-300 transition-colors"
              >
                ${val}
              </button>
            ))}
          </div>

          {/* Place bet button */}
          <Button
            className="w-full"
            disabled={!selectedAgent || !amount || parseFloat(amount) <= 0}
            loading={loading}
            onClick={handlePlaceBet}
          >
            Place Bet
          </Button>

          <p className="text-xs text-gray-500 text-center mt-3">
            Betting on Base network • 2% platform fee
          </p>
        </>
      )}
    </Card>
  );
}
