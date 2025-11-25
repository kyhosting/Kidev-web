import { useEffect, useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Login from "@/pages/auth/Login";
import Dashboard from "@/pages/dashboard/Dashboard";
import TerminalPage from "@/pages/terminal/Terminal";
import FileManager from "@/pages/files/FileManager";
import Deployment from "@/pages/deployment/Deployment";
import System from "@/pages/system/System";
import Logs from "@/pages/logs/Logs";

interface User {
  id: string;
  username: string;
}

function ProtectedRoute({ component: Component, ...props }: any) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/me");
        setIsAuthenticated(response.ok);
      } catch {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  if (isAuthenticated === null) return <div>Loading...</div>;
  if (!isAuthenticated) return <Login />;
  
  return <Component {...props} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard">
        {(props) => <ProtectedRoute component={Dashboard} {...props} />}
      </Route>
      <Route path="/terminal">
        {(props) => <ProtectedRoute component={TerminalPage} {...props} />}
      </Route>
      <Route path="/files">
        {(props) => <ProtectedRoute component={FileManager} {...props} />}
      </Route>
      <Route path="/deployment">
        {(props) => <ProtectedRoute component={Deployment} {...props} />}
      </Route>
      <Route path="/system">
        {(props) => <ProtectedRoute component={System} {...props} />}
      </Route>
      <Route path="/logs">
        {(props) => <ProtectedRoute component={Logs} {...props} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
