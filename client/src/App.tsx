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
import Install from "@/pages/setup/Install";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/terminal" component={TerminalPage} />
      <Route path="/files" component={FileManager} />
      <Route path="/deployment" component={Deployment} />
      <Route path="/system" component={System} />
      <Route path="/logs" component={Logs} />
      <Route path="/setup" component={Install} />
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
