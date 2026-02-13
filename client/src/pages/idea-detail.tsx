import { useIdea, useVoteIdea, useJoinTeam } from "@/hooks/use-ideas";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThumbsUp, Github, ExternalLink, Calendar, Users, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";

export default function IdeaDetail() {
  const [, params] = useRoute("/ideas/:id");
  const id = Number(params?.id);
  const { data: idea, isLoading } = useIdea(id);
  const voteMutation = useVoteIdea();

  if (isLoading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (!idea) return <div className="h-screen flex items-center justify-center">Idea not found</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="text-sm py-1 px-3 border-primary/20 text-primary bg-primary/5">
              {idea.track?.name || "General Track"}
            </Badge>
            <Badge variant="secondary" className="capitalize">{idea.status}</Badge>
          </div>
          <h1 className="text-4xl font-bold font-display tracking-tight mb-4">{idea.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={idea.author.avatarUrl || undefined} />
                <AvatarFallback>{idea.author.name[0]}</AvatarFallback>
              </Avatar>
              <span>{idea.author.name}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{idea.createdAt ? format(new Date(idea.createdAt), "MMM d, yyyy") : ""}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col gap-3 min-w-[200px]">
          <Button 
            size="lg" 
            className="w-full gap-2 bg-gradient-primary"
            onClick={() => voteMutation.mutate(id)}
          >
            <ThumbsUp className="h-5 w-5" />
            Vote ({idea.voteCount})
          </Button>
          
          {idea.repoUrl && (
            <a href={idea.repoUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full gap-2">
                <Github className="h-4 w-4" />
                Repository
              </Button>
            </a>
          )}
          
          {idea.demoUrl && (
            <a href={idea.demoUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full gap-2">
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </Button>
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <div className="prose dark:prose-invert max-w-none">
            <h3 className="text-2xl font-bold mb-4 font-display">About this Project</h3>
            <div className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
              {idea.description}
            </div>
          </div>

          <Separator />

          {/* Discussion */}
          <div>
            <h3 className="text-2xl font-bold mb-4 font-display flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Discussion
            </h3>
            <div className="bg-muted/30 rounded-xl p-6 text-center text-muted-foreground">
              Comments coming soon...
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Team Card */}
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="font-bold font-display text-lg mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Team
            </h3>
            {idea.team ? (
              <div className="space-y-4">
                <div className="font-medium">{idea.team.name}</div>
                <div className="flex -space-x-2 overflow-hidden">
                  {/* Mock members */}
                   <Avatar className="h-8 w-8 border-2 border-background">
                      <AvatarImage src={idea.author.avatarUrl || undefined} />
                      <AvatarFallback>{idea.author.name[0]}</AvatarFallback>
                    </Avatar>
                    {[1,2].map(i => (
                        <Avatar key={i} className="h-8 w-8 border-2 border-background bg-muted">
                            <AvatarFallback>?</AvatarFallback>
                        </Avatar>
                    ))}
                </div>
                <Button variant="secondary" className="w-full text-xs">Request to Join</Button>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground text-center py-4">
                No team formed yet.
                <Button variant="link" className="px-0 h-auto font-semibold ml-1">Create Team</Button>
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="font-bold font-display text-lg mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {idea.tags?.map(tag => (
                <Badge key={tag} variant="secondary" className="hover:bg-secondary/80 cursor-pointer">
                  {tag}
                </Badge>
              ))}
              {(!idea.tags || idea.tags.length === 0) && (
                <span className="text-sm text-muted-foreground">No tags</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
