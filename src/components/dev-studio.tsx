'use client';

import { useState, useTransition, useRef } from 'react';
import { Bot, Code, Download, Eye, FilePlus, Loader, Save, Sparkles, Upload } from 'lucide-react';
import dynamic from 'next/dynamic';

import { handleGenerateCode } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import FileExplorer from './file-explorer';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const Editor = dynamic(() => import('@/components/editor'), { ssr: false });

const defaultCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My App</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white flex items-center justify-center h-screen text-gray-800">
  <div class="text-center p-8">
    <h1 class="text-5xl font-extrabold text-blue-600 mb-4">Hello, Dev!</h1>
    <p class="text-xl text-gray-600">This is your live preview. Code on the left, see results here.</p>
  </div>
</body>
</html>`;

export default function DevStudio() {
  const [code, setCode] = useState<string>(defaultCode);
  const [prompt, setPrompt] = useState<string>('');
  const [newProjectPrompt, setNewProjectPrompt] = useState<string>('');
  const [previewKey, setPreviewKey] = useState<number>(0);
  const [isPending, startTransition] = useTransition();
  const [isNewProjectFlow, setIsNewProjectFlow] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onGenerateCode = (generationPrompt: string, isNewProject: boolean = false) => {
    setIsNewProjectFlow(isNewProject);
    startTransition(async () => {
      const result = await handleGenerateCode(generationPrompt);
      setCode(result);
      toast({
        title: isNewProject ? "Project Created!" : "Code Generated!",
        description: isNewProject 
          ? "The AI has created your new project."
          : "The AI has updated the code in the editor.",
      });
      setPreviewKey(prev => prev + 1);
      if (isNewProject) {
        setIsDialogOpen(false);
        setNewProjectPrompt('');
      }
    });
  };

  const onSaveProject = () => {
    toast({
      title: "Project Saved!",
      description: "Your project has been saved locally (simulated).",
    });
  };
  
  const onUpdatePreview = () => {
    setPreviewKey(prev => prev + 1);
     toast({
        title: "Preview Updated!",
        description: "The preview has been refreshed with the latest code.",
      });
  }
  
  const onUploadFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setCode(content);
        setPreviewKey(prev => prev + 1);
        toast({
          title: "File Uploaded!",
          description: `${file.name} has been loaded into the editor.`,
        });
      };
      reader.readAsText(file);
    }
    // Reset the input value to allow uploading the same file again
    if(event.target) {
      event.target.value = '';
    }
  };
  
  const onDownloadProject = () => {
    toast({
      title: "Project Downloaded!",
      description: "Your project has been downloaded (simulated).",
    });
  };

  return (
    <SidebarProvider>
      <div className="flex flex-col h-screen bg-muted/40">
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Bot className="h-6 w-6 text-primary" />
            <h1 className="text-lg font-semibold">Local AI Dev Studio</h1>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline" size="sm" onClick={onUpdatePreview}>
              <Eye />
              Update Preview
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <FilePlus />
                  New Project
                </Button>
              </DialogTrigger>
              <DialogContent>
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
                    className="font-code"
                    rows={5}
                    value={newProjectPrompt}
                    onChange={(e) => setNewProjectPrompt(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button 
                    onClick={() => onGenerateCode(newProjectPrompt, true)} 
                    disabled={isPending || !newProjectPrompt}
                  >
                    {isPending && isNewProjectFlow ? <Loader className="animate-spin" /> : <Sparkles />}
                    Create Project
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept=".html,.htm"
            />
            <Button variant="outline" size="sm" onClick={onUploadFile}>
              <Upload />
              Upload File
            </Button>
            <Button variant="outline" size="sm" onClick={onDownloadProject}>
              <Download />
              Download Project
            </Button>
            <Button size="sm" onClick={onSaveProject}>
              <Save />
              Save Project
            </Button>
          </div>
        </header>
        <div className="flex flex-1 min-h-0">
          <Sidebar collapsible="icon">
            <FileExplorer />
          </Sidebar>
          <SidebarInset>
            <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Code /> Editor</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col min-h-0">
                  <div className="border rounded-md flex-1 relative">
                    <Editor value={code} onChange={(value) => setCode(value || '')} />
                  </div>
                </CardContent>
                <Separator className="my-4" />
                <CardFooter className="flex flex-col items-start gap-4">
                  <div className="w-full">
                    <Label htmlFor="ai-prompt" className="flex items-center gap-2 mb-2 font-semibold">
                      <Sparkles className="text-accent h-5 w-5" />
                      AI Code Assistant
                    </Label>
                    <Textarea
                      id="ai-prompt"
                      placeholder="e.g., 'a pricing page with three tiers using tailwind'"
                      className="font-code"
                      rows={3}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                    />
                  </div>
                  <Button onClick={() => onGenerateCode(prompt)} disabled={isPending || !prompt} className="w-full">
                    {isPending && !isNewProjectFlow ? (
                      <Loader className="animate-spin" />
                    ) : (
                      <Sparkles />
                    )}
                    Generate Code
                  </Button>
                </CardFooter>
              </Card>
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Eye /> Preview</CardTitle>
                  <CardDescription>A live preview of your code.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <iframe
                    key={previewKey}
                    srcDoc={code}
                    title="App Preview"
                    className="w-full h-full border rounded-md bg-white"
                    sandbox="allow-scripts allow-same-origin"
                  />
                </CardContent>
              </Card>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
