import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useTeams() {
  return useQuery({
    queryKey: [api.teams.list.path],
    queryFn: async () => {
      const res = await fetch(api.teams.list.path);
      if (!res.ok) throw new Error("Failed to fetch teams");
      return api.teams.list.responses[200].parse(await res.json());
    },
  });
}

export function useTeam(id: number) {
  return useQuery({
    queryKey: [api.teams.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.teams.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch team");
      return api.teams.get.responses[200].parse(await res.json());
    },
    enabled: !!id
  });
}

export function useCreateTeam() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.teams.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to create team");
      return api.teams.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.teams.list.path] });
      toast({ title: "Team Created", description: "Time to recruit members!" });
    }
  });
}

export function useJoinTeam() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ teamId, message }: { teamId: number, message?: string }) => {
            const url = buildUrl(api.teams.joinRequest.path, { id: teamId });
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message }),
                credentials: "include"
            });
            if (!res.ok) throw new Error("Request failed");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.teams.list.path] });
            toast({ title: "Request Sent", description: "The team leader has been notified." });
        },
        onError: (err: Error) => {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        }
    });
}

export function useDeleteTeam() {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (teamId: number) => {
            const url = buildUrl("/api/teams/:id", { id: teamId });
            const res = await fetch(url, {
                method: "DELETE",
                credentials: "include"
            });
            if (!res.ok) throw new Error("Failed to delete team");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.teams.list.path] });
            toast({ title: "Team Deleted", description: "The team has been removed." });
        }
    });
}
