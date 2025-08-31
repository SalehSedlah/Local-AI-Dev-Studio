
'use client';

import { File, ChevronRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';


interface FileExplorerProps {
  activeFile: string;
  onFileClick: (name: string) => void;
  files: string[];
}

export default function FileExplorer({ activeFile, onFileClick, files }: FileExplorerProps) {
  return (
    <div className="flex flex-col gap-2 mt-4 flex-1 min-h-0">
        <Input placeholder="Search files..." className="bg-gray-800 border-gray-700 focus:ring-purple-500" />
      <ScrollArea className="flex-1">
        <div className="flex flex-col mt-2 pr-2">
          {files.map((fileName) => (
              <Button
                  key={fileName}
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "w-full justify-start h-7 px-2 font-normal text-gray-400 hover:bg-gray-800 hover:text-white",
                    activeFile === fileName && "bg-purple-800/30 text-white"
                  )}
                  onClick={() => onFileClick(fileName)}
                >
                  <div className="flex items-center gap-2">
                      <div className="w-4" />
                      <File className="h-4 w-4 text-gray-500" />
                      <span className="truncate">{fileName}</span>
                  </div>
              </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
