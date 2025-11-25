import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, AlertCircle, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";

interface InstallStep {
  name: string;
  status: "pending" | "running" | "completed" | "error";
  message?: string;
}

export default function Setup() {
  const [steps, setSteps] = useState<InstallStep[]>([
    { name: "Check Fzl-bot folder", status: "pending" },
    { name: "Install dependencies", status: "pending" },
    { name: "Download config", status: "pending" },
  ]);
  const [isInstalling, setIsInstalling] = useState(false);
  const [output, setOutput] = useState<string[]>([]);
  const { toast } = useToast();

  const updateStep = (index: number, status: InstallStep["status"], message?: string) => {
    setSteps(prev => {
      const newSteps = [...prev];
      newSteps[index] = { ...newSteps[index], status, message };
      return newSteps;
    });
  };

  const addOutput = (line: string) => {
    setOutput(prev => [...prev, line]);
  };

  const handleInstall = async () => {
    setIsInstalling(true);
    setOutput([]);

    try {
      // Step 1: Check folder
      updateStep(0, "running");
      addOutput("🔍 Checking Fzl-bot folder...");
      
      const checkRes = await fetch("/api/setup/check", {
        credentials: "include",
      });
      
      if (!checkRes.ok) throw new Error("Failed to check folder");
      const checkData = await checkRes.json();
      
      if (checkData.exists) {
        updateStep(0, "completed", "Folder found");
        addOutput(`✅ Found Fzl-bot folder (${checkData.size})`);
      } else {
        throw new Error("Fzl-bot folder not found");
      }

      // Step 2: Install npm dependencies
      updateStep(1, "running");
      addOutput("");
      addOutput("📦 Installing npm dependencies...");
      
      const installRes = await fetch("/api/setup/install", {
        method: "POST",
        credentials: "include",
      });

      if (!installRes.ok) throw new Error("Installation failed");
      
      const reader = installRes.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response body");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        chunk.split("\n").forEach(line => {
          if (line.trim()) addOutput(line);
        });
      }

      updateStep(1, "completed", "Dependencies installed");
      addOutput("✅ npm install completed");

      // Step 3: Download config
      updateStep(2, "running");
      addOutput("");
      addOutput("⚙️  Preparing configuration...");
      
      const configRes = await fetch("/api/setup/config", {
        credentials: "include",
      });

      if (configRes.ok) {
        updateStep(2, "completed", "Config ready");
        addOutput("✅ Configuration prepared");
      } else {
        updateStep(2, "error", "Config failed");
        addOutput("⚠️  Config setup skipped");
      }

      setIsInstalling(false);
      toast({
        title: "Installation complete!",
        description: "Fzl-bot is ready to use",
      });

    } catch (error: any) {
      setIsInstalling(false);
      addOutput(`❌ Error: ${error.message}`);
      toast({
        title: "Installation failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case "running":
        return <Loader2 className="h-5 w-5 text-primary animate-spin" />;
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-400" />;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />;
    }
  };

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-glow">Setup & Installation</h2>
        <p className="text-muted-foreground">Configure and install Fzl-bot dependencies</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Installation Steps */}
        <div className="lg:col-span-2 space-y-4">
          <NeonCard glow>
            <h3 className="text-xl font-bold mb-6">Installation Steps</h3>
            
            <div className="space-y-4 mb-6">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 rounded-lg border border-primary/20 bg-primary/5"
                >
                  <div className="mt-1">{getIcon(step.status)}</div>
                  <div className="flex-1">
                    <p className="font-semibold">{step.name}</p>
                    {step.message && (
                      <p className="text-sm text-muted-foreground">{step.message}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Button
              onClick={handleInstall}
              disabled={isInstalling}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              data-testid="button-install"
            >
              {isInstalling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Installing...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Start Installation
                </>
              )}
            </Button>
          </NeonCard>
        </div>

        {/* Output Log */}
        <NeonCard variant="purple" className="lg:col-span-1 h-fit">
          <h3 className="text-lg font-bold mb-4">Installation Log</h3>
          <div className="bg-background/50 rounded border border-secondary/20 p-3 h-96 overflow-y-auto font-mono text-xs space-y-1">
            {output.length === 0 ? (
              <p className="text-muted-foreground">Waiting to start installation...</p>
            ) : (
              output.map((line, idx) => (
                <div key={idx} className="text-secondary/80">
                  {line}
                </div>
              ))
            )}
          </div>
        </NeonCard>
      </div>

      {/* Info Section */}
      <div className="mt-8">
        <NeonCard>
          <h3 className="text-lg font-bold mb-4">What happens during installation?</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary font-semibold">
                <span className="text-xl">1️⃣</span>
                Check Folder
              </div>
              <p className="text-sm text-muted-foreground">
                Verifies Fzl-bot repository structure is valid and accessible
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-secondary font-semibold">
                <span className="text-xl">2️⃣</span>
                Install Dependencies
              </div>
              <p className="text-sm text-muted-foreground">
                Runs npm install to download and install all required packages
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary font-semibold">
                <span className="text-xl">3️⃣</span>
                Setup Configuration
              </div>
              <p className="text-sm text-muted-foreground">
                Prepares config files and environment setup for running the bot
              </p>
            </div>
          </div>
        </NeonCard>
      </div>
    </Layout>
  );
}
