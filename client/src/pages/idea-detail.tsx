import { useState } from "react";
import { useIdea, useVoteIdea } from "@/hooks/use-ideas";
import { useAuth } from "@/hooks/use-auth";
import { useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { ThumbsUp, Github, ExternalLink, Calendar, Users, MessageSquare, Send, Scale } from "lucide-react";
import { format } from "date-fns";

function diceBearUrl(name: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
}

export default function IdeaDetail() {
  const [, params] = useRoute("/ideas/:id");
  const id = Number(params?.id);
  const { data: idea, isLoading } = useIdea(id);
  const voteMutation = useVoteIdea();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");

  const { data: criteria } = useQuery({
    queryKey: [api.hackathon.criteria.list.path],
    enabled: !!(user?.isJudge || user?.isAdmin),
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      const url = buildUrl("/api/ideas/:id/comments", { id });
      await apiRequest("POST", url, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.ideas.get.path, id] });
      setCommentText("");
      toast({ title: "Comment posted", description: "Your comment has been added." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmitComment = () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    commentMutation.mutate(trimmed);
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center" data-testid="loading-indicator">
        Loading...
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="h-screen flex items-center justify-center" data-testid="not-found-message">
        Idea not found
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl" data-testid="idea-detail-page">
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Badge
              variant="outline"
              className="text-sm py-1 px-3 border-primary/20 text-primary bg-primary/5"
              data-testid="badge-track"
            >
              {idea.track?.name || "General Track"}
            </Badge>
            <Badge variant="secondary" className="capitalize" data-testid="badge-status">
              {idea.status}
            </Badge>
          </div>
          <h1 className="text-4xl font-bold font-display tracking-tight mb-4" data-testid="text-idea-title">
            {idea.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={diceBearUrl(idea.author.name)} />
                <AvatarFallback>{idea.author.name[0]}</AvatarFallback>
              </Avatar>
              <span data-testid="text-author-name">{idea.author.name}</span>
            </div>
            <span>-</span>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span data-testid="text-created-date">
                {idea.createdAt ? format(new Date(idea.createdAt), "MMM d, yyyy") : ""}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 min-w-[200px]">
          <Button
            size="lg"
            className="w-full gap-2 bg-gradient-primary"
            onClick={() => voteMutation.mutate(id)}
            data-testid="button-vote"
          >
            <ThumbsUp className="h-5 w-5" />
            Vote ({idea.voteCount})
          </Button>

          {idea.repoUrl && (
            <a href={idea.repoUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full gap-2" data-testid="link-repo">
                <Github className="h-4 w-4" />
                Repository
              </Button>
            </a>
          )}

          {idea.demoUrl && (
            <a href={idea.demoUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full gap-2" data-testid="link-demo">
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </Button>
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="prose dark:prose-invert max-w-none">
            <h3 className="text-2xl font-bold mb-4 font-display" data-testid="heading-about">
              About this Project
            </h3>
            <div
              className="whitespace-pre-wrap text-muted-foreground leading-relaxed"
              data-testid="text-description"
            >
              {idea.description}
            </div>
          </div>

          <Separator />

          <div>
            <h3
              className="text-2xl font-bold mb-4 font-display flex items-center gap-2"
              data-testid="heading-discussion"
            >
              <MessageSquare className="h-5 w-5" />
              Discussion ({idea.comments?.length || 0})
            </h3>

            <div className="space-y-4" data-testid="comments-list">
              {(!idea.comments || idea.comments.length === 0) && (
                <div
                  className="bg-muted/30 rounded-md p-6 text-center text-muted-foreground"
                  data-testid="text-no-comments"
                >
                  No comments yet. Be the first to share your thoughts.
                </div>
              )}

              {idea.comments?.map((comment) => (
                <div
                  key={comment.id}
                  className="flex gap-3 p-4 rounded-md border"
                  data-testid={`comment-item-${comment.id}`}
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={diceBearUrl(comment.author.name)} />
                    <AvatarFallback>{comment.author.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className="font-medium text-sm"
                        data-testid={`text-comment-author-${comment.id}`}
                      >
                        {comment.author.name}
                      </span>
                      <span
                        className="text-xs text-muted-foreground"
                        data-testid={`text-comment-date-${comment.id}`}
                      >
                        {comment.createdAt
                          ? format(new Date(comment.createdAt), "MMM d, yyyy 'at' h:mm a")
                          : ""}
                      </span>
                    </div>
                    <p
                      className="text-sm text-muted-foreground whitespace-pre-wrap"
                      data-testid={`text-comment-content-${comment.id}`}
                    >
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {user ? (
              <div className="mt-6 space-y-3" data-testid="comment-form">
                <Textarea
                  placeholder="Share your thoughts on this idea..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="resize-none"
                  rows={3}
                  data-testid="input-comment"
                />
                <div className="flex justify-end">
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!commentText.trim() || commentMutation.isPending}
                    className="gap-2"
                    data-testid="button-submit-comment"
                  >
                    <Send className="h-4 w-4" />
                    {commentMutation.isPending ? "Posting..." : "Post Comment"}
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className="mt-6 bg-muted/30 rounded-md p-4 text-center text-sm text-muted-foreground"
                data-testid="text-login-prompt"
              >
                Log in to join the discussion.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card data-testid="card-team">
            <CardHeader className="flex flex-row items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-display">Team</CardTitle>
            </CardHeader>
            <CardContent>
              {idea.team ? (
                <div className="space-y-4">
                  <div className="font-medium" data-testid="text-team-name">{idea.team.name}</div>
                  <div className="flex -space-x-2 overflow-hidden">
                    <Avatar className="h-8 w-8 border-2 border-background">
                      <AvatarImage src={diceBearUrl(idea.author.name)} />
                      <AvatarFallback>{idea.author.name[0]}</AvatarFallback>
                    </Avatar>
                    {[1, 2].map((i) => (
                      <Avatar key={i} className="h-8 w-8 border-2 border-background bg-muted">
                        <AvatarFallback>?</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                  <Button variant="secondary" className="w-full text-xs" data-testid="button-join-team">
                    Request to Join
                  </Button>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">
                  No team formed yet.
                  <Button variant="ghost" className="px-0 h-auto font-semibold ml-1" data-testid="button-create-team">
                    Create Team
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-tags">
            <CardHeader>
              <CardTitle className="text-lg font-display">Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {idea.tags?.map((tag) => (
                  <Badge key={tag} variant="secondary" data-testid={`badge-tag-${tag}`}>
                    {tag}
                  </Badge>
                ))}
                {(!idea.tags || idea.tags.length === 0) && (
                  <span className="text-sm text-muted-foreground" data-testid="text-no-tags">No tags</span>
                )}
              </div>
            </CardContent>
          </Card>

          {(user?.isJudge || user?.isAdmin) && (
            <Card data-testid="card-judging">
              <CardHeader className="flex flex-row items-center gap-2">
                <Scale className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg font-display">Judging Criteria</CardTitle>
              </CardHeader>
              <CardContent>
                {!criteria || (criteria as any[]).length === 0 ? (
                  <p className="text-sm text-muted-foreground" data-testid="text-no-criteria">
                    No judging criteria configured yet.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {(criteria as any[]).map((criterion: any) => (
                      <div key={criterion.id} data-testid={`criterion-item-${criterion.id}`}>
                        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                          <span className="font-medium text-sm" data-testid={`text-criterion-name-${criterion.id}`}>
                            {criterion.name}
                          </span>
                          <Badge variant="outline" className="text-xs" data-testid={`badge-criterion-max-${criterion.id}`}>
                            Max: {criterion.maxScore}
                          </Badge>
                        </div>
                        {criterion.description && (
                          <p
                            className="text-xs text-muted-foreground mb-2"
                            data-testid={`text-criterion-desc-${criterion.id}`}
                          >
                            {criterion.description}
                          </p>
                        )}
                        <Slider
                          defaultValue={[0]}
                          max={criterion.maxScore || 10}
                          step={1}
                          className="mt-1"
                          data-testid={`slider-criterion-${criterion.id}`}
                          disabled
                        />
                        {criterion.bulletPoints && (criterion.bulletPoints as string[]).length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {(criterion.bulletPoints as string[]).map((bp, idx) => (
                              <li key={idx} className="text-xs text-muted-foreground flex items-start gap-1">
                                <span className="shrink-0 mt-0.5">-</span>
                                <span>{bp}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground pt-2 border-t">
                      Full scoring will be available during the judging phase.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
