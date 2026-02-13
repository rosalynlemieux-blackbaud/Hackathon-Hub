import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useHackathon, useTracks } from "@/hooks/use-hackathon";
import { ArrowRight, Calendar, Users, Zap, Award, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";

export default function Home() {
  const { hackathon, isLoading } = useHackathon();
  const { data: tracks } = useTracks();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-primary py-24 sm:py-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl font-display">
              {hackathon?.name || "Off the Grid"}
            </h1>
            <p className="mt-6 text-lg leading-8 text-blue-100 max-w-2xl mx-auto">
              {hackathon?.description || "Unleash your creativity and build the future of social good technology."}
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/ideas/new">
                <Button size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-semibold h-12 px-8">
                  Submit Idea
                </Button>
              </Link>
              <Link href="/rules">
                <Button variant="outline" size="lg" className="text-white border-white/20 hover:bg-white/10 h-12 px-8">
                  Learn More <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats / Info Bar */}
      <div className="border-b bg-muted/50">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
            <div className="flex flex-col items-center">
              <Calendar className="h-6 w-6 text-primary mb-2" />
              <div className="text-2xl font-bold font-display">
                {hackathon?.submissionDeadline ? format(new Date(hackathon.submissionDeadline), 'MMM d') : 'TBD'}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Deadline</div>
            </div>
            <div className="flex flex-col items-center">
              <Zap className="h-6 w-6 text-primary mb-2" />
              <div className="text-2xl font-bold font-display">
                {tracks?.length || 0}
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Tracks</div>
            </div>
            <div className="flex flex-col items-center">
              <Users className="h-6 w-6 text-primary mb-2" />
              <div className="text-2xl font-bold font-display">5</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Max Team Size</div>
            </div>
            <div className="flex flex-col items-center">
              <Award className="h-6 w-6 text-primary mb-2" />
              <div className="text-2xl font-bold font-display">$10k</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Prizes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tracks Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl font-display mb-4">Challenge Tracks</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose your path. Each track focuses on a specific area of impact.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {tracks?.map((track) => (
              <Card key={track.id} className="hover-card group overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
                <div className="h-2 bg-gradient-to-r from-primary to-blue-400" />
                <CardHeader>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <span className="text-2xl">{track.icon || "🚀"}</span>
                  </div>
                  <CardTitle>{track.name}</CardTitle>
                  <CardDescription>{track.tagline}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {track.description}
                  </p>
                </CardContent>
              </Card>
            ))}
            
            {(!tracks || tracks.length === 0) && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                Tracks are being finalized. Check back soon!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-6 font-display">Ready to build something amazing?</h2>
          <div className="flex justify-center gap-4">
            <Link href="/auth?tab=register">
              <Button size="lg" className="bg-gradient-primary">Register Now</Button>
            </Link>
            <Link href="/spark">
              <Button size="lg" variant="outline" className="gap-2">
                <Sparkles className="w-4 h-4 text-yellow-500" />
                Spark an Idea
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
