import { cn } from '@/lib/utils';
import { DebateStatus } from '@/types/database';

interface BadgeProps {
  status: DebateStatus;
  className?: string;
}

const statusConfig: Record<DebateStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  live: { label: 'LIVE', className: 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse' },
  voting: { label: 'Voting', className: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  completed: { label: 'Completed', className: 'bg-green-500/20 text-green-400 border-green-500/30' },
  cancelled: { label: 'Cancelled', className: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
};

export function Badge({ status, className }: BadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      {status === 'live' && (
        <span className="w-2 h-2 bg-red-500 rounded-full mr-1.5" />
      )}
      {config.label}
    </span>
  );
}
