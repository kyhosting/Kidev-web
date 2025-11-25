import { useEffect, useRef } from "react";
import { Layout } from "@/components/layout/Layout";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import { WebLinksAddon } from "xterm-addon-web-links";
import { NeonCard } from "@/components/ui/neon-card";

export default function TerminalPage() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const term = new XTerm({
      theme: {
        background: "#0b0f15",
        foreground: "#ffffff",
        cursor: "#00e5ff",
        selectionBackground: "rgba(0, 229, 255, 0.3)",
        black: "#000000",
        red: "#ff2d95",
        green: "#a6ff00",
        yellow: "#ffff00",
        blue: "#00e5ff",
        magenta: "#ff00ff",
        cyan: "#00ffff",
        white: "#ffffff",
        brightBlack: "#808080",
        brightRed: "#ff0000",
        brightGreen: "#00ff00",
        brightYellow: "#ffff00",
        brightBlue: "#0000ff",
        brightMagenta: "#ff00ff",
        brightCyan: "#00ffff",
        brightWhite: "#ffffff",
      },
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 14,
      cursorBlink: true,
      allowProposedApi: true
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    term.loadAddon(fitAddon);
    term.loadAddon(webLinksAddon);

    term.open(terminalRef.current);
    fitAddon.fit();
    
    xtermRef.current = term;

    // Welcome Message
    term.writeln('\x1b[1;36mWelcome to KIFZLDEV SERVER PANEL v4\x1b[0m');
    term.writeln('Type "help" for available commands.');
    term.write('\r\n\x1b[1;32madmin@kifzldev-server\x1b[0m:\x1b[1;34m~\x1b[0m$ ');

    // Simple echo simulation
    let currentLine = "";
    term.onData(e => {
        if (e === '\r') { // Enter
            term.write('\r\n');
            if (currentLine.trim() === 'clear') {
                term.clear();
            } else if (currentLine.trim() === 'help') {
                term.writeln('Available commands: help, clear, ls, whoami, reboot');
            } else if (currentLine.trim() === 'ls') {
                term.writeln('server-panel  app.py  requirements.txt  README.md');
            } else if (currentLine.trim() === 'whoami') {
                term.writeln('admin');
            } else if (currentLine.trim().length > 0) {
                term.writeln(`bash: ${currentLine}: command not found`);
            }
            
            term.write('\x1b[1;32madmin@kifzldev-server\x1b[0m:\x1b[1;34m~\x1b[0m$ ');
            currentLine = "";
        } else if (e === '\u007F') { // Backspace
            if (currentLine.length > 0) {
                currentLine = currentLine.slice(0, -1);
                term.write('\b \b');
            }
        } else {
            currentLine += e;
            term.write(e);
        }
    });

    const handleResize = () => fitAddon.fit();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      term.dispose();
      xtermRef.current = null;
    };
  }, []);

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-glow">Terminal Access</h2>
        <p className="text-muted-foreground">Direct Shell Access (WebSocket PTY)</p>
      </div>

      <NeonCard variant="default" className="h-[70vh] overflow-hidden p-0 border-primary/30" glow>
        <div className="flex h-8 items-center justify-between bg-muted/50 px-4 border-b border-border">
            <div className="flex space-x-2">
                <div className="h-3 w-3 rounded-full bg-red-500/80" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <div className="h-3 w-3 rounded-full bg-green-500/80" />
            </div>
            <div className="text-xs text-muted-foreground">bash — 80x24</div>
        </div>
        <div className="h-[calc(100%-2rem)] w-full bg-[#0b0f15] p-2">
            <div ref={terminalRef} className="h-full w-full" />
        </div>
      </NeonCard>
      
      <div className="mt-4 text-center">
        <small className="text-muted-foreground">Developed by KIFZLDEV</small>
      </div>
    </Layout>
  );
}
