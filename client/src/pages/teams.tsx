import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTeams, useCreateTeam, useJoinTeam } from "@/hooks/use-teams";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plus, Users, Crown, Loader2, UserPlus, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const createTeamSchema = z.object({
  name: z.string().min(2, "Team name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  maxSize: z.coerce.number().min(2).max(20).default(5),
  skillsNeeded: z.string().optional(),
});

type CreateTeamFormValues = z.infer<typeof createTeamSchema>;

export default function TeamsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data: teams, isLoading } = useTeams();
  const { user } = useAuth();
  const createTeam = useCreateTeam();
  const joinTeam = useJoinTeam();

  const form = useForm<CreateTeamFormValues>({
    resolver: zodResolver(createTeamSchema),
    defaultValues: {
      name: "",
      description: "",
      maxSize: 5,
      skillsNeeded: "",
    },
  });

  const onSubmit = (data: CreateTeamFormValues) => {
    const skillsArray = data.skillsNeeded
      ? data.skillsNeeded.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    createTeam.mutate(
      {
        name: data.name,
        description: data.description,
        maxSize: data.maxSize,
        skillsNeeded: skillsArray,
        leaderId: user!.id,
      },
      {
        onSuccess: () => {
          setDialogOpen(false);
          form.reset();
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 data-testid="text-teams-title" className="text-3xl font-bold font-display tracking-tight">
            Teams
          </h1>
          <p className="text-muted-foreground mt-1">Find a team or create your own.</p>
        </div>
        {user && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-team" className="bg-gradient-primary">
                <Plus className="w-4 h-4 mr-2" />
                Create Team
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader>
                <DialogTitle>Create a New Team</DialogTitle>
                <DialogDescription>
                  Set up your team and start recruiting members.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team Name</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-team-name"
                            placeholder="e.g. Code Crushers"
                            {...field}
                          />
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
                            data-testid="input-team-description"
                            placeholder="What is your team working on?"
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="maxSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Team Size</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-team-max-size"
                            type="number"
                            min={2}
                            max={20}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="skillsNeeded"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Skills Needed</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-team-skills"
                            placeholder="React, Python, Design (comma-separated)"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    data-testid="button-submit-create-team"
                    type="submit"
                    className="w-full bg-gradient-primary"
                    disabled={createTeam.isPending}
                  >
                    {createTeam.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create Team
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-muted/20 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : teams?.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed">
          <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p data-testid="text-no-teams" className="text-muted-foreground text-lg">
            No teams yet. Be the first to create one!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams?.map((team: any) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Card
                data-testid={`card-team-${team.id}`}
                className="h-full flex flex-col bg-card/50 backdrop-blur-sm"
              >
                <CardHeader className="pb-3">
                  <CardTitle data-testid={`text-team-name-${team.id}`} className="line-clamp-1">
                    {team.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 pb-4 space-y-4">
                  <p
                    data-testid={`text-team-description-${team.id}`}
                    className="text-muted-foreground text-sm line-clamp-3"
                  >
                    {team.description}
                  </p>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage
                        src={
                          team.leader?.avatarUrl ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${team.leader?.name || "Leader"}`
                        }
                      />
                      <AvatarFallback>
                        {team.leader?.name?.[0] || "L"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-1">
                      <Crown className="w-3 h-3 text-muted-foreground" />
                      <span
                        data-testid={`text-team-leader-${team.id}`}
                        className="text-xs text-muted-foreground"
                      >
                        {team.leader?.name || "Unknown"}
                      </span>
                    </div>
                  </div>
                  {team.members && team.members.length > 0 && (
                    <div className="flex -space-x-2">
                      {team.members.map((m: any, idx: number) => (
                        <Avatar key={idx} className="h-7 w-7 border-2 border-background">
                          <AvatarImage src={m.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${m.name}`} />
                          <AvatarFallback className="text-xs">{m.name?.[0]}</AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                  )}
                  {team.skillsNeeded && team.skillsNeeded.length > 0 && (
                    <div className="flex flex-wrap gap-1" data-testid={`badges-skills-${team.id}`}>
                      {team.skillsNeeded.map((skill: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="border-t pt-4 text-sm text-muted-foreground flex justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1" data-testid={`text-team-members-${team.id}`}>
                    <Users className="w-4 h-4" />
                    <span>
                      {team.members?.length || 0} / {team.maxSize || 5}
                    </span>
                  </div>
                  {user && (() => {
                    const isMember = team.members?.some((m: any) => m.id === user.id) || team.leaderId === user.id;
                    const isFull = (team.members?.length || 0) >= (team.maxSize || 5);
                    return (
                      <Button
                        data-testid={`button-join-team-${team.id}`}
                        variant={isMember ? "secondary" : "outline"}
                        size="sm"
                        disabled={isMember || isFull || joinTeam.isPending}
                        onClick={() => {
                          if (!isMember && !isFull) {
                            joinTeam.mutate({ teamId: team.id });
                          }
                        }}
                      >
                        {isMember ? (
                          <><Check className="h-3 w-3 mr-1" />Joined</>
                        ) : isFull ? (
                          "Full"
                        ) : joinTeam.isPending ? (
                          <><Loader2 className="h-3 w-3 mr-1 animate-spin" />Requesting...</>
                        ) : (
                          <><UserPlus className="h-3 w-3 mr-1" />Request to Join</>
                        )}
                      </Button>
                    );
                  })()}
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
