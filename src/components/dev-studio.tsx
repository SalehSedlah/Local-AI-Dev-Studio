
'use client';

import { useState, useTransition, useRef, useEffect } from 'react';
import { Bot, Code, Download, Eye, FilePlus, Flame, Laptop, Loader, Save, Sparkles, Upload, PanelLeft, Play, Sun, Moon, GitFork, Star, Bell, FolderUp, Home } from 'lucide-react';
import dynamic from 'next/dynamic';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

import { handleGenerateCode } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import FileExplorer from './file-explorer';
import ChatPanel from './chat-panel';
import { Separator } from './ui/separator';

const Editor = dynamic(() => import('@/components/editor'), { ssr: false });

const defaultCode = `import React from 'react';

export default function WelcomeComponent() {
  return (
    <div className="flex items-center justify-center h-full bg-gray-100">
      <div className="text-center p-8">
        <h1 className="text-5xl font-bold mb-4">
          Welcome to Local Dev Studio
        </h1>
        <p className="text-xl text-gray-600">Build amazing apps with AI</p>
      </div>
    </div>
  );
}
`;

interface FileData {
  name: string;
  content: string;
}

const initialFiles: FileData[] = [
    { name: 'WelcomeComponent.tsx', content: defaultCode },
    { name: 'styles.css', content: '/* Add your CSS here */' },
    { name: 'app.js', content: '// Add your JavaScript here' },
];


