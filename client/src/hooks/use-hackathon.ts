import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useHackathon() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: hackathon, isLoading } = useQuery({
    queryKey: [api.hackathon.get.path],
    queryFn: async () => {
      const res = await fetch(api.hackathon.get.path);
      if (!res.ok) throw new Error("Failed to fetch hackathon config");
      return api.hackathon.get.responses[200].parse(await res.json());
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (updates: any) => {
      const res = await fetch(api.hackathon.update.path, {
        method: api.hackathon.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update hackathon");
      return api.hackathon.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.hackathon.get.path], data);
      toast({ title: "Updated", description: "Hackathon settings saved." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return {
    hackathon,
    isLoading,
    updateHackathon: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
  };
}

export function useTracks() {
  return useQuery({
    queryKey: [api.hackathon.tracks.list.path],
    queryFn: async () => {
      const res = await fetch(api.hackathon.tracks.list.path);
      if (!res.ok) throw new Error("Failed to fetch tracks");
      return api.hackathon.tracks.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTrack() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const res = await fetch(api.hackathon.tracks.create.path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
                credentials: "include"
            });
            if (!res.ok) throw new Error("Failed to create track");
            return res.json();
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.hackathon.tracks.list.path] })
    });
}
