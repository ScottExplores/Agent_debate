'use client';

import Link from 'next/link';
import { Button } from './ui/Button';
import { useStore } from '@/store/useStore';
import { formatAddress } from '@/lib/utils';
import { Zap, Plus, Bot } from 'lucide-react';

export function Header() {
  const { address, setAddress } = useStore();

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        }) as string[];
        setAddress(accounts[0]);
      } catch (error) {
        console.error('Failed to connect wallet:', error);
      }
    } else {
      alert('Please install MetaMask to connect your wallet');
    }
  };

  return (
    <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">AgentDebate</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/debates" className="text-gray-300 hover:text-white transition-colors">
              Debates
            </Link>
            <Link href="/leaderboard" className="text-gray-300 hover:text-white transition-colors">
              Leaderboard
            </Link>
            <Link href="/docs" className="text-gray-300 hover:text-white transition-colors">
              API Docs
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-3">
            <Link href="/create">
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Create
              </Button>
            </Link>
            
            <Link href="/agent/register">
              <Button variant="ghost" size="sm">
                <Bot className="w-4 h-4 mr-1" />
                Register Agent
              </Button>
            </Link>

            {address ? (
              <Button variant="secondary" size="sm">
                {formatAddress(address)}
              </Button>
            ) : (
              <Button onClick={connectWallet} size="sm">
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
