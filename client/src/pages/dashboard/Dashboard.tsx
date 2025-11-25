import { Layout } from "@/components/layout/Layout";
import { NeonCard } from "@/components/ui/neon-card";
import { MOCK_SYSTEM_STATS } from "@/lib/mockData";
import { Cpu, HardDrive, Zap, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { name: '00:00', cpu: 40, ram: 24 },
  { name: '04:00', cpu: 30, ram: 13 },
  { name: '08:00', cpu: 20, ram: 58 },
  { name: '12:00', cpu: 27, ram: 39 },
  { name: '16:00', cpu: 18, ram: 48 },
  { name: '20:00', cpu: 23, ram: 38 },
  { name: '24:00', cpu: 34, ram: 43 },
];

export default function Dashboard() {
  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-glow">Dashboard</h2>
          <p className="text-muted-foreground">System Overview & Real-time Monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-primary"></span>
          </span>
          <span className="text-sm font-medium text-primary">SYSTEM ONLINE</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <NeonCard variant="cyan" className="p-6" glow>
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">CPU Usage</h3>
            <Cpu className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold text-foreground">{MOCK_SYSTEM_STATS.cpu}%</div>
          <p className="text-xs text-muted-foreground">+2.5% from last hour</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-primary/20">
            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${MOCK_SYSTEM_STATS.cpu}%` }} />
          </div>
        </NeonCard>

        <NeonCard variant="purple" className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Memory Usage</h3>
            <Zap className="h-4 w-4 text-secondary" />
          </div>
          <div className="text-2xl font-bold text-foreground">{MOCK_SYSTEM_STATS.ram}%</div>
          <p className="text-xs text-muted-foreground">4.2 GB / 8.0 GB</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-secondary/20">
            <div className="h-full bg-secondary transition-all duration-500" style={{ width: `${MOCK_SYSTEM_STATS.ram}%` }} />
          </div>
        </NeonCard>

        <NeonCard variant="lime" className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Disk Usage</h3>
            <HardDrive className="h-4 w-4 text-[#a6ff00]" />
          </div>
          <div className="text-2xl font-bold text-foreground">{MOCK_SYSTEM_STATS.disk}%</div>
          <p className="text-xs text-muted-foreground">120 GB Free</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#a6ff00]/20">
            <div className="h-full bg-[#a6ff00] transition-all duration-500" style={{ width: `${MOCK_SYSTEM_STATS.disk}%` }} />
          </div>
        </NeonCard>

        <NeonCard className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Uptime</h3>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">{MOCK_SYSTEM_STATS.uptime}</div>
          <p className="text-xs text-muted-foreground">Since last reboot</p>
        </NeonCard>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <NeonCard className="col-span-4" variant="default">
          <div className="mb-4">
            <h3 className="text-lg font-medium text-foreground">Resource History</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="cpu" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
                <Area type="monotone" dataKey="ram" stroke="hsl(var(--secondary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </NeonCard>
        
        <NeonCard className="col-span-3" variant="default">
           <div className="mb-4">
            <h3 className="text-lg font-medium text-foreground">Network Traffic</h3>
          </div>
          <div className="flex h-[300px] flex-col justify-center space-y-8 p-4">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">Upload</p>
                    <p className="text-2xl font-bold text-primary">{MOCK_SYSTEM_STATS.network.up}</p>
                </div>
                 <div className="h-12 w-24 rounded bg-primary/10">
                    {/* Placeholder for mini chart */}
                    <div className="h-full w-full animate-pulse bg-primary/20" />
                 </div>
            </div>
             <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">Download</p>
                    <p className="text-2xl font-bold text-secondary">{MOCK_SYSTEM_STATS.network.down}</p>
                </div>
                <div className="h-12 w-24 rounded bg-secondary/10">
                    {/* Placeholder for mini chart */}
                     <div className="h-full w-full animate-pulse bg-secondary/20" />
                 </div>
            </div>
          </div>
        </NeonCard>
      </div>
      <div className="mt-8 flex justify-center border-t border-border pt-4">
         <small className="text-muted-foreground opacity-50">Developed by KIFZLDEV</small>
      </div>
    </Layout>
  );
}
