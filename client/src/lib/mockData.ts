import { Zap, Terminal, Folder, Rocket, Activity, FileText, Download, LogOut } from "lucide-react";

export const MENU_ITEMS = [
  { icon: Zap, label: "Dashboard", path: "/dashboard" },
  { icon: Terminal, label: "Terminal", path: "/terminal" },
  { icon: Folder, label: "File Manager", path: "/files" },
  { icon: Download, label: "Setup", path: "/setup" },
  { icon: Rocket, label: "Deployment", path: "/deployment" },
  { icon: Activity, label: "System", path: "/system" },
  { icon: FileText, label: "Logs", path: "/logs" },
];

export const MOCK_SYSTEM_STATS = {
  cpu: 45,
  ram: 62,
  disk: 28,
  uptime: "14d 2h 15m",
  network: { up: "1.2 MB/s", down: "4.5 MB/s" }
};

export const MOCK_FILES = [
  { id: "root", name: "server-panel", type: "folder", children: [
    { id: "app", name: "app.py", type: "file", language: "python", size: "4.2 KB" },
    { id: "req", name: "requirements.txt", type: "file", language: "text", size: "1.1 KB" },
    { id: "env", name: ".env", type: "file", language: "text", size: "0.5 KB" },
    { id: "readme", name: "README.md", type: "file", language: "markdown", size: "2.3 KB" },
    { id: "conf", name: "config", type: "folder", children: [
        { id: "hconf", name: "hosting_config.js", type: "file", language: "javascript", size: "0.8 KB" }
    ]},
    { id: "templ", name: "templates", type: "folder", children: [
        { id: "base", name: "base.html", type: "file", language: "html", size: "3.5 KB" },
        { id: "dash", name: "dashboard.html", type: "file", language: "html", size: "2.1 KB" }
    ]},
    { id: "stat", name: "static", type: "folder", children: [] }
  ]}
];

export const MOCK_PROCESSES = [
  { pid: 1245, name: "python3 app.py", status: "running", cpu: "12.5%", mem: "145 MB" },
  { pid: 892, name: "redis-server", status: "running", cpu: "1.2%", mem: "45 MB" },
  { pid: 2341, name: "nginx: worker", status: "sleeping", cpu: "0.1%", mem: "12 MB" },
  { pid: 4452, name: "rq-worker", status: "running", cpu: "5.4%", mem: "88 MB" }
];

export const MOCK_LOGS = [
  "[2025-11-25 10:15:22] INFO: Server started on port 5000",
  "[2025-11-25 10:15:23] INFO: Connected to Redis",
  "[2025-11-25 10:16:05] WARN: High CPU usage detected (85%)",
  "[2025-11-25 10:18:11] INFO: User 'admin' logged in from 192.168.1.5",
  "[2025-11-25 10:22:45] INFO: Deployment triggered by user 'admin'",
  "[2025-11-25 10:22:46] INFO: Building frontend assets...",
  "[2025-11-25 10:23:15] INFO: Build complete. Uploading to InfinityFree...",
  "[2025-11-25 10:23:42] SUCCESS: Deployment successful"
];
