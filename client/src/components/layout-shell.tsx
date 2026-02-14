import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useHackathon } from "@/hooks/use-hackathon";
import { Button } from "@/components/ui/button";
import {
  Lightbulb, Users, Trophy, Settings, LogOut,
  User, Sparkles, LayoutDashboard, UserSearch, HelpCircle,
  Moon, Sun, ChevronDown, Gavel, Gift,
} from "lucide-react";
import { useState, useEffect } from "react";
import authLogo from "@assets/1766075907147-by9d299twl9_1771104806071.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

function diceBearUrl(name: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
}

function useTheme() {
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark";
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return { dark, toggle: () => setDark((d) => !d) };
}

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  children?: { label: string; href: string }[];
};

function getNavItems(user: any): NavItem[] {
  if (user?.isAdmin) {
    return [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Ideas", href: "/ideas", icon: Lightbulb },
      { label: "Teams", href: "/teams", icon: Users },
      { label: "People", href: "/people", icon: UserSearch },
      { label: "Winners", href: "/winners", icon: Trophy },
      { label: "Spark AI", href: "/spark", icon: Sparkles },
      {
        label: "Settings", href: "/admin", icon: Settings,
        children: [
          { label: "General", href: "/admin" },
          { label: "Content", href: "/admin?tab=content" },
          { label: "Tracks", href: "/admin?tab=tracks" },
          { label: "Criteria", href: "/admin?tab=criteria" },
          { label: "Awards", href: "/admin?tab=awards" },
          { label: "Judges", href: "/admin?tab=judges" },
          { label: "Users", href: "/admin?tab=users" },
          { label: "Winners", href: "/admin?tab=winners" },
          { label: "Analytics", href: "/admin?tab=analytics" },
        ],
      },
      { label: "FAQ & Rules", href: "/faq", icon: HelpCircle },
      { label: "Swag", href: "/swag", icon: Gift },
    ];
  }
  if (user?.isJudge) {
    return [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Review Ideas", href: "/ideas", icon: Gavel },
      { label: "People", href: "/people", icon: UserSearch },
      { label: "FAQ & Rules", href: "/faq", icon: HelpCircle },
      { label: "Swag", href: "/swag", icon: Gift },
    ];
  }
  return [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Ideas", href: "/ideas", icon: Lightbulb },
    { label: "Teams", href: "/teams", icon: Users },
    { label: "People", href: "/people", icon: UserSearch },
    { label: "Winners", href: "/winners", icon: Trophy },
    { label: "Spark AI", href: "/spark", icon: Sparkles },
    { label: "FAQ & Rules", href: "/faq", icon: HelpCircle },
    { label: "Swag", href: "/swag", icon: Gift },
  ];
}

function getRoleLabel(user: any) {
  if (user?.isAdmin) return "Admin";
  if (user?.isJudge) return "Judge";
  return "Participant";
}

function getRoleColor(user: any) {
  if (user?.isAdmin) return "text-success";
  if (user?.isJudge) return "text-warning";
  return "text-primary";
}

