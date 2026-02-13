import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LayoutShell from "@/components/layout-shell";

// Pages
import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import IdeasList from "@/pages/ideas-list";
import IdeaDetail from "@/pages/idea-detail";
import CreateIdea from "@/pages/create-idea";
import SparkAI from "@/pages/spark-ai";

function Router() {
  return (
    <LayoutShell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/ideas" component={IdeasList} />
        <Route path="/ideas/new" component={CreateIdea} />
        <Route path="/ideas/:id" component={IdeaDetail} />
        <Route path="/spark" component={SparkAI} />
        {/* Placeholder Routes */}
        <Route path="/teams">{() => <div className="p-8 text-center">Teams Page Coming Soon</div>}</Route>
        <Route path="/winners">{() => <div className="p-8 text-center">Winners Page Coming Soon</div>}</Route>
        <Route path="/profile">{() => <div className="p-8 text-center">Profile Page Coming Soon</div>}</Route>
        <Route path="/admin">{() => <div className="p-8 text-center">Admin Dashboard Coming Soon</div>}</Route>
        
        <Route component={NotFound} />
      </Switch>
    </LayoutShell>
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
