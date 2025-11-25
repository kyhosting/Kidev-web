import { useState, FormEvent } from "react";
import { NeonCard } from "@/components/ui/neon-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Terminal, Lock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [_, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("server123");
  const { toast } = useToast();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include", // Important: send cookies
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Authentication successful",
          description: "Welcome to KIFZLDEV SERVER PANEL",
        });
        // Hard redirect to ensure session is recognized
        window.location.href = "/dashboard";
      } else {
        toast({
          title: "Authentication failed",
          description: data.message || "Invalid credentials",
          variant: "destructive",
        });
        setIsLoading(false);
      }
    } catch (error) {
      toast({
        title: "Connection error",
        description: "Failed to connect to server",
        variant: "destructive",
      });
      setIsLoading(false);
    }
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
                data-testid="input-username"
                placeholder="Username" 
                className="bg-background/50 pl-9 border-primary/20 focus-visible:ring-primary/50" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                data-testid="input-password"
                type="password" 
                placeholder="Password" 
                className="bg-background/50 pl-9 border-primary/20 focus-visible:ring-primary/50" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          <Button 
            data-testid="button-login"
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
