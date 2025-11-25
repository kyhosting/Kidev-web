import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { MENU_ITEMS } from "@/lib/mockData";
import { LogOut, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEffect } from "react";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (isMobile) {
        setMobileOpen(false);
    }
  }, [location, isMobile, setMobileOpen]);

  const sidebarClass = cn(
    "fixed left-0 top-0 z-50 h-screen border-r border-border bg-background/95 backdrop-blur-xl transition-all duration-300",
    isMobile 
        ? (mobileOpen ? "translate-x-0 w-64" : "-translate-x-full w-64") 
        : (collapsed ? "w-20" : "w-64")
  );

  return (
    <>
        {/* Mobile Overlay */}
        {isMobile && mobileOpen && (
            <div 
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onClick={() => setMobileOpen(false)}
            />
        )}

        <aside className={sidebarClass}>
          <div className="flex h-full flex-col">
            <div className={cn(
              "flex h-16 items-center border-b border-border px-4 transition-all",
              collapsed && !isMobile ? "justify-center" : "justify-between"
            )}>
              {(!collapsed || isMobile) && (
                <h1 className="text-xl font-bold tracking-wider text-primary text-glow truncate">
                  KIFZLDEV<span className="text-foreground">PANEL</span>
                </h1>
              )}
              
              {isMobile ? (
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setMobileOpen(false)}
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                  >
                    <X className="h-4 w-4" />
                  </Button>
              ) : (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setCollapsed(!collapsed)}
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                  >
                    {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                  </Button>
              )}
            </div>

            <nav className="flex-1 space-y-1 px-3 py-6">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <Link key={item.path} href={item.path} className={cn(
                      "group flex items-center rounded-md py-2.5 text-sm font-medium transition-all duration-200",
                      collapsed && !isMobile ? "justify-center px-2" : "px-3",
                      isActive 
                        ? "bg-primary/10 text-primary shadow-[0_0_10px_rgba(0,229,255,0.2)] border border-primary/20" 
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                    title={collapsed && !isMobile ? item.label : undefined}
                  >
                      <Icon className={cn(
                        "h-5 w-5 transition-colors", 
                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                        (!collapsed || isMobile) && "mr-3"
                      )} />
                      {(!collapsed || isMobile) && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-border p-4">
              {(!collapsed || isMobile) && (
                <div className="mb-4 rounded-md bg-card p-3">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-secondary" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Admin</p>
                      <p className="text-xs text-muted-foreground">Online • 12ms</p>
                    </div>
                  </div>
                </div>
              )}
              
              <Link href="/" className={cn(
                "flex w-full items-center rounded-md border border-border bg-background py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50",
                 collapsed && !isMobile ? "justify-center px-0" : "justify-center px-4"
              )} title="Logout">
                  <LogOut className={cn("h-4 w-4", (!collapsed || isMobile) && "mr-2")} />
                  {(!collapsed || isMobile) && "Logout"}
              </Link>
              
              {(!collapsed || isMobile) && (
                <div className="mt-4 text-center">
                  <small className="text-[10px] text-muted-foreground opacity-50">Developed by KIFZLDEV</small>
                </div>
              )}
            </div>
          </div>
        </aside>
    </>
  );
}
