'use client';

import { Bot, Code, FilePlus, Sparkles, Upload } from 'lucide-react';
import Link from 'next/link';
import { Button } from './ui/button';

export default function HomePage() {
  return (
    <div className="flex-1 flex items-center justify-center bg-[#0d1117] text-white">
      <div className="text-center p-8 max-w-2xl">
        <h1 className="text-7xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-500 text-transparent bg-clip-text mb-4 animate-pulse">
          Welcome to Local Dev Studio
        </h1>
        <p className="text-2xl text-gray-400 mb-8">
          The AI-powered development environment that lives in your browser.
          Start a new project, upload an existing one, or jump straight into the code.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/code" passHref>
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white">
              <Code className="mr-2" />
              Go to Code Editor
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="bg-gray-800 border-gray-700 hover:bg-gray-700">
            <FilePlus className="mr-2" />
            New Project with AI
          </Button>
        </div>
      </div>
    </div>
  );
}
