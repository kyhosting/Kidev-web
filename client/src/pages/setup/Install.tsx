import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { Button } from "@/components/ui/button";
import { Loader2, Play, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef, useEffect } from "react";

export default function Install() {
  const [isInstalling, setIsInstalling] = useState(false);
  const [output, setOutput] = useState<string[]>([
    "KIFZLDEV INSTALLATION MANAGER v1.0.0",
    "=".repeat(50),
    ""
  ]);
  const outputRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Auto scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  const addOutput = (line: string) => {
    setOutput(prev => [...prev, line]);
  };

  const handleInstall = async () => {
    setIsInstalling(true);
    setOutput([
      "KIFZLDEV INSTALLATION MANAGER v1.0.0",
      "=".repeat(50),
      ""
    ]);

    try {
      // Step 1: Check folder
      addOutput("$ checking fzl-bot folder...");
      const checkRes = await fetch("/api/setup/check", {
        credentials: "include",
      });

      if (!checkRes.ok) {
        addOutput("❌ Error: Failed to check folder");
        setIsInstalling(false);
        toast({
          title: "Installation failed",
          description: "Failed to check Fzl-bot folder",
          variant: "destructive",
        });
        return;
      }

      const checkData = await checkRes.json();
      if (!checkData.exists) {
        addOutput("❌ Error: Fzl-bot folder not found");
        setIsInstalling(false);
        return;
      }

      addOutput(`✓ Found Fzl-bot folder (${checkData.size})`);
      addOutput(`✓ package.json found: ${checkData.hasPackage}`);
      addOutput("");

      // Step 2: npm install
      addOutput("$ npm install");
      addOutput("-".repeat(50));

      const installRes = await fetch("/api/setup/install", {
        method: "POST",
        credentials: "include",
      });

      if (!installRes.ok) {
        addOutput("❌ npm install failed");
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
        
        // Keep the last incomplete line in buffer
        buffer = lines[lines.length - 1];
        
        // Add complete lines to output
        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i].trim();
          if (line) {
            addOutput(line);
          }
        }
      }

      // Add remaining buffer
      if (buffer.trim()) {
        addOutput(buffer.trim());
      }

      addOutput("");
      addOutput("-".repeat(50));
      addOutput("$ npm install completed successfully!");
      addOutput("");

      // Step 3: Config setup
      addOutput("$ setting up configuration...");
      
      const configRes = await fetch("/api/setup/config", {
        credentials: "include",
      });

      if (configRes.ok) {
        const configData = await configRes.json();
        addOutput(`✓ Configuration: ${configData.message}`);
      } else {
        addOutput("⚠ Configuration setup skipped");
      }

      addOutput("");
      addOutput("=".repeat(50));
      addOutput("✓ INSTALLATION COMPLETE!");
      addOutput("=".repeat(50));
      addOutput("");
      addOutput("Next steps:");
      addOutput("1. Go to Terminal page");
      addOutput("2. Run: cd Fzl-bot");
      addOutput("3. Run: npm start");
      addOutput("");

      setIsInstalling(false);
      toast({
        title: "Installation complete!",
        description: "Fzl-bot is ready to use",
      });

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
    setOutput([
      "KIFZLDEV INSTALLATION MANAGER v1.0.0",
      "=".repeat(50),
      ""
    ]);
  };

  return (
    <Layout>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-glow">Installation Manager</h2>
        <p className="text-muted-foreground">Install Fzl-bot dependencies</p>
      </div>

      <NeonCard glow className="h-[600px] flex flex-col">
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-primary/20 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <div className="h-3 w-3 rounded-full bg-yellow-500" />
            <div className="h-3 w-3 rounded-full bg-green-500" />
            <span className="ml-4 text-sm text-muted-foreground font-mono">INSTALLATION_TERMINAL</span>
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

        {/* Terminal Output */}
        <div
          ref={outputRef}
          className="flex-1 overflow-y-auto font-mono text-sm bg-background/50 rounded border border-primary/10 p-4 mb-4 space-y-0"
        >
          {output.map((line, idx) => (
            <div
              key={idx}
              className={`whitespace-pre-wrap break-words ${
                line.includes("✓")
                  ? "text-green-400"
                  : line.includes("❌")
                  ? "text-red-400"
                  : line.includes("⚠")
                  ? "text-yellow-400"
                  : line.includes("$")
                  ? "text-primary font-semibold"
                  : line.includes("=") || line.includes("-")
                  ? "text-secondary/60"
                  : "text-foreground/80"
              }`}
            >
              {line}
            </div>
          ))}
        </div>

        {/* Terminal Footer */}
        <div className="flex gap-3 border-t border-primary/20 pt-4">
          <Button
            onClick={handleInstall}
            disabled={isInstalling}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,229,255,0.3)]"
            data-testid="button-install-start"
          >
            {isInstalling ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Installing...
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Start Installation
              </>
            )}
          </Button>
          <Button
            onClick={handleClear}
            disabled={isInstalling}
            variant="outline"
            className="border-primary/20 hover:bg-primary/10 hover:text-primary"
            data-testid="button-clear"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Clear
          </Button>
        </div>
      </NeonCard>
    </Layout>
  );
}
