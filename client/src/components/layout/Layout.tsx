import { Sidebar } from "./Sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
      
      <Sidebar />
      
      <main className="pl-64 transition-all duration-300 ease-in-out">
        <ScrollArea className="h-screen">
          <div className="container mx-auto p-8">
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}
