import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateIdea } from "@/hooks/use-ideas";
import { useTracks } from "@/hooks/use-hackathon";
import { useSearch } from "wouter";
import { Loader2 } from "lucide-react";

const schema = z.object({
  title: z.string().min(3, "Title too short"),
  description: z.string().min(10, "Description must be detailed"),
  trackId: z.coerce.number().optional(),
  repoUrl: z.string().url().optional().or(z.literal("")),
  demoUrl: z.string().url().optional().or(z.literal("")),
});

export default function CreateIdea() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialTitle = params.get("title") || "";
  const initialDesc = params.get("desc") || "";

  const createIdea = useCreateIdea();
  const { data: tracks } = useTracks();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initialTitle,
      description: initialDesc,
      trackId: undefined,
      repoUrl: "",
      demoUrl: "",
    },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    createIdea.mutate({
        ...data,
        tags: [], // Default empty tags
        status: "draft"
    });
  };

  return (
    <div className="container max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display mb-2">Submit New Idea</h1>
        <p className="text-muted-foreground">Share your innovation with the community.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Volunteer Connector" {...field} className="text-lg font-medium" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Describe your solution, the problem it solves, and the impact it will have..." 
                    className="min-h-[200px]"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="trackId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Track (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a track" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tracks?.map(track => (
                        <SelectItem key={track.id} value={track.id.toString()}>
                          {track.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="repoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repository URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://github.com/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" size="lg" className="w-full bg-gradient-primary" disabled={createIdea.isPending}>
            {createIdea.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Draft
          </Button>
        </form>
      </Form>
    </div>
  );
}