export default function DevStudio() {
  const [files, setFiles] = useState<FileData[]>(initialFiles);
  const [activeFile, setActiveFile] = useState('WelcomeComponent.tsx');
  const [code, setCode] = useState<string>(defaultCode);
  const [newProjectPrompt, setNewProjectPrompt] = useState<string>('');
  const [previewKey, setPreviewKey] = useState<number>(0);
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedFiles = localStorage.getItem('dev-studio-files');
      const savedActiveFile = localStorage.getItem('dev-studio-activeFile');

      if (savedFiles) {
        const parsedFiles: FileData[] = JSON.parse(savedFiles);
        if (parsedFiles.length > 0) {
          setFiles(parsedFiles);
          const activeFileName = savedActiveFile || parsedFiles[0].name;
          setActiveFile(activeFileName);
          const activeFileContent = parsedFiles.find(f => f.name === activeFileName)?.content;
          if (activeFileContent) {
            setCode(activeFileContent);
          } else if (parsedFiles.length > 0) {
             setCode(parsedFiles[0].content);
          }
        }
      }
    } catch (error) {
      console.error("Failed to load from localStorage", error);
    }
  }, []);

  const saveToLocalStorage = (newFiles: FileData[], newActiveFile: string) => {
     try {
        localStorage.setItem('dev-studio-files', JSON.stringify(newFiles));
        localStorage.setItem('dev-studio-activeFile', newActiveFile);
     } catch (error) {
       console.error("Failed to save to localStorage", error);
     }
  };
  
  const handleFileClick = (fileName: string) => {
    const file = files.find(f => f.name === fileName);
    if (file) {
      setActiveFile(fileName);
      setCode(file.content);
      saveToLocalStorage(files, fileName);
    }
  };
  
  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    const updatedFiles = files.map(f =>
      f.name === activeFile ? { ...f, content: newCode } : f
    );
    setFiles(updatedFiles);
  };
  
  const onSaveAll = () => {
    saveToLocalStorage(files, activeFile);
    toast({
      title: "Project Saved!",
      description: "Your files have been saved to local storage.",
    });
  };

  const onGenerateCode = (generationPrompt: string) => {
    startTransition(async () => {
      const result = await handleGenerateCode(generationPrompt);
      const newFileName = 'GeneratedComponent.tsx';
      const newFiles = [{ name: newFileName, content: result }];
      setFiles(newFiles);
      setActiveFile(newFileName);
      setCode(result);
      saveToLocalStorage(newFiles, newFileName);
      
      toast({
        title: "Project Created!",
        description: "The AI has created your new project."
      });
      setPreviewKey(prev => prev + 1);
      setIsDialogOpen(false);
      setNewProjectPrompt('');
    });
  };
  
  const onUpdatePreview = () => {
    setPreviewKey(prev => prev + 1);
     toast({
        title: "Preview Updated!",
        description: "The preview has been refreshed with the latest code.",
      });
  }
  
  const handleFolderChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files;
    if (uploadedFiles && uploadedFiles.length > 0) {
      const newFiles: FileData[] = [];
      let filesProcessed = 0;

      Array.from(uploadedFiles).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          const filePath = (file as any).webkitRelativePath || file.name;
          newFiles.push({ name: filePath, content });
          filesProcessed++;

          if (filesProcessed === uploadedFiles.length) {
            setFiles(newFiles);
            const firstFile = newFiles[0];
            if (firstFile) {
              setActiveFile(firstFile.name);
              setCode(firstFile.content);
              saveToLocalStorage(newFiles, firstFile.name);
            } else {
                saveToLocalStorage(newFiles, '');
            }
            
            toast({
              title: "Folder Uploaded!",
              description: `${uploadedFiles.length} files have been loaded into the editor.`,
            });
          }
        };
        reader.readAsText(file);
      });
    }
    if(event.target) {
      event.target.value = '';
    }
  };
  
  const handleDownloadProject = () => {
    const zip = new JSZip();
    files.forEach(file => {
      zip.file(file.name, file.content);
    });
    zip.generateAsync({ type: "blob" }).then(content => {
      saveAs(content, "dev-studio-project.zip");
      toast({
        title: "Project Downloading!",
        description: "Your project is being downloaded as a zip file.",
      });
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#0d1117] text-gray-300 font-sans">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-800 px-4 bg-[#161b22]">
        <div className="flex items-center gap-4">
            <Bot className="h-6 w-6 text-purple-400" />
            <h1 className="text-lg font-semibold">Local AI Dev Studio</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost"><Home className="h-4 w-4 mr-2" /> Home</Button>
          <Button variant="ghost" className="bg-gray-700"><Code className="h-4 w-4 mr-2" /> Code</Button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-[auto_1fr_auto] min-h-0">
        <aside className="w-64 flex flex-col border-r border-gray-800 p-2 bg-[#161b22]">
          <div className="p-2 space-y-2">
             <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full bg-gray-800 border-gray-700 hover:bg-gray-700">
                    <FilePlus className="mr-2" />
                    New Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#161b22] border-gray-700 text-white">
                  <DialogHeader>
                    <DialogTitle>Create a New Project</DialogTitle>
                    <DialogDescription>
                      Describe the project you want the AI to create.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Textarea
                      id="new-project-prompt"
                      placeholder="e.g., 'a personal portfolio website with a blog section'"
                      className="font-code bg-[#0d1117] border-gray-600 focus:ring-purple-500"
                      rows={5}
                      value={newProjectPrompt}
                      onChange={(e) => setNewProjectPrompt(e.target.value)}
                    />
                  </div>
                  <DialogFooter>
                    <Button 
                      onClick={() => onGenerateCode(newProjectPrompt)} 
                      disabled={isPending || !newProjectPrompt}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {isPending ? <Loader className="animate-spin" /> : <Sparkles />}
                      Create Project
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button variant="outline" className="w-full bg-gray-800 border-gray-700 hover:bg-gray-700" onClick={() => fileInputRef.current?.click()}>
                  <FolderUp className="mr-2" />
                  Upload Folder
              </Button>
          </div>
          <FileExplorer activeFile={activeFile} onFileClick={handleFileClick} files={files.map(f => f.name)} />
        </aside>
        
        <div className="flex flex-col">
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-800 px-4">
              <div className="flex items-center gap-2 text-xs">
                <Button variant="ghost" size="sm" className="flex items-center gap-1"><Star className="h-3 w-3" /> Star</Button>
                <Button variant="ghost" size="sm" className="flex items-center gap-1"><GitFork className="h-3 w-3" /> Fork</Button>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="ghost" size="sm" onClick={onSaveAll}>Save All</Button>
                 <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 hover:bg-gray-700" onClick={handleDownloadProject}><Download className="h-4 w-4 mr-2" />Download</Button>
                 <Button className="bg-purple-600 hover:bg-purple-700 text-white" onClick={onUpdatePreview}><Play className="h-4 w-4 mr-2" />Run</Button>
                 <Separator orientation="vertical" className="h-6 bg-gray-700" />
                 <Button variant="ghost" size="sm" onClick={() => toast({ title: 'Coming Soon!', description: 'Deployment feature is under development.' })}>Deploy</Button>
                 <Button variant="ghost" size="sm" onClick={() => toast({ title: 'Coming Soon!', description: 'Sync feature is under development.' })}>Sync</Button>
                 <Separator orientation="vertical" className="h-6 bg-gray-700" />
                 <Button variant="ghost" size="icon" onClick={() => toast({ title: 'No new notifications', description: 'You are all caught up!' })}><Bell className="h-4 w-4" /></Button>
                 <div className="w-8 h-8 rounded-full bg-gray-700"></div>
              </div>
            </header>
            
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-px bg-gray-800">
              <div className="flex flex-col bg-[#0d1117]">
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between bg-[#161b22] px-4 py-2 border-b border-gray-800">
                      <span className="text-sm font-medium text-white">{activeFile}</span>
                      <div className="flex items-center gap-2">
                         <Button variant="ghost" size="sm" onClick={onUpdatePreview}><Eye className="h-4 w-4 mr-2" />Live Preview</Button>
                         <Button variant="ghost" size="sm"><Flame className="h-4 w-4 mr-2" />Hot Reload</Button>
                      </div>
                    </div>
                    <div className="flex-1 relative">
                      <Editor value={code} onChange={(value) => handleCodeChange(value || '')} />
                    </div>
                </div>
              </div>
              <div className="flex flex-col bg-[#0d1117]">
                 <div className="flex h-full items-center justify-between bg-[#161b22] border-b border-gray-800">
                    <Card className="w-full h-full rounded-none border-0">
                        <CardContent className="w-full h-full p-0">
                            <iframe
                                key={previewKey}
                                srcDoc={code}
                                title="App Preview"
                                className="w-full h-full bg-white"
                                sandbox="allow-scripts allow-same-origin"
                            />
                        </CardContent>
                    </Card>
                </div>
              </div>
            </main>
        </div>

        <aside className="w-80 border-l border-gray-800 bg-[#161b22]">
          <ChatPanel code={code} />
        </aside>

         <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFolderChange} 
            className="hidden" 
            // @ts-ignore
            webkitdirectory=""
            directory=""
            multiple
          />
      </div>
    </div>
  );
}
