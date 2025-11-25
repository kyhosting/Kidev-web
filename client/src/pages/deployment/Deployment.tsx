import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { Button } from "@/components/ui/button";
import { Rocket, GitBranch } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Deployment() {
  const [isDeploying, setIsDeploying] = useState(false);
  const { toast } = useToast();

  const handleDeploy = async () => {
    setIsDeploying(true);
    toast({
      title: "Deployment started",
      description: "Syncing files to InfinityFree...",
    });
    
    // Simulate deployment process
    setTimeout(() => {
      setIsDeploying(false);
      toast({
        title: "Deployment successful",
        description: "All changes deployed to production",
      });
    }, 3000);
  };

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-glow">Deployment Manager</h2>
        <p className="text-muted-foreground">Manage Deployments to InfinityFree</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <NeonCard glow className="flex flex-col justify-between">
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Rocket className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold">Production Deployment</h3>
            <p className="text-sm text-muted-foreground">Deploy latest changes to InfinityFree hosting.</p>
            
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className="flex items-center text-green-400">
                  <span className="mr-1 h-2 w-2 rounded-full bg-green-400" /> Live
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Last Deploy</span>
                <span>Just now</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Version</span>
                <span className="font-mono text-primary">v4.0.1</span>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex gap-3">
            <Button 
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              onClick={handleDeploy}
              disabled={isDeploying}
              data-testid="button-deploy"
            >
              {isDeploying ? "DEPLOYING..." : "Deploy Now"}
            </Button>
            <Button 
              variant="outline" 
              className="border-primary/20 hover:bg-primary/10 hover:text-primary"
              data-testid="button-sync"
            >
              Sync Only
            </Button>
          </div>
        </NeonCard>

        <NeonCard variant="purple" className="flex flex-col justify-between">
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary/10">
              <GitBranch className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="text-xl font-bold">Rollback</h3>
            <p className="text-sm text-muted-foreground">Revert to previous stable version.</p>
            
            <div className="mt-6 space-y-4">
              <div className="rounded border border-secondary/20 bg-secondary/5 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">v4.0.0 (Stable)</span>
                  <span className="text-xs text-muted-foreground">Yesterday</span>
                </div>
              </div>
              <div className="rounded border border-border bg-background/50 p-3 opacity-60">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">v3.9.8</span>
                  <span className="text-xs text-muted-foreground">3 days ago</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6">
            <Button 
              variant="destructive" 
              className="w-full shadow-[0_0_15px_rgba(255,45,149,0.2)]"
              data-testid="button-rollback"
            >
              Rollback to v4.0.0
            </Button>
          </div>
        </NeonCard>
      </div>

      <div className="mt-6">
        <NeonCard>
          <h3 className="mb-4 font-medium">Recent Activity</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start space-x-4 border-b border-border pb-4 last:border-0 last:pb-0">
                <div className="mt-1 h-2 w-2 rounded-full bg-primary" />
                <div>
                  <p className="text-sm font-medium">Successful deployment to InfinityFree</p>
                  <p className="text-xs text-muted-foreground">Triggered by admin • {i === 1 ? 'Just now' : `${i * 10} mins ago`}</p>
                  <div className="mt-2 font-mono text-xs text-muted-foreground bg-black/20 p-2 rounded">
                    &gt; Uploading files... Done (12 files)<br/>
                    &gt; Clearing cache... Done<br/>
                    &gt; Verifying checksums... OK
                  </div>
                </div>
              </div>
            ))}
          </div>
        </NeonCard>
      </div>
      
      <div className="mt-8 flex justify-center border-t border-border pt-4">
        <small className="text-muted-foreground opacity-50">Developed by KIFZLDEV</small>
      </div>
    </Layout>
  );
}
