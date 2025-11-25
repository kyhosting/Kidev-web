import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { Button } from "@/components/ui/button";
import { Loader2, RotateCcw, Download, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef, useEffect } from "react";

interface Bot {
  name: string;
  path: string;
  fullPath: string;
  description: string;
  hasPackage: boolean;
  installed: boolean;
  version: string;
}

export default function Install() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [selectedBot, setSelectedBot] = useState<string | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [output, setOutput] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const outputRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Auto scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  // Load bots on mount
  useEffect(() => {
    loadBots();
  }, []);

  const loadBots = async () => {
    try {
      const res = await fetch("/api/setup/list", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setBots(data.bots);
        if (data.bots.length > 0) {
          setSelectedBot(data.bots[0].path);
        }
      }
    } catch (error) {
      console.error("Failed to load bots:", error);
    } finally {
      setLoading(false);
    }
  };

  const addOutput = (line: string) => {
    setOutput(prev => [...prev, line]);
  };

  const handleInstall = async () => {
    if (!selectedBot) return;

    setIsInstalling(true);
    setOutput([
      "KIFZLDEV SETUP v1.0.0",
      "=".repeat(60),
      ""
    ]);

    try {
      addOutput(`$ npm install`);
      addOutput("-".repeat(60));

      const installRes = await fetch("/api/setup/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botPath: selectedBot }),
        credentials: "include",
      });

      if (!installRes.ok) {
        addOutput("❌ Failed to start installation");
        setIsInstalling(false);
        return;
      }

      const reader = installRes.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        addOutput("❌ No response from server");
        setIsInstalling(false);
        return;
      }

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        buffer += chunk;

        // Split by newline and process
        const lines = buffer.split("\n");
        buffer = lines[lines.length - 1];

        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i].trim();
          if (line) {
            addOutput(line);
          }
        }
      }

      if (buffer.trim()) {
        addOutput(buffer.trim());
      }

      addOutput("");
      addOutput("-".repeat(60));
      addOutput("✅ Installation completed!");
      
      setIsInstalling(false);
      
      // Reload bots to update status
      setTimeout(() => {
        loadBots();
        toast({
          title: "Installation complete!",
          description: "Bot dependencies installed successfully",
        });
      }, 500);

    } catch (error: any) {
      addOutput(`❌ Error: ${error.message}`);
      setIsInstalling(false);
      toast({
        title: "Installation failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleClear = () => {
    setOutput([]);
  };

  const selectedBotData = bots.find(b => b.path === selectedBot);

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-glow">Setup & Installation</h2>
        <p className="text-muted-foreground">Manage bot dependencies and installation</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Bot List */}
        <div className="lg:col-span-1">
          <NeonCard glow>
            <h3 className="text-lg font-bold mb-4">Available Bots</h3>
            
            {loading ? (
              <div className="text-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                <p className="text-sm text-muted-foreground mt-2">Scanning folders...</p>
              </div>
            ) : bots.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-6 w-6 mx-auto text-yellow-400" />
                <p className="text-sm text-muted-foreground mt-2">No bots found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {bots.map((bot) => (
                  <button
                    key={bot.path}
                    onClick={() => setSelectedBot(bot.path)}
                    disabled={isInstalling}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      selectedBot === bot.path
                        ? "border-primary bg-primary/10"
                        : "border-primary/20 bg-background hover:border-primary/40"
                    } disabled:opacity-50`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm truncate">{bot.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{bot.path}</p>
                        {bot.description && (
                          <p className="text-xs text-muted-foreground mt-1">{bot.description}</p>
                        )}
                      </div>
                      <div className="ml-2 flex-shrink-0">
                        {bot.installed ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <Download className="h-4 w-4 text-yellow-400" />
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </NeonCard>
        </div>

        {/* Installation Terminal */}
        <div className="lg:col-span-2">
          <NeonCard glow className="h-fit flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-primary/20 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <div className="h-3 w-3 rounded-full bg-yellow-500" />
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <span className="ml-4 text-sm text-muted-foreground font-mono">
                  {selectedBotData?.name || "SETUP"} - INSTALLATION
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {isInstalling ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" /> Running...
                  </span>
                ) : (
                  "Ready"
                )}
              </span>
            </div>

            {/* Output */}
            <div
              ref={outputRef}
              className="bg-background/50 rounded border border-primary/10 p-4 mb-4 h-80 overflow-y-auto font-mono text-sm space-y-0"
            >
              {output.length === 0 ? (
                <p className="text-muted-foreground">Select a bot and click "Install" to begin</p>
              ) : (
                output.map((line, idx) => (
                  <div
                    key={idx}
                    className={`whitespace-pre-wrap break-words ${
                      line.includes("✅")
                        ? "text-green-400"
                        : line.includes("❌")
                        ? "text-red-400"
                        : line.includes("ℹ️")
                        ? "text-blue-400"
                        : line.includes("$")
                        ? "text-primary font-semibold"
                        : line.includes("=") || line.includes("-")
                        ? "text-secondary/60"
                        : "text-foreground/80"
                    }`}
                  >
                    {line}
                  </div>
                ))
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 border-t border-primary/20 pt-4">
              <Button
                onClick={handleInstall}
                disabled={isInstalling || !selectedBot}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                data-testid="button-install"
              >
                {isInstalling ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Installing...
                  </>
                ) : selectedBotData?.installed ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Reinstall
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Install
                  </>
                )}
              </Button>
              <Button
                onClick={handleClear}
                disabled={isInstalling || output.length === 0}
                variant="outline"
                className="border-primary/20 hover:bg-primary/10 hover:text-primary"
                data-testid="button-clear"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>
          </NeonCard>

          {/* Bot Info */}
          {selectedBotData && (
            <NeonCard variant="purple" className="mt-6">
              <h4 className="text-lg font-bold mb-4">{selectedBotData.name}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Path:</span>
                  <span className="font-mono">{selectedBotData.path}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version:</span>
                  <span>{selectedBotData.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className={selectedBotData.installed ? "text-green-400" : "text-yellow-400"}>
                    {selectedBotData.installed ? "✓ Installed" : "⏳ Not installed"}
                  </span>
                </div>
              </div>
            </NeonCard>
          )}
        </div>
      </div>
    </Layout>
  );
}
