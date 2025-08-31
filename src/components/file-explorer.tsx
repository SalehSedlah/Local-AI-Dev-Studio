'use client';

import { Folder, File, ChevronRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from './ui/sidebar';

interface FileNode {
  name: string;
  children?: FileNode[];
}

const fileTree: FileNode[] = [
  {
    name: 'src',
    children: [
      {
        name: 'app',
        children: [
          { name: 'globals.css' },
          { name: 'layout.tsx' },
          { name: 'page.tsx' },
        ],
      },
      {
        name: 'components',
        children: [
          { name: 'dev-studio.tsx' },
          { name: 'editor.tsx' },
          { name: 'file-explorer.tsx' },
        ],
      },
      {
        name: 'ai',
        children: [
          { name: 'genkit.ts' },
        ],
      }
    ],
  },
  { name: 'package.json' },
  { name: 'tailwind.config.ts' },
  { name: 'next.config.ts' },
];

function FileNode({ node, level = 0 }: { node: FileNode; level?: number }) {
  const isDirectory = !!node.children;
  const [isOpen, setIsOpen] = useState(isDirectory ? level < 1 : false);

  if (isDirectory) {
    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="w-full justify-start px-2 h-8">
            <div style={{ paddingLeft: `${level * 1}rem` }} className="flex items-center gap-1">
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              <Folder className="h-4 w-4 text-sky-500" />
              <span>{node.name}</span>
            </div>
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="flex flex-col">
            {node.children?.map((child) => (
              <FileNode key={child.name} node={child} level={level + 1} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <Button variant="ghost" size="sm" className="w-full justify-start px-2 h-8 font-normal">
      <div style={{ paddingLeft: `${level * 1}rem` }} className="flex items-center gap-1">
        <div className="w-4" />
        <File className="h-4 w-4 text-gray-500" />
        <span>{node.name}</span>
      </div>
    </Button>
  );
}

export default function FileExplorer() {
  return (
    <>
      <SidebarHeader />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Explorer</SidebarGroupLabel>
          <div className="flex flex-col">
            {fileTree.map((node) => (
              <FileNode key={node.name} node={node} />
            ))}
          </div>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
