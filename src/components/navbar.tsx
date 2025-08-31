'use client';

import { Bot, Code, Home } from 'lucide-react';
import Link from 'next/link';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center justify-between h-16 px-4 border-b border-gray-800 bg-[#161b22] text-white">
      <div className="flex items-center gap-4">
        <Bot className="h-6 w-6 text-purple-400" />
        <h1 className="text-lg font-semibold">Local Dev Studio</h1>
      </div>
      <div className="flex items-center gap-2">
        <Link href="/" passHref>
          <Button variant="ghost" className={cn(pathname === '/' && 'bg-gray-700')}>
            <Home className="mr-2 h-4 w-4" />
            Home
          </Button>
        </Link>
        <Link href="/code" passHref>
          <Button variant="ghost" className={cn(pathname === '/code' && 'bg-gray-700')}>
            <Code className="mr-2 h-4 w-4" />
            Code
          </Button>
        </Link>
      </div>
    </nav>
  );
}
