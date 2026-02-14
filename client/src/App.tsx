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
import TeamsPage from "@/pages/teams";
import ProfilePage from "@/pages/profile";
import WinnersPage from "@/pages/winners";
import FaqRulesPage from "@/pages/faq-rules";
import SwagPage from "@/pages/swag";
import AdminPage from "@/pages/admin";
import PeoplePage from "@/pages/people";
import PersonaSwitcher from "@/components/persona-switcher";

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
        <Route path="/teams" component={TeamsPage} />
        <Route path="/people" component={PeoplePage} />
        <Route path="/winners" component={WinnersPage} />
        <Route path="/faq" component={FaqRulesPage} />
        <Route path="/rules" component={FaqRulesPage} />
        <Route path="/swag" component={SwagPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/admin" component={AdminPage} />
        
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
        <PersonaSwitcher />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