function AppSidebar({ user, hackathon }: { user: any; hackathon: any }) {
  const [location] = useLocation();
  const navItems = getNavItems(user);
  const [settingsOpen, setSettingsOpen] = useState(location.startsWith("/admin"));

  return (
    <Sidebar data-testid="sidebar">
      <SidebarHeader className="p-4 border-b">
        <Link href="/" className="flex items-center gap-2.5">
          <img src={authLogo} alt="Off the Grid" className="h-9 w-9 object-contain shrink-0" />
          <div className="min-w-0">
            <div className="font-display text-sm font-bold leading-tight truncate" data-testid="text-sidebar-title">
              {hackathon?.name || "Off the Grid"}
            </div>
            <div className="text-xs text-sidebar-foreground/60 leading-none">Hackathon Platform</div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                if (item.children) {
                  return (
                    <Collapsible key={item.label} open={settingsOpen} onOpenChange={setSettingsOpen}>
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            isActive={location.startsWith("/admin")}
                            data-testid="button-settings-nav"
                          >
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                            <ChevronDown className={`ml-auto h-4 w-4 transition-transform ${settingsOpen ? "rotate-180" : ""}`} />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.children.map((child) => {
                              const fullUrl = typeof window !== "undefined" ? window.location.pathname + window.location.search : location;
                              const isChildActive = child.href === "/admin"
                                ? (fullUrl === "/admin" || fullUrl === "/admin?tab=settings")
                                : fullUrl === child.href;
                              return (
                                <SidebarMenuSubItem key={child.label}>
                                  <SidebarMenuSubButton asChild isActive={isChildActive}>
                                    <a href={child.href} data-testid={`link-admin-${child.label.toLowerCase()}`} onClick={(e) => {
                                      e.preventDefault();
                                      window.history.pushState({}, "", child.href);
                                      window.dispatchEvent(new PopStateEvent("popstate"));
                                    }}>
                                      {child.label}
                                    </a>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }
                const isActive = item.href === "/" ? location === "/" : location.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link
                        href={item.href}
                        data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <Card className="bg-gradient-accent border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="h-4 w-4 text-accent-foreground" />
              <span className="text-sm font-semibold text-accent-foreground">Need Help?</span>
            </div>
            <p className="text-xs text-accent-foreground/70 mb-3">Check out our FAQ & Rules page for guidance.</p>
            <Link href="/faq">
              <Button size="sm" variant="secondary" className="w-full text-xs" data-testid="button-faq-link">
                View FAQ
              </Button>
            </Link>
          </CardContent>
        </Card>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { hackathon } = useHackathon();
  const { dark, toggle: toggleTheme } = useTheme();

  const isAuthPage = location === "/auth";

  if (isAuthPage) {
    return <>{children}</>;
  }

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex min-h-screen w-full">
        {user && <AppSidebar user={user} hackathon={hackathon} />}

        <SidebarInset className="flex flex-col flex-1">
          <header className="sticky top-0 z-50 h-16 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80" data-testid="app-header">
            <div className="flex h-full items-center justify-between px-4 lg:px-6 gap-4">
              <div className="flex items-center gap-3">
                {user && (
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                )}
                {!user && (
                  <Link href="/" className="flex items-center gap-2.5">
                    <img src={authLogo} alt="Off the Grid" className="h-9 w-9 object-contain" />
                    <div>
                      <div className="font-display text-lg font-bold leading-tight" data-testid="text-app-title">
                        {hackathon?.name || "Off the Grid"}
                      </div>
                      <div className="text-xs text-muted-foreground leading-none">Hackathon Platform</div>
                    </div>
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-2">
                {user && (
                  <Badge variant="outline" className={`hidden sm:flex items-center gap-1.5 ${getRoleColor(user)}`} data-testid="badge-role">
                    {getRoleLabel(user)}
                  </Badge>
                )}

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={toggleTheme}
                  data-testid="button-theme-toggle"
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>

                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover-elevate" data-testid="button-user-menu">
                        <Avatar className="h-8 w-8 border border-border">
                          <AvatarImage src={user.avatarUrl || diceBearUrl(user.name)} />
                          <AvatarFallback>{user.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate">{user.name}</span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user.name}</p>
                          <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/profile" className="cursor-pointer">
                          <User className="mr-2 h-4 w-4" />
                          <span>Profile</span>
                        </Link>
                      </DropdownMenuItem>
                      {user.isAdmin && (
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="cursor-pointer">
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Settings</span>
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive cursor-pointer"
                        onClick={() => logout()}
                        data-testid="button-logout"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Sign Out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link href="/auth">
                      <Button variant="ghost" size="sm" data-testid="button-login">Log in</Button>
                    </Link>
                    <Link href="/auth?tab=register">
                      <Button size="sm" className="bg-gradient-primary text-white" data-testid="button-signup">Sign up</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            <div className="p-6 lg:p-8 max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
