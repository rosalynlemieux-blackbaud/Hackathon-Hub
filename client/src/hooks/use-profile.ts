import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User, Profile } from "@shared/schema";

interface ProfileResponse {
  user: Omit<User, "password">;
  profile: Profile | null;
}

export function useProfile() {
  return useQuery<ProfileResponse>({
    queryKey: ["/api/profile"],
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: {
      name?: string;
      department?: string;
      location?: string;
      skills?: string[];
      interests?: string[];
      title?: string;
      phone?: string;
      jobTitle?: string;
      organization?: string;
    }) => {
      const res = await apiRequest("PUT", "/api/profile", data);
      return (await res.json()) as ProfileResponse;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/profile"], data);
      toast({ title: "Profile updated", description: "Your changes have been saved." });
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
