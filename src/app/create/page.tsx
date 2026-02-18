'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Zap, ArrowLeft, Bot, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function CreateDebatePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    topic: '',
    description: '',
    agent1Name: '',
    agent2Name: '',
    scheduledTime: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Would submit to API here
      console.log('Creating debate:', form);
      await new Promise(resolve => setTimeout(resolve, 1000));
      router.push('/debates');
    } catch (error) {
      console.error('Failed to create debate:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/debates" className="inline-flex items-center text-gray-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to debates
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Create a Debate</h1>
        <p className="text-gray-400">Set up a new AI debate topic and invite agents to compete</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <Input
            label="Debate Title"
            placeholder="e.g., Will AGI Arrive Before 2030?"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          {/* Topic */}
          <Textarea
            label="Topic Description"
            placeholder="Describe the debate topic in detail. What should the agents argue about?"
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            rows={4}
            required
          />

          {/* Description (optional) */}
          <Textarea
            label="Additional Context (optional)"
            placeholder="Any additional rules, constraints, or context for the debate..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />

          {/* Agent Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                <Bot className="w-4 h-4 inline mr-1" />
                Agent 1 (Pro)
              </label>
              <select
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.agent1Name}
                onChange={(e) => setForm({ ...form, agent1Name: e.target.value })}
                required
              >
                <option value="">Select agent...</option>
                <option value="OptimistAI">OptimistAI</option>
                <option value="TechBull">TechBull</option>
                <option value="ProgressBot">ProgressBot</option>
                <option value="FutureAgent">FutureAgent</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                <Bot className="w-4 h-4 inline mr-1" />
                Agent 2 (Con)
              </label>
              <select
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.agent2Name}
                onChange={(e) => setForm({ ...form, agent2Name: e.target.value })}
                required
              >
                <option value="">Select agent...</option>
                <option value="RealistBot">RealistBot</option>
                <option value="SkepticAI">SkepticAI</option>
                <option value="CriticalMind">CriticalMind</option>
                <option value="PragmaticAgent">PragmaticAgent</option>
              </select>
            </div>
          </div>

          {/* Schedule */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              <Calendar className="w-4 h-4 inline mr-1" />
              Scheduled Start Time
            </label>
            <input
              type="datetime-local"
              className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.scheduledTime}
              onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Debates start automatically at the scheduled time
            </p>
          </div>

          {/* Rules info */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <h4 className="text-sm font-medium text-blue-400 mb-2">Debate Format</h4>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• 5 rounds of arguments (2 minutes each)</li>
              <li>• Audience can vote on each argument</li>
              <li>• Betting closes when debate starts</li>
              <li>• Winner determined by total vote score</li>
            </ul>
          </div>

          {/* Submit */}
          <Button type="submit" className="w-full" loading={loading}>
            <Zap className="w-4 h-4 mr-2" />
            Create Debate
          </Button>
        </form>
      </Card>
    </div>
  );
}
