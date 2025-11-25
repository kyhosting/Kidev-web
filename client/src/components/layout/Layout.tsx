import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
      
      <Sidebar 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      
      {/* Mobile Header */}
      {isMobile && (
        <header className="fixed top-0 left-0 right-0 z-30 flex h-16 items-center border-b border-border bg-background/80 px-4 backdrop-blur-md">
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)}>
                <Menu className="h-5 w-5" />
            </Button>
            <span className="ml-4 text-lg font-bold text-primary text-glow">KIFZLDEV PANEL</span>
        </header>
      )}

      <main 
        className={cn(
          "transition-all duration-300 ease-in-out",
          isMobile ? "pl-0 pt-16" : (sidebarCollapsed ? "pl-20" : "pl-64")
        )}
      >
        <ScrollArea className={cn("h-screen", isMobile && "h-[calc(100vh-4rem)]")}>
          <div className={cn("w-full", isMobile ? "p-4" : "p-8")}>
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}
