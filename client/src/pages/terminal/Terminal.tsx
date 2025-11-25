import { useEffect, useRef } from "react";
import { Layout } from "@/components/layout/Layout";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import { WebLinksAddon } from "xterm-addon-web-links";
import { NeonCard } from "@/components/ui/neon-card";
import { io, Socket } from "socket.io-client";

export default function TerminalPage() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const socketRef = useRef<Socket | null>(null);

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

    // Connect to WebSocket
    const socket = io({ transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      term.writeln('\x1b[1;36mWelcome to KIFZLDEV SERVER PANEL v4\x1b[0m');
      term.writeln('Connected to real terminal via WebSocket.');
      term.writeln('Type commands to execute (whitelisted for security).');
      writePrompt();
    });

    let currentDir = "";
    let isInstalling = false;

    socket.on("terminal:dir", (dir: string) => {
      currentDir = dir;
    });

    socket.on("terminal:output", (data: string) => {
      term.write(data);
      // Only write prompt if not installing
      if (!isInstalling) {
        writePrompt();
      }
    });

    socket.on("terminal:installing", (installing: boolean) => {
      isInstalling = installing;
      if (!installing) {
        // Write prompt when installation completes
        writePrompt();
      }
    });

    socket.on("terminal:clear", () => {
      term.clear();
      writePrompt();
    });

    socket.on("disconnect", () => {
      term.writeln('\r\n\x1b[1;31mDisconnected from server\x1b[0m');
    });

    const writePrompt = () => {
      const displayDir = currentDir || "~";
      term.write(`\r\n\x1b[1;32madmin@kifzldev\x1b[0m:\x1b[1;34m${displayDir}\x1b[0m$ `);
    };

    let currentLine = "";

    term.onData(e => {
      if (e === '\r') { // Enter
        socket.emit("terminal:input", currentLine);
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
      socket.disconnect();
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
            <div className="text-xs text-muted-foreground">bash — WebSocket</div>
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
