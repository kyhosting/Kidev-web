import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { Button } from "@/components/ui/button";
import { Play, Square, RotateCw, Cpu, Rocket } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Process {
  pid: number;
  name: string;
  status: string;
  cpu: string;
  mem: string;
}

export default function System() {
  const [processes, setProcesses] = useState<Process[]>([]);

  useEffect(() => {
    const fetchProcesses = async () => {
      try {
        const response = await fetch("/api/system/processes");
        if (response.ok) {
          const data = await response.json();
          setProcesses(data);
        }
      } catch (error) {
        console.error("Failed to fetch processes:", error);
      }
    };

    fetchProcesses();
    const interval = setInterval(fetchProcesses, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-glow">System Monitor</h2>
        <p className="text-muted-foreground">Process Management & Resource Allocation</p>
      </div>

      <div className="grid gap-6">
        <NeonCard glow>
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-medium">Active Processes</h3>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="border-primary/20 hover:bg-primary/10 hover:text-primary"
                  data-testid="button-refresh"
                >
                    <RotateCw className="mr-2 h-4 w-4" /> Refresh
                </Button>
            </div>
            
            <div className="rounded-md border border-border">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-border bg-muted/50">
                            <th className="p-4 font-medium text-muted-foreground">PID</th>
                            <th className="p-4 font-medium text-muted-foreground">Name</th>
                            <th className="p-4 font-medium text-muted-foreground">Status</th>
                            <th className="p-4 font-medium text-muted-foreground">CPU</th>
                            <th className="p-4 font-medium text-muted-foreground">Memory</th>
                            <th className="p-4 font-medium text-muted-foreground text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {processes.map((proc) => (
                            <tr key={proc.pid} className="border-b border-border last:border-0 hover:bg-muted/20" data-testid={`row-process-${proc.pid}`}>
                                <td className="p-4 font-mono text-muted-foreground">{proc.pid}</td>
                                <td className="p-4 font-medium">{proc.name}</td>
                                <td className="p-4">
                                    <Badge variant="outline" className={
                                        proc.status === 'running' ? 'border-green-500/50 text-green-400 bg-green-500/10' : 
                                        proc.status === 'sleeping' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' : 'border-red-500/50 text-red-400'
                                    }>
                                        {proc.status}
                                    </Badge>
                                </td>
                                <td className="p-4 font-mono">{proc.cpu}</td>
                                <td className="p-4 font-mono">{proc.mem}</td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-green-400">
                                            <Play className="h-4 w-4" />
                                        </Button>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-red-400">
                                            <Square className="h-4 w-4" />
                                        </Button>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-yellow-400">
                                            <RotateCw className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </NeonCard>
        
        <div className="grid gap-6 md:grid-cols-2">
            <NeonCard variant="lime">
                <div className="mb-4 flex items-center gap-2">
                    <Cpu className="h-5 w-5 text-[#a6ff00]" />
                    <h3 className="font-medium">Server Information</h3>
                </div>
                <dl className="space-y-2 text-sm">
                    <div className="flex justify-between border-b border-border pb-2">
                        <dt className="text-muted-foreground">OS</dt>
                        <dd className="font-mono">Ubuntu 22.04 LTS (Linux)</dd>
                    </div>
                    <div className="flex justify-between border-b border-border pb-2">
                        <dt className="text-muted-foreground">Kernel</dt>
                        <dd className="font-mono">5.15.0-91-generic</dd>
                    </div>
                    <div className="flex justify-between border-b border-border pb-2">
                        <dt className="text-muted-foreground">Python</dt>
                        <dd className="font-mono">3.10.12</dd>
                    </div>
                    <div className="flex justify-between pt-2">
                        <dt className="text-muted-foreground">Architecture</dt>
                        <dd className="font-mono">x86_64</dd>
                    </div>
                </dl>
            </NeonCard>
            
             <NeonCard variant="cyan">
                <div className="mb-4 flex items-center gap-2">
                    <Rocket className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">Hosting Config</h3>
                </div>
                <div className="rounded bg-black/30 p-4 font-mono text-xs text-muted-foreground">
                    <p className="mb-2 text-primary"># /config/hosting_config.js</p>
                    <p>provider: "InfinityFree"</p>
                    <p>host_ip: "185.27.134.100"</p>
                    <p>username: "if0_40504918"</p>
                    <p>home_dir: "/home/vol7_1/..."</p>
                    <p className="mt-2 text-yellow-500/50"># Password hidden for security</p>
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
