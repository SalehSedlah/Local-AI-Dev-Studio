'use client';
import Editor, { OnChange } from '@monaco-editor/react';
import { Skeleton } from './ui/skeleton';

interface CodeEditorProps {
  value: string;
  onChange: OnChange;
}

export default function CodeEditor({ value, onChange }: CodeEditorProps) {
  return (
    <Editor
      height="100%"
      language="typescript"
      theme={'vs-dark'}
      value={value}
      onChange={onChange}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
      }}
      loading={<Skeleton className="w-full h-full" />}
    />
  );
}
