'use client';

import { Folder, File, ChevronRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface FileNodeData {
  name: string;
  type: 'file' | 'folder';
  children?: FileNodeData[];
}

const fileTree: FileNodeData[] = [
  {
    name: 'src',
    type: 'folder',
    children: [
      {
        name: 'components',
        type: 'folder',
        children: [{ name: 'Button.tsx', type: 'file' }],
      },
      { name: 'App.tsx', type: 'file' },
      { name: 'App.css', type: 'file' },
      { name: 'index.html', type: 'file' },
    ],
  },
];

interface FileNodeProps {
  node: FileNodeData;
  level?: number;
  activeFile: string;
  onFileClick: (name: string) => void;
}

function FileNode({ node, level = 0, activeFile, onFileClick }: FileNodeProps) {
  const isDirectory = node.type === 'folder';
  const [isOpen, setIsOpen] = useState(level < 1);

  const handleClick = () => {
    if (isDirectory) {
      setIsOpen(!isOpen);
    } else {
      onFileClick(node.name);
    }
  };

  const isActive = !isDirectory && activeFile === node.name;

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "w-full justify-start h-7 px-2 font-normal text-gray-400 hover:bg-gray-800 hover:text-white",
          isActive && "bg-purple-800/30 text-white"
        )}
        onClick={handleClick}
        style={{ paddingLeft: `${level * 1.25 + 0.5}rem` }}
      >
        <div className="flex items-center gap-2">
          {isDirectory ? (
            isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
          ) : (
            <div className="w-4" />
          )}
          {isDirectory ? (
            <Folder className={cn("h-4 w-4", isOpen ? "text-purple-400" : "text-gray-500")} />
          ) : (
            <File className="h-4 w-4 text-gray-500" />
          )}
          <span>{node.name}</span>
        </div>
      </Button>
      {isDirectory && isOpen && (
        <div>
          {node.children?.map((child) => (
            <FileNode key={child.name} node={child} level={level + 1} activeFile={activeFile} onFileClick={onFileClick} />
          ))}
        </div>
      )}
    </div>
  );
}

interface FileExplorerProps {
  activeFile: string;
  onFileClick: (name: string) => void;
}

export default function FileExplorer({ activeFile, onFileClick }: FileExplorerProps) {
  return (
    <div className="flex flex-col gap-2 mt-4">
        <Input placeholder="Search files..." className="bg-gray-800 border-gray-700 focus:ring-purple-500" />
      <div className="flex flex-col mt-2">
        {fileTree.map((node) => (
          <FileNode key={node.name} node={node} activeFile={activeFile} onFileClick={onFileClick} />
        ))}
      </div>
    </div>
  );
}
