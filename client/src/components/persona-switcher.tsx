import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { UserCog, Shield, Scale, User, Check } from "lucide-react";
import { useState } from "react";

type Persona = {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean | null;
  isJudge: boolean | null;
};

function diceBearUrl(name: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
}

function getRoleIcon(p: Persona) {
  if (p.isAdmin) return Shield;
  if (p.isJudge) return Scale;
  return User;
}

function getRoleLabel(p: Persona) {
  if (p.isAdmin) return "Admin";
  if (p.isJudge) return "Judge";
  return "Participant";
}

function getRoleBadgeVariant(p: Persona): "default" | "secondary" | "outline" {
  if (p.isAdmin) return "default";
  if (p.isJudge) return "secondary";
  return "outline";
}

export default function PersonaSwitcher() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: personas } = useQuery<Persona[]>({
    queryKey: ["/api/auth/personas"],
  });

  const impersonateMutation = useMutation({
    mutationFn: async (userId: number) => {
      await apiRequest("POST", "/api/auth/impersonate", { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      setOpen(false);
    },
  });

  if (!personas || personas.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50" data-testid="persona-switcher">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            size="icon"
            className="h-12 w-12 rounded-full shadow-lg"
            data-testid="button-open-persona-switcher"
          >
            <UserCog className="h-5 w-5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="end"
          className="w-72 p-0"
          data-testid="persona-switcher-popover"
        >
          <div className="px-4 py-3 border-b">
            <p className="text-sm font-semibold">Switch Persona</p>
            <p className="text-xs text-muted-foreground">View the app as a different role</p>
          </div>
          <div className="py-1 max-h-80 overflow-y-auto">
            {personas.map((p) => {
              const RoleIcon = getRoleIcon(p);
              const isActive = user?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => !isActive && impersonateMutation.mutate(p.id)}
                  disabled={impersonateMutation.isPending}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover-elevate transition-colors ${
                    isActive ? "bg-primary/5" : ""
                  }`}
                  data-testid={`button-persona-${p.id}`}
                >
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarImage src={diceBearUrl(p.name)} />
                    <AvatarFallback>{p.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium truncate">{p.name}</span>
                      {isActive && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <RoleIcon className="h-3 w-3 text-muted-foreground shrink-0" />
                      <Badge variant={getRoleBadgeVariant(p)} className="text-[10px] px-1.5 py-0">
                        {getRoleLabel(p)}
                      </Badge>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
