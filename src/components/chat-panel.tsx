'use client';
import { useState, useTransition, useRef, useEffect } from 'react';
import { Bot, Loader, Send, Sparkles, User } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { handleAiChat } from '@/app/actions';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';


interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatPanel({ code }: { code: string }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your AI coding assistant. I can help you write code, debug issues, explain concepts, and optimize your applications. What would you like to work on?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollContainer = scrollAreaRef.current.querySelector('div');
        if (scrollContainer) {
            scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }
    }
  }, [messages]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    startTransition(async () => {
      const assistantResponse = await handleAiChat(input, code);
      const assistantMessage: Message = { role: 'assistant', content: assistantResponse };
      setMessages((prev) => [...prev, assistantMessage]);
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-4 border-b border-gray-800">
        <Bot className="h-5 w-5 text-purple-400" />
        <h2 className="text-lg font-semibold text-white">AI Assistant</h2>
      </div>
      
      <div className="flex-1 min-h-0">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-4 space-y-6">
            {messages.map((msg, index) => (
              <div key={index} className={cn("flex items-start gap-3", msg.role === 'user' ? 'justify-end' : '')}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                )}
                <div className={cn(
                  "p-3 rounded-lg max-w-sm prose prose-sm prose-invert",
                  msg.role === 'user' ? 'bg-gray-700 text-white' : 'bg-gray-800 text-gray-300'
                )}>
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                 {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            ))}
             {isPending && (
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center shrink-0">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="p-3 rounded-lg bg-gray-800">
                        <Loader className="animate-spin text-white" />
                    </div>
                </div>
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="p-4 border-t border-gray-800">
        <div className="grid grid-cols-2 gap-2 mb-2 text-xs">
            <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 hover:bg-gray-700">
                <Sparkles className="h-3 w-3 mr-2" /> Generate a React component
            </Button>
             <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 hover:bg-gray-700">
                <Sparkles className="h-3 w-3 mr-2" /> Optimize this code
            </Button>
        </div>
        <form onSubmit={handleSubmit} className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI to help with your code..."
            className="pr-12 bg-[#0d1117] border-gray-600 focus:ring-purple-500 resize-none"
            rows={2}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-2 bottom-2 h-8 w-8 bg-purple-600 hover:bg-purple-700"
            disabled={isPending || !input.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
