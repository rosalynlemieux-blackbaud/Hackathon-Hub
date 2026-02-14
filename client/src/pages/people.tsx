import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Search, Users, Crown, Scale, MapPin, Briefcase, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface PersonProfile {
  department?: string | null;
  location?: string | null;
  skills?: string[] | null;
  interests?: string[] | null;
  jobTitle?: string | null;
  organization?: string | null;
}

interface Person {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  isAdmin: boolean | null;
  isJudge: boolean | null;
  profile: PersonProfile | null;
}

type RoleFilter = "all" | "admin" | "judge" | "participant";

export default function PeoplePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  const { data: people, isLoading } = useQuery<Person[]>({
    queryKey: ["/api/people"],
  });

  const filtered = people?.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.profile?.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.profile?.skills?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.profile?.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "admin" && p.isAdmin) ||
      (roleFilter === "judge" && p.isJudge) ||
      (roleFilter === "participant" && !p.isAdmin && !p.isJudge);

    return matchesSearch && matchesRole;
  });

  const roleFilters: { label: string; value: RoleFilter }[] = [
    { label: "All", value: "all" },
    { label: "Admins", value: "admin" },
    { label: "Judges", value: "judge" },
    { label: "Participants", value: "participant" },
  ];

  return (
    <div className="container max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display" data-testid="text-people-title">People</h1>
        <p className="text-muted-foreground mt-1">
          Browse participants, judges, and organizers.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-people-search"
            placeholder="Search by name, skill, department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {roleFilters.map((rf) => (
            <Button
              key={rf.value}
              variant={roleFilter === rf.value ? "default" : "outline"}
              size="sm"
              data-testid={`button-filter-${rf.value}`}
              onClick={() => setRoleFilter(rf.value)}
              className="toggle-elevate"
            >
              {rf.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filtered && filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((person, index) => (
            <motion.div
              key={person.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Card data-testid={`card-person-${person.id}`} className="hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-12 w-12 border border-border">
                      <AvatarImage
                        src={
                          person.avatarUrl ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${person.name}`
                        }
                      />
                      <AvatarFallback>{person.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" data-testid={`text-person-name-${person.id}`}>
                        {person.name}
                      </p>
                      {person.profile?.jobTitle && (
                        <p className="text-sm text-muted-foreground truncate flex items-center gap-1">
                          <Briefcase className="h-3 w-3 shrink-0" />
                          {person.profile.jobTitle}
                        </p>
                      )}
                      {person.profile?.location && (
                        <p className="text-sm text-muted-foreground truncate flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {person.profile.location}
                        </p>
                      )}
                      {!person.profile?.jobTitle && !person.profile?.location && (
                        <p className="text-sm text-muted-foreground truncate">{person.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1 flex-wrap">
                    {person.isAdmin && (
                      <Badge variant="default" data-testid={`badge-admin-${person.id}`}>
                        <Crown className="h-3 w-3 mr-1" />Admin
                      </Badge>
                    )}
                    {person.isJudge && (
                      <Badge variant="secondary" data-testid={`badge-judge-${person.id}`}>
                        <Scale className="h-3 w-3 mr-1" />Judge
                      </Badge>
                    )}
                    {!person.isAdmin && !person.isJudge && (
                      <Badge variant="outline" data-testid={`badge-participant-${person.id}`}>
                        <Users className="h-3 w-3 mr-1" />Participant
                      </Badge>
                    )}
                  </div>

                  {person.profile?.skills && person.profile.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {person.profile.skills.slice(0, 5).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {person.profile.skills.length > 5 && (
                        <Badge variant="outline" className="text-xs">
                          +{person.profile.skills.length - 5}
                        </Badge>
                      )}
                    </div>
                  )}

                  {person.profile?.department && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {person.profile.department}
                      {person.profile.organization ? ` · ${person.profile.organization}` : ""}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/20 rounded-md border border-dashed">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-lg" data-testid="text-no-people">
            {searchQuery || roleFilter !== "all"
              ? "No people match your search."
              : "No participants yet."}
          </p>
        </div>
      )}
    </div>
  );
}
