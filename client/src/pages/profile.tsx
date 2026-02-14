import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useLocation } from "wouter";
import { Loader2, X, Plus, Moon, Sun, Check, ExternalLink, Building2, MapPin, Briefcase, Phone } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import authLogo from "@assets/1766075907147-by9d299twl9_1771104806071.png";

const AVATAR_STYLES = [
  { id: "initials", label: "Initials" },
  { id: "bottts", label: "Robots" },
  { id: "adventurer", label: "Adventurer" },
  { id: "avataaars", label: "Avataaars" },
  { id: "big-ears", label: "Big Ears" },
  { id: "lorelei", label: "Lorelei" },
  { id: "micah", label: "Micah" },
  { id: "miniavs", label: "Mini" },
  { id: "open-peeps", label: "Open Peeps" },
  { id: "pixel-art", label: "Pixel Art" },
  { id: "thumbs", label: "Thumbs" },
  { id: "shapes", label: "Shapes" },
];

function getDiceBearUrl(style: string, seed: string) {
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}`;
}

interface ProfileFormValues {
  name: string;
  department: string;
  location: string;
  jobTitle: string;
  organization: string;
  phone: string;
}

export default function ProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();

  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("initials");
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  const form = useForm<ProfileFormValues>({
    defaultValues: {
      name: "",
      department: "",
      location: "",
      jobTitle: "",
      organization: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        name: data.user.name || "",
        department: data.profile?.department || "",
        location: data.profile?.location || "",
        jobTitle: data.profile?.jobTitle || "",
        organization: data.profile?.organization || "",
        phone: data.profile?.phone || "",
      });
      setSkills(data.profile?.skills || []);
      setInterests(data.profile?.interests || []);

      const currentAvatar = data.user.avatarUrl || "";
      const styleMatch = currentAvatar.match(/dicebear\.com\/7\.x\/([^/]+)\//);
      if (styleMatch) {
        setSelectedStyle(styleMatch[1]);
      }
    }
  }, [data, form]);

  if (authLoading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" data-testid="loading-profile">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    setLocation("/auth");
    return null;
  }

  const addSkills = () => {
    const newSkills = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !skills.includes(s));
    if (newSkills.length > 0) {
      setSkills((prev) => [...prev, ...newSkills]);
    }
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const addInterests = () => {
    const newInterests = interestInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !interests.includes(s));
    if (newInterests.length > 0) {
      setInterests((prev) => [...prev, ...newInterests]);
    }
    setInterestInput("");
  };

  const removeInterest = (interest: string) => {
    setInterests((prev) => prev.filter((i) => i !== interest));
  };

  const displayName = form.watch("name") || data?.user.name || "";
  const avatarUrl = getDiceBearUrl(selectedStyle, displayName);

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile.mutate({
      name: values.name,
      avatarUrl,
      department: values.department,
      location: values.location,
      jobTitle: values.jobTitle,
      organization: values.organization,
      phone: values.phone,
      skills,
      interests,
    });
  };

  const toggleDarkMode = () => {
    const newDark = !dark;
    setDark(newDark);
    document.documentElement.classList.toggle("dark", newDark);
    localStorage.setItem("theme", newDark ? "dark" : "light");
  };

  const bbLinked = data?.user.blackbaudLinked;
  const profile = data?.profile;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold font-display mb-8" data-testid="text-profile-heading">
        My Profile
      </h1>

      <Card className="mb-6">
        <CardContent className="flex items-center gap-4 pt-6">
          <Avatar className="h-16 w-16" data-testid="img-avatar">
            <AvatarImage src={data?.user.avatarUrl || avatarUrl} alt={displayName} />
            <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-semibold" data-testid="text-user-name">{displayName}</p>
            <p className="text-sm text-muted-foreground" data-testid="text-user-email">{data?.user.email}</p>
            <div className="flex items-center gap-1 mt-1 flex-wrap">
              {user.isAdmin && <Badge variant="default" data-testid="badge-admin">Admin</Badge>}
              {user.isJudge && <Badge variant="secondary" data-testid="badge-judge">Judge</Badge>}
              {!user.isAdmin && !user.isJudge && <Badge variant="outline" data-testid="badge-participant">Participant</Badge>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Choose Your Avatar</CardTitle>
          <CardDescription>Pick an avatar style. Your avatar updates when you save your profile.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3" data-testid="avatar-picker">
            {AVATAR_STYLES.map((style) => {
              const styleUrl = getDiceBearUrl(style.id, displayName);
              const isSelected = selectedStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`relative flex flex-col items-center gap-1.5 p-2 rounded-md border transition-colors ${
                    isSelected ? "border-primary bg-primary/5" : "border-transparent hover-elevate"
                  }`}
                  data-testid={`button-avatar-${style.id}`}
                >
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={styleUrl} alt={style.label} />
                    <AvatarFallback>{style.label.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground truncate w-full text-center">{style.label}</span>
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 h-5 w-5 bg-primary rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <img src={authLogo} alt="Blackbaud" className="h-5 w-5 object-contain" />
            Blackbaud Account
          </CardTitle>
          <CardDescription>
            {bbLinked ? "Your Blackbaud account is linked." : "Link your Blackbaud account for single sign-on."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {bbLinked ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20" data-testid="badge-bb-linked">
                  <Check className="h-3 w-3 mr-1" /> Linked
                </Badge>
                {data?.user.blackbaudId && (
                  <span className="text-xs text-muted-foreground" data-testid="text-bb-id">ID: {data.user.blackbaudId.slice(0, 8)}...</span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profile?.firstName && (
                  <div className="flex items-center gap-2 text-sm" data-testid="text-bb-name">
                    <Briefcase className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{profile.firstName} {profile.lastName}</span>
                  </div>
                )}
                {profile?.environmentName && (
                  <div className="flex items-center gap-2 text-sm" data-testid="text-bb-env">
                    <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{profile.environmentName}</span>
                  </div>
                )}
                {profile?.legalEntityName && (
                  <div className="flex items-center gap-2 text-sm" data-testid="text-bb-entity">
                    <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{profile.legalEntityName}</span>
                  </div>
                )}
                {profile?.environmentId && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="text-bb-env-id">
                    <span className="text-xs">Env ID: {profile.environmentId.slice(0, 12)}...</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground mb-4">Connect your Blackbaud account for enhanced features and single sign-on.</p>
              <a href="/api/auth/blackbaud/start?origin=/profile">
                <Button variant="outline" className="gap-2" data-testid="button-link-blackbaud">
                  <img src={authLogo} alt="" className="h-4 w-4 object-contain" />
                  Link Blackbaud Account
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between" data-testid="pref-dark-mode">
            <div className="flex items-center gap-3">
              {dark ? <Moon className="h-5 w-5 text-muted-foreground" /> : <Sun className="h-5 w-5 text-muted-foreground" />}
              <div>
                <Label className="text-sm font-medium">Dark Mode</Label>
                <p className="text-xs text-muted-foreground">Switch between light and dark themes</p>
              </div>
            </div>
            <Switch
              checked={dark}
              onCheckedChange={toggleDarkMode}
              data-testid="switch-dark-mode"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input data-testid="input-name" placeholder="Your name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Input data-testid="input-department" placeholder="Department" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input data-testid="input-location" placeholder="Location" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="jobTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input data-testid="input-job-title" placeholder="Job Title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="organization"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Organization</FormLabel>
                      <FormControl>
                        <Input data-testid="input-organization" placeholder="Organization" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input data-testid="input-phone" placeholder="Phone number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <div>
                <Label className="text-sm font-medium mb-2 block">Skills</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="gap-1" data-testid={`badge-skill-${skill}`}>
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        data-testid={`button-remove-skill-${skill}`}
                        className="ml-1 rounded-full"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    data-testid="input-skills"
                    placeholder="Add skills (comma-separated)"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkills();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" size="icon" onClick={addSkills} data-testid="button-add-skills">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Interests</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {interests.map((interest) => (
                    <Badge key={interest} variant="secondary" className="gap-1" data-testid={`badge-interest-${interest}`}>
                      {interest}
                      <button
                        type="button"
                        onClick={() => removeInterest(interest)}
                        data-testid={`button-remove-interest-${interest}`}
                        className="ml-1 rounded-full"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    data-testid="input-interests"
                    placeholder="Add interests (comma-separated)"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addInterests();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" size="icon" onClick={addInterests} data-testid="button-add-interests">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-primary"
                disabled={updateProfile.isPending}
                data-testid="button-save-profile"
              >
                {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Profile
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
