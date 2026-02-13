import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateIdeaRequest, type UpdateIdeaRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export function useIdeas(filters?: { status?: string, trackId?: string, search?: string }) {
  const queryString = new URLSearchParams(filters as any).toString();
  const url = `${api.ideas.list.path}?${queryString}`;

  return useQuery({
    queryKey: [api.ideas.list.path, filters],
    queryFn: async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch ideas");
      return api.ideas.list.responses[200].parse(await res.json());
    },
  });
}

export function useIdea(id: number) {
  return useQuery({
    queryKey: [api.ideas.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.ideas.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch idea");
      return api.ideas.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateIdea() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (data: CreateIdeaRequest) => {
      const validated = api.ideas.create.input.parse(data);
      const res = await fetch(api.ideas.create.path, {
        method: api.ideas.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create idea");
      return api.ideas.create.responses[201].parse(await res.json());
    },
    onSuccess: (idea) => {
      queryClient.invalidateQueries({ queryKey: [api.ideas.list.path] });
      toast({ title: "Idea Created!", description: "Your innovation has been recorded." });
      setLocation(`/ideas/${idea.id}`);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateIdea() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateIdeaRequest) => {
      const validated = api.ideas.update.input.parse(data);
      const url = buildUrl(api.ideas.update.path, { id });
      const res = await fetch(url, {
        method: api.ideas.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update idea");
      return api.ideas.update.responses[200].parse(await res.json());
    },
    onSuccess: (idea) => {
      queryClient.invalidateQueries({ queryKey: [api.ideas.get.path, idea.id] });
      queryClient.invalidateQueries({ queryKey: [api.ideas.list.path] });
      toast({ title: "Saved", description: "Changes saved successfully." });
    },
  });
}

export function useVoteIdea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
        const url = buildUrl(api.ideas.vote.path, { id });
        const res = await fetch(url, { method: 'POST', credentials: 'include' });
        if (!res.ok) throw new Error('Vote failed');
        return res.json();
    },
    onSuccess: (_, id) => {
        queryClient.invalidateQueries({ queryKey: [api.ideas.get.path, id] });
        queryClient.invalidateQueries({ queryKey: [api.ideas.list.path] });
    }
  });
}
