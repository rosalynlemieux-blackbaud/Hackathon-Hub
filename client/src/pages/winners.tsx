import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { Trophy, Award, Star, Gift, User as UserIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface WinnerIdea {
  id: number;
  title: string;
  description: string;
  author: {
    id: number;
    name: string;
    avatarUrl: string | null;
  };
}

interface AwardWithWinners {
  id: number;
  name: string;
  description: string | null;
  prize: string | null;
  icon: string | null;
  ideas: WinnerIdea[];
}

export default function WinnersPage() {
  const confettiFired = useRef(false);

  const { data: winners, isLoading } = useQuery<AwardWithWinners[]>({
    queryKey: ["/api/winners"],
    queryFn: async () => {
      const res = await fetch("/api/winners");
      if (!res.ok) throw new Error("Failed to fetch winners");
      return res.json();
    },
  });

  const hasWinners = winners?.some((award) => award.ideas.length > 0);

  useEffect(() => {
    if (hasWinners && !confettiFired.current) {
      confettiFired.current = true;
      const duration = 2000;
      const end = Date.now() + duration;
      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#FFD700", "#FFA500", "#FF6347"],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#FFD700", "#FFA500", "#FF6347"],
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();
    }
  }, [hasWinners]);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <section className="relative overflow-hidden bg-gradient-primary py-20 sm:py-28">
          <div className="container mx-auto px-4 text-center">
            <Skeleton className="h-12 w-64 mx-auto mb-4 bg-white/20" />
            <Skeleton className="h-6 w-96 mx-auto bg-white/20" />
          </div>
        </section>
        <div className="container mx-auto px-4 py-16">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen" data-testid="winners-page">
      <section className="relative overflow-hidden bg-gradient-primary py-20 sm:py-28">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <Trophy className="h-10 w-10 text-yellow-300" />
              <h1
                className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl font-display"
                data-testid="text-winners-title"
              >
                Winners
              </h1>
              <Trophy className="h-10 w-10 text-yellow-300" />
            </div>
            <p className="text-lg leading-8 text-blue-100 max-w-2xl mx-auto" data-testid="text-winners-subtitle">
              Celebrating the best ideas and teams from the hackathon.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background flex-1">
        <div className="container mx-auto px-4">
          {!hasWinners ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center justify-center py-24 text-center"
              data-testid="winners-empty-state"
            >
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-6">
                <Trophy className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold font-display mb-3">No Winners Yet</h2>
              <p className="text-muted-foreground max-w-md text-lg">
                Winners haven't been announced yet! Check back after judging ends.
              </p>
            </motion.div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {winners?.map((award, index) => (
                <motion.div
                  key={award.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card
                    className="h-full overflow-visible"
                    data-testid={`card-award-${award.id}`}
                  >
                    <div className="h-2 bg-gradient-to-r from-yellow-400 to-amber-500" />
                    <CardHeader>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400">
                          <Award className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle data-testid={`text-award-name-${award.id}`}>
                            {award.name}
                          </CardTitle>
                          {award.description && (
                            <CardDescription data-testid={`text-award-description-${award.id}`}>
                              {award.description}
                            </CardDescription>
                          )}
                        </div>
                      </div>
                      {award.prize && (
                        <Badge variant="secondary" className="mt-3 w-fit" data-testid={`badge-prize-${award.id}`}>
                          <Gift className="h-3 w-3 mr-1" />
                          {award.prize}
                        </Badge>
                      )}
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-4">
                      {award.ideas.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic">
                          No winner selected yet.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {award.ideas.map((idea) => (
                            <div key={idea.id} className="space-y-3" data-testid={`winner-idea-${idea.id}`}>
                              <div className="flex items-start gap-2">
                                <Star className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-sm" data-testid={`text-idea-title-${idea.id}`}>
                                    {idea.title}
                                  </h4>
                                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2" data-testid={`text-idea-description-${idea.id}`}>
                                    {idea.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 pl-6">
                                <Avatar className="h-6 w-6 border border-border">
                                  <AvatarImage
                                    src={idea.author.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${idea.author.name}`}
                                  />
                                  <AvatarFallback>
                                    <UserIcon className="h-3 w-3" />
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-muted-foreground" data-testid={`text-author-${idea.id}`}>
                                  {idea.author.name}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
