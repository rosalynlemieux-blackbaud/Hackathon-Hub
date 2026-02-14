import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useHackathon, useTracks } from "@/hooks/use-hackathon";
import { useIdeas } from "@/hooks/use-ideas";
import { useTeams } from "@/hooks/use-teams";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Lightbulb, Users, Target, TrendingUp, Sparkles,
  ChevronRight, Calendar, Trophy, Gavel, ClipboardCheck,
  Clock, CheckCircle2, Settings, Award, HelpCircle,
  ArrowRight,
} from "lucide-react";

import heroBanner from "@assets/1766074728412-z9uh3crmeq_1771104806068.png";
import iconBrainstorm from "@assets/1766075896100-1xpzjavo3zp_1771104806070.png";
import iconJudging from "@assets/1766075915149-17u14y426ct_1771104806071.png";
import iconAwards from "@assets/1766075923312-x72i061dred_1771104806072.png";
import trackDeepDive from "@assets/1766076080209-uwwk1aofcx_1771104806072.png";
import trackSmartSync from "@assets/1766076089511-jk65h1t9fr_1771104806073.png";
import trackFunInSun from "@assets/1766076098776-h8l65wyb4rg_1771104806073.png";

const TRACK_LOGOS: Record<string, string> = {
  "navigate the ai depths": trackDeepDive,
  "where ideas make waves": trackSmartSync,
  "stay cool with code": trackFunInSun,
  "ai acceleration": trackDeepDive,
  "connected systems": trackSmartSync,
  "just for fun": trackFunInSun,
  "deep dive": trackDeepDive,
  "smart sync": trackSmartSync,
  "fun in the sun": trackFunInSun,
};

function getTrackLogo(track: any): string | null {
  const taglineKey = (track.tagline || "").toLowerCase().trim();
  const nameKey = (track.name || "").toLowerCase().trim();
  return TRACK_LOGOS[taglineKey] || TRACK_LOGOS[nameKey] || null;
}

function diceBearUrl(name: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
}

