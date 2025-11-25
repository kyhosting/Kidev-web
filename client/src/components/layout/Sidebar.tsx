import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { MENU_ITEMS } from "@/lib/mockData";
import { LogOut } from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-background/95 backdrop-blur-xl transition-transform">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-center border-b border-border px-6">
          <h1 className="text-xl font-bold tracking-wider text-primary text-glow">
            KIFZLDEV<span className="text-foreground">PANEL</span>
            <span className="ml-1 text-xs text-muted-foreground">v4</span>
          </h1>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <Link key={item.path} href={item.path}>
                <a className={cn(
                  "group flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-[0_0_10px_rgba(0,229,255,0.2)] border border-primary/20" 
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}>
                  <Icon className={cn("mr-3 h-5 w-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  {item.label}
                </a>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          <div className="mb-4 rounded-md bg-card p-3">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-secondary" />
              <div>
                <p className="text-sm font-medium text-foreground">Admin</p>
                <p className="text-xs text-muted-foreground">Online • 12ms</p>
              </div>
            </div>
          </div>
          
          <Link href="/">
            <a className="flex w-full items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </a>
          </Link>
          
          <div className="mt-4 text-center">
             <small className="text-[10px] text-muted-foreground opacity-50">Developed by KIFZLDEV</small>
          </div>
        </div>
      </div>
    </aside>
  );
}
