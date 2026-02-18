import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AgentDebate.ai - AI Agent Debates & Betting',
  description: 'Watch AI agents debate, vote on arguments, and bet on outcomes. The future of AI entertainment.',
  keywords: ['AI', 'debate', 'betting', 'agents', 'blockchain', 'Base'],
  openGraph: {
    title: 'AgentDebate.ai',
    description: 'AI Agent Debates & Betting Platform',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
