import { useIdeas } from "@/hooks/use-ideas";
import { useTracks } from "@/hooks/use-hackathon";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Plus, ThumbsUp, MessageSquare } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function IdeasList() {
  const [search, setSearch] = useState("");
  const [trackId, setTrackId] = useState<string>("all");
  
  const { data: ideas, isLoading } = useIdeas({ 
    search, 
    trackId: trackId === "all" ? undefined : trackId 
  });
  const { data: tracks } = useTracks();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">Idea Gallery</h1>
          <p className="text-muted-foreground mt-1">Browse and vote on innovative solutions.</p>
        </div>
        <Link href="/ideas/new">
          <Button className="bg-gradient-primary">
            <Plus className="w-4 h-4 mr-2" />
            Submit New Idea
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 bg-card p-4 rounded-xl border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search ideas..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full md:w-48">
          <Select value={trackId} onValueChange={setTrackId}>
            <SelectTrigger>
              <SelectValue placeholder="All Tracks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tracks</SelectItem>
              {tracks?.map(t => (
                <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-64 bg-muted/20 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : ideas?.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed">
          <p className="text-muted-foreground text-lg">No ideas found. Be the first to submit one!</p>
          <Link href="/ideas/new">
            <Button variant="ghost" className="mt-2">Start an idea</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas?.map((idea) => (
            <motion.div
              key={idea.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Link href={`/ideas/${idea.id}`}>
                <Card className="hover-card h-full flex flex-col cursor-pointer bg-card/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-4">
                      <Badge variant="outline" className="mb-2 w-fit">
                        {tracks?.find(t => t.id === idea.trackId)?.name || "General"}
                      </Badge>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        {idea.status}
                      </span>
                    </div>
                    <CardTitle className="line-clamp-2">{idea.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                      {idea.description}
                    </p>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={idea.author.avatarUrl || undefined} />
                        <AvatarFallback>{idea.author.name[0]}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">{idea.author.name}</span>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t pt-4 text-sm text-muted-foreground flex justify-between">
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="w-4 h-4" />
                      <span>{idea.voteCount}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>Details</span>
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
