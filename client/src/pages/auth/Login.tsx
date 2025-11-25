import { useState } from "react";
import { NeonCard } from "@/components/ui/neon-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Terminal, Lock, User } from "lucide-react";

export default function Login() {
  const [_, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate login delay
    setTimeout(() => {
      setIsLoading(false);
      setLocation("/dashboard");
    }, 1000);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      
      <NeonCard className="w-full max-w-md border-primary/20 p-8" glow>
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/50">
            <Terminal className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            KIFZLDEV<span className="text-primary">PANEL</span> v4
          </h1>
          <p className="text-sm text-muted-foreground">Enter your credentials to access the mainframe</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Username" 
                className="bg-background/50 pl-9 border-primary/20 focus-visible:ring-primary/50" 
                defaultValue="admin"
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                type="password" 
                placeholder="Password" 
                className="bg-background/50 pl-9 border-primary/20 focus-visible:ring-primary/50" 
                defaultValue="server123"
              />
            </div>
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
            disabled={isLoading}
          >
            {isLoading ? "AUTHENTICATING..." : "ACCESS TERMINAL"}
          </Button>
        </form>

        <div className="mt-8 border-t border-border pt-6 text-center">
          <small className="text-xs text-muted-foreground opacity-50">
            SERVER PANEL — Developed by KIFZLDEV
          </small>
        </div>
      </NeonCard>
    </div>
  );
}
