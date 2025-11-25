import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { Folder, FileText, Code, MoreVertical, Download, Trash2, Edit2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface FileItem {
  name: string;
  type: "folder" | "file";
  size: string;
  path: string;
}

export default function FileManager() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchFiles = async (path = "") => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/files?path=${path}`);
      if (response.ok) {
        const data = await response.json();
        setFiles(data.files);
        setCurrentPath(data.currentPath);
      } else {
        toast({ title: "Error", description: "Failed to load files", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Connection failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleDelete = async (path: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;
    try {
      const response = await fetch(`/api/files/delete?path=${path}`, { method: "DELETE" });
      if (response.ok) {
        toast({ title: "Success", description: "File deleted successfully" });
        fetchFiles(currentPath);
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete file", variant: "destructive" });
    }
  };

  const renderFile = (file: FileItem) => {
    return (
      <div key={file.path} className="group flex items-center justify-between rounded-md p-2 hover:bg-accent/50">
        <div className="flex items-center gap-3">
          {file.type === 'folder' ? (
            <>
              <Folder className="h-4 w-4 text-primary" />
              <button 
                onClick={() => fetchFiles(file.path)}
                className="text-sm text-foreground group-hover:text-glow cursor-pointer"
              >
                {file.name}
              </button>
            </>
          ) : (
            <>
              {file.name.endsWith('.py') || file.name.endsWith('.js') || file.name.endsWith('.ts') ? (
                <Code className="h-4 w-4 text-secondary" />
              ) : (
                <FileText className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-sm text-foreground group-hover:text-glow">{file.name}</span>
            </>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">{file.size}</span>
          {file.type === 'file' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="border-primary/20 bg-card">
                <DropdownMenuItem>
                  <Edit2 className="mr-2 h-4 w-4" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" /> Download
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-destructive focus:text-destructive"
                  onClick={() => handleDelete(file.path)}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-glow">File Manager</h2>
          <p className="text-muted-foreground">Browse, Edit, and Manage Server Files</p>
        </div>
        <Button 
          className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          data-testid="button-upload"
        >
          Upload File
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <NeonCard className="col-span-1 md:col-span-3 lg:col-span-2" glow>
          <div className="mb-4 flex items-center border-b border-border pb-2">
            <span className="font-mono text-sm text-muted-foreground">
              /workspace{currentPath ? `/${currentPath}` : ''}
            </span>
          </div>
          {isLoading ? (
            <div className="text-muted-foreground">Loading files...</div>
          ) : files.length === 0 ? (
            <div className="text-muted-foreground">No files in this directory</div>
          ) : (
            <div className="space-y-1">
              {currentPath && (
                <button
                  onClick={() => {
                    const parentPath = currentPath.split('/').slice(0, -1).join('/');
                    fetchFiles(parentPath);
                  }}
                  className="group flex items-center gap-3 rounded-md p-2 hover:bg-accent/50"
                >
                  <Folder className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground group-hover:text-glow">..</span>
                </button>
              )}
              {files.map(renderFile)}
            </div>
          )}
        </NeonCard>
        
        <div className="col-span-1 hidden space-y-4 lg:block">
          <NeonCard>
            <h3 className="mb-2 font-medium">Quick Actions</h3>
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start border-primary/20 hover:bg-primary/10 hover:text-primary"
                data-testid="button-new-file"
              >
                Create New File
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-primary/20 hover:bg-primary/10 hover:text-primary"
                data-testid="button-new-folder"
              >
                Create New Folder
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-primary/20 hover:bg-primary/10 hover:text-primary"
                onClick={() => fetchFiles(currentPath)}
                data-testid="button-refresh-files"
              >
                Refresh Directory
              </Button>
            </div>
          </NeonCard>
          
          <NeonCard variant="purple">
            <h3 className="mb-2 font-medium text-secondary">Storage Info</h3>
            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>Used Space</span>
                  <span>28%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/20">
                  <div className="h-full w-[28%] bg-secondary" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block text-muted-foreground">Total</span>
                  <span className="font-mono">50 GB</span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Available</span>
                  <span className="font-mono">36 GB</span>
                </div>
              </div>
            </div>
          </NeonCard>
        </div>
      </div>
      
      <div className="mt-8 flex justify-center border-t border-border pt-4">
        <small className="text-muted-foreground opacity-50">Developed by KIFZLDEV</small>
      </div>
    </Layout>
  );
}
