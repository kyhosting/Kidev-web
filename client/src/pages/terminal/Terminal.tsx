import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import { WebLinksAddon } from "xterm-addon-web-links";
import { NeonCard } from "@/components/ui/neon-card";

export default function TerminalPage() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);

  // State to track current directory for the mock shell
  const [currentDir, setCurrentDir] = useState<"~" | "Fzl-bot">("~");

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
    
    // Initial Prompt
    const writePrompt = (dir: string) => {
        term.write(`\r\n\x1b[1;32madmin@kifzldev-server\x1b[0m:\x1b[1;34m${dir}\x1b[0m$ `);
    };
    
    writePrompt("~");

    // Simple echo simulation
    let currentLine = "";
    let dirState = "~"; // Local variable for closure access inside onData

    term.onData(e => {
        if (e === '\r') { // Enter
            term.write('\r\n');
            const command = currentLine.trim();
            
            if (command === 'clear') {
                term.clear();
                writePrompt(dirState);
            } 
            else if (command === 'help') {
                term.writeln('Available commands: help, clear, ls, whoami, reboot, git clone, cd, python');
                writePrompt(dirState);
            } 
            else if (command === 'ls') {
                if (dirState === "~") {
                    term.writeln('\x1b[1;34mserver-panel\x1b[0m  app.py  requirements.txt  README.md  \x1b[1;34mFzl-bot\x1b[0m');
                } else if (dirState === "Fzl-bot") {
                    term.writeln('main.py  config.json  requirements.txt  cogs/  .git/');
                }
                writePrompt(dirState);
            } 
            else if (command === 'whoami') {
                term.writeln('admin');
                writePrompt(dirState);
            }
            else if (command.startsWith('git clone')) {
                if (command.includes('https://github.com/kyhosting/Fzl-bot')) {
                    term.writeln('Cloning into \'Fzl-bot\'...');
                    term.writeln('remote: Enumerating objects: 145, done.');
                    term.writeln('remote: Counting objects: 100% (145/145), done.');
                    term.writeln('remote: Compressing objects: 100% (98/98), done.');
                    term.writeln('remote: Total 145 (delta 42), reused 112 (delta 28), pack-reused 0');
                    term.writeln('Receiving objects: 100% (145/145), 1.24 MiB | 2.45 MiB/s, done.');
                    term.writeln('Resolving deltas: 100% (42/42), done.');
                } else {
                    term.writeln(`fatal: repository '${command.split(' ')[2] || ''}' not found`);
                }
                writePrompt(dirState);
            }
            else if (command.startsWith('cd')) {
                const target = command.split(' ')[1];
                if (target === 'Fzl-bot' && dirState === '~') {
                    dirState = "Fzl-bot";
                    setCurrentDir("Fzl-bot"); // Update React state just in case
                    writePrompt(dirState);
                } else if (target === '..' || target === '../') {
                    dirState = "~";
                    setCurrentDir("~");
                    writePrompt(dirState);
                } else {
                    term.writeln(`bash: cd: ${target}: No such file or directory`);
                    writePrompt(dirState);
                }
            }
            else if (command.startsWith('python') || command.startsWith('python3')) {
                const file = command.split(' ')[1];
                if ((dirState === 'Fzl-bot' && file === 'main.py') || (dirState === 'Fzl-bot' && !file)) {
                     term.writeln('[INFO] Starting Fzl-bot v2.1.0...');
                     term.writeln('[INFO] Loading configuration...');
                     setTimeout(() => term.writeln('[INFO] Database connected successfully.'), 500);
                     setTimeout(() => term.writeln('[INFO] Loading cogs: [Admin, Music, Economy, Moderation]'), 1000);
                     setTimeout(() => term.writeln('[SUCCESS] Bot is ONLINE as Fzl-Bot#1234'), 2000);
                     setTimeout(() => term.writeln('[INFO] Connected to shard ID 0'), 2200);
                     // Simulate running process, no prompt returned immediately
                } else {
                    term.writeln(`python3: can't open file '${file}': [Errno 2] No such file or directory`);
                    writePrompt(dirState);
                }
            }
            else if (command.length > 0) {
                term.writeln(`bash: ${command}: command not found`);
                writePrompt(dirState);
            } else {
                writePrompt(dirState);
            }
            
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