function HeroSection({ user, hackathon }: { user: any; hackathon: any }) {
  const roleLabel = user?.isAdmin ? "Admin Dashboard" : user?.isJudge ? "Judge Dashboard" : null;
  const greeting = user?.isJudge
    ? `Welcome, Judge ${user.name.split(" ")[0]}!`
    : user?.isAdmin
    ? `Welcome back, ${user.name.split(" ")[0]}`
    : hackathon?.name || "Off the Grid";
  const subtitle = user?.isJudge
    ? "Review submitted ideas and provide your expert evaluation."
    : user?.isAdmin
    ? "Manage your hackathon event, teams, and participants."
    : hackathon?.description || "Unleash your creativity and build the future of social good technology.";

  return (
    <div className="relative rounded-2xl overflow-hidden mb-8" data-testid="hero-section">
      <img
        src={heroBanner}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />
      <div className="relative z-10 p-8 text-white">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1">
            {roleLabel && (
              <Badge variant="secondary" className="mb-3 bg-white/20 text-white border-white/20" data-testid="badge-role-dashboard">
                {user?.isJudge && <Gavel className="h-3 w-3 mr-1" />}
                {user?.isAdmin && <Settings className="h-3 w-3 mr-1" />}
                {roleLabel}
              </Badge>
            )}
            <h1 className="text-3xl md:text-4xl font-bold font-display mb-3" data-testid="text-hero-title">
              {greeting}
            </h1>
            <p className="text-white/80 text-lg max-w-2xl mb-6">{subtitle}</p>
            <div className="flex items-center gap-3 flex-wrap">
              {!user?.isJudge && (
                <Link href="/spark">
                  <Button className="bg-white/20 text-white border-white/20 gap-2 backdrop-blur-sm" variant="outline" data-testid="button-hero-spark">
                    <Sparkles className="h-4 w-4" /> Spark an Idea
                  </Button>
                </Link>
              )}
              {user?.isJudge && (
                <Link href="/ideas">
                  <Button className="bg-white/20 text-white border-white/20 gap-2 backdrop-blur-sm" variant="outline" data-testid="button-hero-review">
                    <Gavel className="h-4 w-4" /> Start Reviewing
                  </Button>
                </Link>
              )}
              {user?.isAdmin && (
                <Link href="/admin">
                  <Button className="bg-white/20 text-white border-white/20 gap-2 backdrop-blur-sm" variant="outline" data-testid="button-hero-settings">
                    <Settings className="h-4 w-4" /> Event Settings
                  </Button>
                </Link>
              )}
              {hackathon?.submissionDeadline && (
                <Badge variant="outline" className="bg-white/10 text-white border-white/20" data-testid="badge-deadline">
                  <Calendar className="h-3 w-3 mr-1" />
                  Due {format(new Date(hackathon.submissionDeadline), "MMM d, yyyy")}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LandingPage({ hackathon, tracks }: { hackathon: any; tracks: any[] }) {
  const features = [
    { title: "Brainstorm Ideas", desc: "Use Spark AI to generate innovative hackathon concepts and collaborate with teammates.", img: iconBrainstorm },
    { title: "Expert Judging", desc: "Ideas are evaluated by industry experts across multiple criteria for fair scoring.", img: iconJudging },
    { title: "Win Awards", desc: "Top ideas earn recognition and prizes across multiple award categories.", img: iconAwards },
  ];

  return (
    <div className="animate-fade-in" data-testid="landing-page">
      <div className="relative rounded-2xl overflow-hidden mb-12" data-testid="hero-section">
        <img
          src={heroBanner}
          alt="Off the Grid Virtual Hackathon"
          className="w-full h-auto object-cover"
          data-testid="img-hero-banner"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="absolute inset-0 flex items-center">
          <div className="p-8 md:p-12 max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold font-display text-white mb-4" data-testid="text-hero-title">
              {hackathon?.name || "Off the Grid"}
            </h1>
            <p className="text-lg text-white/80 mb-8 max-w-xl">
              {hackathon?.description || "Unleash your creativity and build the future of social good technology."}
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              <Link href="/auth?tab=register">
                <Button size="lg" className="bg-gradient-primary text-white" data-testid="button-get-started">Get Started</Button>
              </Link>
              <Link href="/faq">
                <Button size="lg" variant="outline" className="gap-2 bg-white/10 text-white border-white/30 backdrop-blur-sm" data-testid="button-learn-more">
                  Learn More <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-12" data-testid="features-section">
        <h2 className="text-2xl font-bold font-display text-center mb-8">How It Works</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="text-center" data-testid={`card-feature-${f.title.toLowerCase().replace(/\s+/g, "-")}`}>
              <CardContent className="p-6">
                <img src={f.img} alt={f.title} className="h-20 w-20 mx-auto mb-4 object-contain" />
                <h3 className="font-display font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {tracks && tracks.length > 0 && (
        <div className="mb-12" data-testid="tracks-landing-section">
          <h2 className="text-2xl font-bold font-display text-center mb-8">Challenge Tracks</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {tracks.map((track) => {
              const logo = getTrackLogo(track);
              return (
                <Card key={track.id} className="hover-card text-center" data-testid={`card-track-${track.id}`}>
                  <CardContent className="p-6">
                    {logo ? (
                      <img src={logo} alt={track.name} className="h-24 w-24 mx-auto mb-4 object-contain" data-testid={`img-track-${track.id}`} />
                    ) : (
                      <div className="h-24 w-24 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Target className="h-10 w-10 text-primary" />
                      </div>
                    )}
                    <h3 className="font-display font-bold text-lg">{track.name}</h3>
                    {track.tagline && <p className="text-sm text-primary mt-1">{track.tagline}</p>}
                    {track.description && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{track.description}</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <div className="text-center py-12 rounded-2xl bg-gradient-accent mb-8" data-testid="cta-section">
        <h2 className="text-2xl font-bold font-display mb-3">Ready to Innovate?</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Join your colleagues in building creative solutions for social good.
        </p>
        <Link href="/auth?tab=register">
          <Button size="lg" className="bg-gradient-primary text-white" data-testid="button-cta-signup">
            Sign Up Now
          </Button>
        </Link>
      </div>
    </div>
  );
}

function ParticipantStats({ ideas, teams, people }: { ideas: any[]; teams: any[]; people: any[] }) {
  const stats = [
    { label: "My Ideas", value: ideas?.length || 0, icon: Lightbulb, color: "bg-primary/10 text-primary" },
    { label: "My Teams", value: teams?.filter((t: any) => t.members?.length > 0).length || 0, icon: Users, color: "bg-success/10 text-success" },
    { label: "Total Teams", value: teams?.length || 0, icon: Target, color: "bg-warning/10 text-warning" },
    { label: "Participants", value: people?.length || 0, icon: TrendingUp, color: "bg-info/10 text-info" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8" data-testid="stats-grid">
      {stats.map((s) => (
        <Card key={s.label} data-testid={`stat-card-${s.label.toLowerCase().replace(/\s+/g, "-")}`}>
          <CardContent className="p-5 relative">
            <s.icon className={`h-10 w-10 absolute top-4 right-4 opacity-20 ${s.color.split(" ")[1]}`} />
            <div className="text-3xl font-bold font-display">{s.value}</div>
            <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdminStats({ ideas, teams, people }: { ideas: any[]; teams: any[]; people: any[] }) {
  const submitted = ideas?.filter((i: any) => i.status === "submitted").length || 0;
  const totalVotes = ideas?.reduce((sum: number, i: any) => sum + (i.voteCount || 0), 0) || 0;
  const stats = [
    { label: "Participants", value: people?.length || 0, color: "text-primary" },
    { label: "Teams", value: teams?.length || 0, color: "text-info" },
    { label: "All Ideas", value: ideas?.length || 0, color: "text-warning" },
    { label: "Submitted", value: submitted, color: "text-success" },
    { label: "Total Votes", value: totalVotes, color: "text-muted-foreground" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8" data-testid="admin-stats-grid">
      {stats.map((s) => (
        <Card key={s.label}>
          <CardContent className="p-5 text-center">
            <div className={`text-3xl font-bold font-display ${s.color}`}>{s.value}</div>
            <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function QuickActions({ isAdmin }: { isAdmin?: boolean }) {
  const actions = isAdmin
    ? [
        { label: "Event Settings", href: "/admin", icon: Settings },
        { label: "Manage Users", href: "/admin?tab=users", icon: Users },
        { label: "Judging Setup", href: "/admin?tab=criteria", icon: Gavel },
        { label: "Declare Winners", href: "/admin?tab=winners", icon: Trophy },
      ]
    : [
        { label: "Spark an Idea", href: "/spark", icon: Sparkles },
        { label: "Submit New Idea", href: "/ideas/new", icon: Lightbulb },
        { label: "Browse Teams", href: "/teams", icon: Users },
        { label: "View All Ideas", href: "/ideas", icon: Trophy },
      ];

  return (
    <Card data-testid="quick-actions-card">
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actions.map((a) => (
          <Link key={a.href} href={a.href}>
            <Button variant="outline" className="w-full justify-between gap-2" data-testid={`button-action-${a.label.toLowerCase().replace(/\s+/g, "-")}`}>
              <span className="flex items-center gap-2">
                <a.icon className="h-4 w-4" />
                {a.label}
              </span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

function EventTimeline({ hackathon }: { hackathon: any }) {
  const milestones = hackathon?.milestones || [];
  const now = new Date();

  return (
    <Card data-testid="event-timeline-card">
      <CardHeader>
        <CardTitle className="text-lg">Event Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        {milestones.length === 0 ? (
          <p className="text-sm text-muted-foreground">No milestones configured yet.</p>
        ) : (
          <div className="space-y-4">
            {milestones.map((m: any, i: number) => {
              const date = new Date(m.date);
              const isPast = date < now;
              const isHighlight = !isPast && m.label?.toLowerCase().includes("submission");
              return (
                <div key={i} className="flex items-start gap-3" data-testid={`milestone-${i}`}>
                  <div className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${
                    isPast ? "bg-success" : isHighlight ? "bg-warning animate-pulse" : "bg-muted"
                  }`} />
                  <div>
                    <p className="text-sm font-medium">{m.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(date, "MMM d, yyyy h:mm a")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {hackathon?.submissionDeadline && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-start gap-3" data-testid="milestone-deadline">
              <div className="w-3 h-3 rounded-full mt-1.5 shrink-0 bg-warning animate-pulse" />
              <div>
                <p className="text-sm font-medium">Submission Deadline</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(hackathon.submissionDeadline), "MMM d, yyyy h:mm a")}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TracksSection({ tracks }: { tracks: any[] }) {
  if (!tracks || tracks.length === 0) return null;
  return (
    <div className="mb-8" data-testid="tracks-section">
      <h2 className="text-xl font-bold font-display mb-4">Challenge Tracks</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tracks.map((track) => {
          const logo = getTrackLogo(track);
          return (
            <Card key={track.id} className="hover-card" data-testid={`card-track-${track.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {logo ? (
                    <img src={logo} alt={track.name} className="h-14 w-14 object-contain shrink-0 rounded-lg" data-testid={`img-track-${track.id}`} />
                  ) : (
                    <div className="h-14 w-14 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Target className="h-7 w-7" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold">{track.name}</h3>
                    {track.tagline && <p className="text-xs text-primary">{track.tagline}</p>}
                    {track.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{track.description}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function JudgeCriteriaSection() {
  const { data: criteria } = useQuery<any[]>({ queryKey: ["/api/criteria"] });
  if (!criteria || criteria.length === 0) return null;
  return (
    <div className="mb-8" data-testid="criteria-section">
      <h2 className="text-xl font-bold font-display mb-4">Judging Criteria</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {criteria.map((c) => (
          <Card key={c.id} className="border-warning/20" data-testid={`card-criterion-${c.id}`}>
            <CardContent className="p-4">
              <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center mb-3">
                <Award className="h-5 w-5 text-warning" />
              </div>
              <h3 className="font-semibold text-sm">{c.name}</h3>
              {c.description && (
                <p className="text-xs text-muted-foreground mt-1">{c.description}</p>
              )}
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge variant="outline" className="text-xs">Max: {c.maxScore}</Badge>
                {c.weight && <Badge variant="outline" className="text-xs">Weight: {c.weight}x</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AwardsSection() {
  const { data: awards } = useQuery<any[]>({ queryKey: ["/api/awards"] });
  if (!awards || awards.length === 0) return null;
  return (
    <div className="mb-8" data-testid="awards-section">
      <h2 className="text-xl font-bold font-display mb-4">Awards & Prizes</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {awards.map((a) => (
          <Card key={a.id} className="border-success/20" data-testid={`card-award-${a.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <img src={iconAwards} alt="" className="h-10 w-10 object-contain shrink-0" />
                <div>
                  <h3 className="font-semibold text-sm">{a.name}</h3>
                  {a.prize && <p className="text-xs text-success mt-0.5">{a.prize}</p>}
                  {a.description && <p className="text-xs text-muted-foreground mt-1">{a.description}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TrendingIdeas({ ideas }: { ideas: any[] }) {
  const recent = ideas?.slice(0, 6) || [];
  if (recent.length === 0) return null;
  return (
    <div className="mb-8" data-testid="trending-ideas">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold font-display">Trending Ideas</h2>
        <Link href="/ideas">
          <Button variant="ghost" size="sm" className="gap-1" data-testid="button-view-all-ideas">
            View All <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {recent.map((idea) => (
          <Link key={idea.id} href={`/ideas/${idea.id}`}>
            <Card className="hover-card cursor-pointer h-full" data-testid={`card-idea-${idea.id}`}>
              <CardContent className="p-4">
                <h3 className="font-semibold line-clamp-2 mb-2">{idea.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{idea.description}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{idea.author?.name}</span>
                  <Badge variant="outline" className="text-xs">{idea.voteCount || 0} votes</Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { hackathon, isLoading } = useHackathon();
  const { data: tracks } = useTracks();
  const { data: ideas } = useIdeas({});
  const { data: teams } = useTeams();
  const { data: people } = useQuery<any[]>({ queryKey: ["/api/people"] });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20" data-testid="loading-indicator">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <LandingPage hackathon={hackathon} tracks={tracks || []} />;
  }

  return (
    <div className="animate-fade-in" data-testid="dashboard-page">
      <HeroSection user={user} hackathon={hackathon} />

      {user.isAdmin ? (
        <AdminStats ideas={ideas || []} teams={teams || []} people={people || []} />
      ) : (
        <ParticipantStats ideas={ideas || []} teams={teams || []} people={people || []} />
      )}

      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <QuickActions isAdmin={user.isAdmin || false} />
        <EventTimeline hackathon={hackathon} />
      </div>

      <TracksSection tracks={tracks || []} />
      <JudgeCriteriaSection />
      <AwardsSection />
      <TrendingIdeas ideas={ideas || []} />
    </div>
  );
}
