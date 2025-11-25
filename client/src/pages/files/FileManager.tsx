import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { MOCK_FILES } from "@/lib/mockData";
import { Folder, File, FileText, Code, MoreVertical, Download, Trash2, Edit2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function FileManager() {
  // Flatten function for demo purposes to show a list
  const renderFile = (file: any, depth = 0) => {
     return (
        <div key={file.id} className="group flex items-center justify-between rounded-md p-2 hover:bg-accent/50" style={{ paddingLeft: `${depth * 20 + 8}px` }}>
           <div className="flex items-center gap-3">
              {file.type === 'folder' ? (
                  <Folder className="h-4 w-4 text-primary" />
              ) : file.language === 'python' || file.language === 'javascript' ? (
                  <Code className="h-4 w-4 text-secondary" />
              ) : (
                  <FileText className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-sm text-foreground group-hover:text-glow">{file.name}</span>
           </div>
           
           <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">{file.size || '-'}</span>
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
                      <DropdownMenuItem className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                  </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
     );
  };

  const renderTree = (nodes: any[], depth = 0) => {
      return nodes.map(node => (
          <div key={node.id}>
              {renderFile(node, depth)}
              {node.children && renderTree(node.children, depth + 1)}
          </div>
      ));
  };

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <div>
            <h2 className="text-3xl font-bold tracking-tight text-glow">File Manager</h2>
            <p className="text-muted-foreground">Browse, Edit, and Manage Server Files</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]">
            Upload File
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
         <NeonCard className="col-span-1 md:col-span-3 lg:col-span-2" glow>
            <div className="mb-4 flex items-center border-b border-border pb-2">
                <span className="font-mono text-sm text-muted-foreground">/home/kifzldev/server-panel</span>
            </div>
            <div className="space-y-1">
                {renderTree(MOCK_FILES)}
            </div>
         </NeonCard>
         
         <div className="col-span-1 hidden space-y-4 lg:block">
            <NeonCard>
                <h3 className="mb-2 font-medium">Quick Actions</h3>
                <div className="space-y-2">
                     <Button variant="outline" className="w-full justify-start border-primary/20 hover:bg-primary/10 hover:text-primary">
                        Create New File
                     </Button>
                     <Button variant="outline" className="w-full justify-start border-primary/20 hover:bg-primary/10 hover:text-primary">
                        Create New Folder
                     </Button>
                     <Button variant="outline" className="w-full justify-start border-primary/20 hover:bg-primary/10 hover:text-primary">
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
