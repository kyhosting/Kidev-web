import { useEffect, useState, useRef } from "react";
import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Download, Trash2 } from "lucide-react";
import { io, Socket } from "socket.io-client";

export default function Logs() {
  const [logs, setLogs] = useState<string[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = io({ transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("logs:subscribe");
    });

    socket.on("logs:data", (data: string[]) => {
      setLogs(data);
    });

    socket.on("logs:new", (newLog: string) => {
      setLogs(prev => [...prev, newLog]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Auto scroll to bottom when new log arrives
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-glow">System Logs</h2>
        <p className="text-muted-foreground">Real-time Events & Audit Trail</p>
      </div>

      <NeonCard variant="default" className="flex h-[600px] flex-col p-0" glow>
         <div className="flex items-center justify-between border-b border-border bg-muted/20 p-4">
            <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-500"></span>
                <span className="text-xs font-medium text-muted-foreground">Live Stream</span>
            </div>
            <div className="flex gap-2">
                 <Button size="sm" variant="outline" className="h-8 border-border hover:bg-muted" data-testid="button-export">
                    <Download className="mr-2 h-3 w-3" /> Export
                </Button>
                <Button size="sm" variant="outline" className="h-8 border-border hover:text-destructive hover:bg-destructive/10" data-testid="button-clear">
                    <Trash2 className="mr-2 h-3 w-3" /> Clear
                </Button>
            </div>
         </div>
         
         <ScrollArea className="flex-1 bg-[#0b0f15] p-4 font-mono text-sm">
            <div className="space-y-1" ref={scrollRef}>
                {logs.map((log, i) => {
                    let colorClass = "text-muted-foreground";
                    if (log.includes("INFO")) colorClass = "text-blue-400";
                    if (log.includes("WARN")) colorClass = "text-yellow-400";
                    if (log.includes("ERROR")) colorClass = "text-red-400";
                    if (log.includes("SUCCESS")) colorClass = "text-green-400";
                    
                    return (
                        <div key={i} className="border-b border-white/5 py-1 last:border-0" data-testid={`log-${i}`}>
                            <span className={colorClass}>{log}</span>
                        </div>
                    );
                })}
                {logs.length === 0 && (
                  <div className="text-muted-foreground/50 pt-2">Connecting to log stream...</div>
                )}
                <div className="animate-pulse text-muted-foreground/50 pt-2">_ Waiting for new events...</div>
            </div>
         </ScrollArea>
      </NeonCard>
      
      <div className="mt-8 flex justify-center border-t border-border pt-4">
         <small className="text-muted-foreground opacity-50">Developed by KIFZLDEV</small>
      </div>
    </Layout>
  );
}
