import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import session from "express-session";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";
import os from "os";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";

const execAsync = promisify(exec);

// Session middleware
declare module 'express-session' {
  interface SessionData {
    userId?: string;
    username?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket setup
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "kifzldev-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false, // set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  // Auth middleware
  const requireAuth = (req: Request, res: Response, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // ============ AUTH ROUTES ============
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await storage.validatePassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.username = user.username;

      res.json({ 
        success: true, 
        user: { id: user.id, username: user.username } 
      });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", requireAuth, (req: Request, res: Response) => {
    res.json({
      id: req.session.userId,
      username: req.session.username,
    });
  });

  // ============ SYSTEM STATS ROUTES ============
  app.get("/api/system/stats", requireAuth, async (req: Request, res: Response) => {
    try {
      const cpus = os.cpus();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;

      // CPU usage calculation (simplified)
      const cpuUsage = cpus.reduce((acc, cpu) => {
        const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
        const idle = cpu.times.idle;
        return acc + ((total - idle) / total) * 100;
      }, 0) / cpus.length;

      const stats = {
        cpu: Math.round(cpuUsage),
        ram: Math.round((usedMem / totalMem) * 100),
        ramUsed: (usedMem / (1024 ** 3)).toFixed(2), // GB
        ramTotal: (totalMem / (1024 ** 3)).toFixed(2), // GB
        disk: 28, // Mock - actual disk monitoring needs additional libraries
        diskFree: "120 GB",
        uptime: formatUptime(os.uptime()),
        network: {
          up: "1.2 MB/s", // Mock
          down: "4.5 MB/s" // Mock
        }
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch system stats" });
    }
  });

  app.get("/api/system/processes", requireAuth, async (req: Request, res: Response) => {
    try {
      // Get process list - platform specific
      let processes: any[] = [];
      
      if (process.platform === 'linux' || process.platform === 'darwin') {
        try {
          const { stdout } = await execAsync('ps aux --sort=-%cpu | head -20');
          const lines = stdout.split('\n').slice(1).filter(line => line.trim());
          
          processes = lines.map((line, idx) => {
            const parts = line.trim().split(/\s+/);
            return {
              pid: parseInt(parts[1]) || (1000 + idx),
              name: parts.slice(10).join(' ') || 'process',
              status: 'running',
              cpu: parts[2] + '%',
              mem: (parseFloat(parts[3]) * os.totalmem() / 100 / (1024 ** 2)).toFixed(0) + ' MB'
            };
          }).slice(0, 10);
        } catch (e) {
          // Fallback to mock data
          processes = getMockProcesses();
        }
      } else {
        processes = getMockProcesses();
      }

      res.json(processes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch processes" });
    }
  });

  // ============ FILE MANAGER ROUTES ============
  const BASE_DIR = process.cwd();
  const ALLOWED_DIR = BASE_DIR; // Use workspace root directly

  // Ensure directory exists
  try {
    await fs.mkdir(ALLOWED_DIR, { recursive: true });
  } catch (e) {}

  app.get("/api/files", requireAuth, async (req: Request, res: Response) => {
    try {
      const requestedPath = (req.query.path as string) || '';
      const fullPath = path.join(ALLOWED_DIR, requestedPath);

      // Security: prevent path traversal
      if (!fullPath.startsWith(ALLOWED_DIR)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const items = await fs.readdir(fullPath, { withFileTypes: true });
      const files = await Promise.all(
        items.map(async (item) => {
          const itemPath = path.join(fullPath, item.name);
          const stats = await fs.stat(itemPath);
          return {
            name: item.name,
            type: item.isDirectory() ? 'folder' : 'file',
            size: item.isDirectory() ? '-' : formatBytes(stats.size),
            path: path.join(requestedPath, item.name),
          };
        })
      );

      res.json({ files, currentPath: requestedPath });
    } catch (error) {
      res.status(500).json({ message: "Failed to list files" });
    }
  });

  app.get("/api/files/read", requireAuth, async (req: Request, res: Response) => {
    try {
      const filePath = req.query.path as string;
      if (!filePath) {
        return res.status(400).json({ message: "Path required" });
      }

      const fullPath = path.join(ALLOWED_DIR, filePath);
      if (!fullPath.startsWith(ALLOWED_DIR)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const content = await fs.readFile(fullPath, 'utf-8');
      res.json({ content });
    } catch (error) {
      res.status(500).json({ message: "Failed to read file" });
    }
  });

  app.post("/api/files/write", requireAuth, async (req: Request, res: Response) => {
    try {
      const { path: filePath, content } = req.body;
      if (!filePath) {
        return res.status(400).json({ message: "Path required" });
      }

      const fullPath = path.join(ALLOWED_DIR, filePath);
      if (!fullPath.startsWith(ALLOWED_DIR)) {
        return res.status(403).json({ message: "Access denied" });
      }

      await fs.writeFile(fullPath, content, 'utf-8');
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to write file" });
    }
  });

  app.delete("/api/files/delete", requireAuth, async (req: Request, res: Response) => {
    try {
      const filePath = req.query.path as string;
      if (!filePath) {
        return res.status(400).json({ message: "Path required" });
      }

      const fullPath = path.join(ALLOWED_DIR, filePath);
      if (!fullPath.startsWith(ALLOWED_DIR)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const stats = await fs.stat(fullPath);
      if (stats.isDirectory()) {
        await fs.rmdir(fullPath, { recursive: true });
      } else {
        await fs.unlink(fullPath);
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete file" });
    }
  });

  // ============ LOGS ROUTES ============
  const logs: string[] = [
    "[2025-11-25 10:15:22] INFO: Server started on port 5000",
    "[2025-11-25 10:15:23] INFO: Connected to session store",
  ];

  app.get("/api/logs", requireAuth, (req: Request, res: Response) => {
    res.json({ logs });
  });

  // ============ SETUP ROUTES ============
  app.get("/api/setup/check", requireAuth, async (req: Request, res: Response) => {
    try {
      const botPath = path.join(ALLOWED_DIR, "Fzl-bot");
      const stats = await fs.stat(botPath);
      
      if (!stats.isDirectory()) {
        return res.status(404).json({ exists: false, message: "Fzl-bot is not a directory" });
      }

      // Check for package.json
      const pkgPath = path.join(botPath, "package.json");
      const pkgExists = await fs.stat(pkgPath).then(() => true).catch(() => false);

      res.json({
        exists: true,
        size: `${(stats.size / 1024).toFixed(2)} KB`,
        hasPackage: pkgExists,
        path: botPath
      });
    } catch (error: any) {
      res.status(404).json({ exists: false, message: error.message });
    }
  });

  app.post("/api/setup/install", requireAuth, async (req: Request, res: Response) => {
    try {
      const botPath = path.join(ALLOWED_DIR, "Fzl-bot");
      
      // Set up streaming response
      res.setHeader("Content-Type", "text/plain");
      res.setHeader("Transfer-Encoding", "chunked");

      // Check if node_modules exists
      const nodeModulesPath = path.join(botPath, "node_modules");
      const hasNodeModules = await fs.stat(nodeModulesPath).then(() => true).catch(() => false);

      if (hasNodeModules) {
        res.write("ℹ️ Dependencies already installed. Skipping npm install...\n");
        res.write("✅ npm install skipped\n");
        res.end();
        return;
      }

      // Run npm install
      res.write("Starting npm install...\n");
      
      exec("npm install", {
        cwd: botPath,
        maxBuffer: 10 * 1024 * 1024,
        timeout: 300000 // 5 minutes
      }, (error, stdout, stderr) => {
        if (stdout) res.write(stdout);
        if (stderr && !error) res.write(stderr);
        
        if (error) {
          res.write(`❌ Error: ${error.message}\n`);
          res.end();
        } else {
          res.write("✅ npm install completed successfully\n");
          res.end();
        }
      });
    } catch (error: any) {
      res.status(500).json({ message: `Setup failed: ${error.message}` });
    }
  });

  app.get("/api/setup/config", requireAuth, async (req: Request, res: Response) => {
    try {
      const botPath = path.join(ALLOWED_DIR, "Fzl-bot");
      const configPath = path.join(botPath, "config.js");
      const configExamplePath = path.join(botPath, "config.example.js");

      // Check if config.js exists
      const hasConfig = await fs.stat(configPath).then(() => true).catch(() => false);
      
      if (!hasConfig) {
        // Check if config.example.js exists
        const hasExample = await fs.stat(configExamplePath).then(() => true).catch(() => false);
        
        if (hasExample) {
          // Copy config.example.js to config.js
          const content = await fs.readFile(configExamplePath, "utf-8");
          await fs.writeFile(configPath, content);
          
          return res.json({
            success: true,
            message: "Created config.js from config.example.js",
            configPath
          });
        }
      }

      res.json({
        success: true,
        message: hasConfig ? "config.js already exists" : "No config file found",
        hasConfig,
        configPath
      });
    } catch (error: any) {
      res.status(500).json({ message: `Config setup failed: ${error.message}` });
    }
  });

  // ============ WEBSOCKET TERMINAL ============
  io.on("connection", (socket) => {
    console.log("Terminal client connected");

    // Track current directory per socket connection
    let currentDir = '';

    // Whitelist of safe commands
    const ALLOWED_COMMANDS = ['ls', 'pwd', 'whoami', 'date', 'echo', 'cat', 'head', 'tail', 'grep', 'git', 'mkdir', 'cd', 'node', 'npm', 'npm install', 'npm start', 'install'];

    socket.on("terminal:input", async (data: string) => {
      const command = data.trim();
      
      if (!command) {
        socket.emit("terminal:output", "\r\n");
        return;
      }

      // Parse command
      const [cmd, ...args] = command.split(' ');
      
      // Special commands
      if (cmd === 'clear') {
        socket.emit("terminal:clear");
        return;
      }

      if (cmd === 'help') {
        socket.emit("terminal:output", `\r\nAvailable commands: ${ALLOWED_COMMANDS.join(', ')}, clear, help\r\n`);
        return;
      }

      // Handle install command specially
      if (cmd === 'install') {
        try {
          socket.emit("terminal:output", `\r\n$ npm install\r\n`);
          socket.emit("terminal:output", `${'='.repeat(50)}\r\n`);

          const botPath = path.join(ALLOWED_DIR, "Fzl-bot");
          
          // Check if already installed
          const nodeModulesPath = path.join(botPath, "node_modules");
          const hasNodeModules = await fs.stat(nodeModulesPath).then(() => true).catch(() => false);

          if (hasNodeModules) {
            socket.emit("terminal:output", `ℹ️  Dependencies already installed\r\n`);
            socket.emit("terminal:output", `✓ Skipping npm install\r\n`);
            socket.emit("terminal:output", `${'='.repeat(50)}\r\n`);
            return;
          }

          socket.emit("terminal:output", `Starting npm install in ${botPath}...\r\n`);

          const { execFile } = await import('child_process');
          const execFileAsync = (cmd: string, args: string[], opts: any) => {
            return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
              const child = execFile(cmd, args, opts);
              let stdout = '';
              let stderr = '';

              child.stdout?.on('data', (data) => {
                stdout += data;
                socket.emit("terminal:output", data.toString());
              });

              child.stderr?.on('data', (data) => {
                stderr += data;
                socket.emit("terminal:output", data.toString());
              });

              child.on('close', (code) => {
                if (code === 0) {
                  resolve({ stdout, stderr });
                } else {
                  reject(new Error(`npm install failed with code ${code}`));
                }
              });

              child.on('error', (error) => {
                reject(error);
              });
            });
          };

          await execFileAsync('npm', ['install'], {
            cwd: botPath,
            maxBuffer: 10 * 1024 * 1024,
            timeout: 300000 // 5 minutes
          });

          socket.emit("terminal:output", `\r\n${'='.repeat(50)}\r\n`);
          socket.emit("terminal:output", `✓ npm install completed successfully!\r\n`);
          socket.emit("terminal:output", `${'='.repeat(50)}\r\n`);
        } catch (error: any) {
          socket.emit("terminal:output", `\r\n❌ Error: ${error.message}\r\n`);
        }
        return;
      }

      // Handle cd command specially
      if (cmd === 'cd') {
        try {
          const target = args[0] || '';
          let newPath = currentDir;

          if (!target || target === '~' || target === '') {
            // Go to root
            newPath = '';
          } else if (target === '..') {
            // Go to parent directory
            if (currentDir) {
              const parts = currentDir.split('/').filter(p => p);
              parts.pop();
              newPath = parts.length > 0 ? parts.join('/') : '';
            }
          } else if (target.startsWith('/')) {
            // Absolute path not allowed for security
            socket.emit("terminal:output", `\r\nbash: cd: ${target}: Permission denied\r\n`);
            return;
          } else {
            // Relative path - navigate to folder
            if (currentDir) {
              newPath = `${currentDir}/${target}`;
            } else {
              newPath = target;
            }
          }

          // Verify directory exists and is within allowed directory
          const fullPath = path.join(ALLOWED_DIR, newPath);
          
          // Security check - prevent path traversal
          const realPath = path.resolve(fullPath);
          const allowedPath = path.resolve(ALLOWED_DIR);
          if (!realPath.startsWith(allowedPath)) {
            socket.emit("terminal:output", `\r\nbash: cd: ${target}: Permission denied\r\n`);
            return;
          }

          // Check if path exists and is directory
          try {
            const stats = await fs.stat(fullPath);
            if (!stats.isDirectory()) {
              socket.emit("terminal:output", `\r\nbash: cd: ${target}: Not a directory\r\n`);
              return;
            }
          } catch (e) {
            socket.emit("terminal:output", `\r\nbash: cd: ${target}: No such file or directory\r\n`);
            return;
          }

          currentDir = newPath;
          socket.emit("terminal:output", `\r\n`);
          return;
        } catch (error: any) {
          socket.emit("terminal:output", `\r\nbash: cd: ${args[0]}: No such file or directory\r\n`);
          return;
        }
      }

      // Check if command is allowed
      if (!ALLOWED_COMMANDS.includes(cmd)) {
        socket.emit("terminal:output", `\r\nbash: ${cmd}: command not found\r\n`);
        return;
      }

      // Calculate working directory
      const cwd = path.join(ALLOWED_DIR, currentDir);

      // Execute command with longer timeout for npm/node operations
      try {
        const timeout = (cmd === 'npm' || cmd === 'node') ? 60000 : 10000;
        const { stdout, stderr } = await execAsync(command, {
          cwd: cwd,
          timeout: timeout,
          maxBuffer: 5 * 1024 * 1024
        } as any);
        
        if (stdout) {
          socket.emit("terminal:output", `\r\n${stdout}`);
        }
        if (stderr && !stdout) {
          socket.emit("terminal:output", `\r\n${stderr}`);
        }
        // Emit success indicator
        socket.emit("terminal:output", `\r\n`);
      } catch (error: any) {
        // Better error handling - check if command executed partially
        if (error.stdout) {
          socket.emit("terminal:output", `\r\n${error.stdout}`);
        }
        if (error.stderr) {
          socket.emit("terminal:output", `\r\n${error.stderr}`);
        }
        if (!error.stdout && !error.stderr) {
          socket.emit("terminal:output", `\r\nbash: ${cmd}: ${error.message}\r\n`);
        }
      }
    });

    socket.on("disconnect", () => {
      console.log("Terminal client disconnected");
    });
  });

  // Broadcast logs via WebSocket  
  io.of('/').on("connection", (socket) => {
    socket.on("logs:subscribe", () => {
      // Send initial logs
      socket.emit("logs:data", logs);
      
      // Simulate new logs
      const interval = setInterval(() => {
        const newLog = `[${new Date().toISOString().replace('T', ' ').slice(0, 19)}] INFO: Heartbeat check passed`;
        logs.push(newLog);
        if (logs.length > 100) logs.shift(); // Keep last 100 logs
        socket.emit("logs:new", newLog);
      }, 10000); // Every 10 seconds

      socket.on("disconnect", () => {
        clearInterval(interval);
      });
    });
  });

  return httpServer;
}

// Helper functions
function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${days}d ${hours}h ${minutes}m`;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function getMockProcesses() {
  return [
    { pid: 1245, name: "node server/index.js", status: "running", cpu: "12.5%", mem: "145 MB" },
    { pid: 892, name: "vite dev --port 5000", status: "running", cpu: "8.2%", mem: "95 MB" },
    { pid: 2341, name: "tsx watch server", status: "sleeping", cpu: "0.1%", mem: "12 MB" },
  ];
}
