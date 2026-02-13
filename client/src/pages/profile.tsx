import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useLocation } from "wouter";
import { Loader2, X, Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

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

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile.mutate({
      name: values.name,
      department: values.department,
      location: values.location,
      jobTitle: values.jobTitle,
      organization: values.organization,
      phone: values.phone,
      skills,
      interests,
    });
  };

  const displayName = form.watch("name") || data?.user.name || "";
  const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`;

  return (
    <div className="container max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-display mb-8" data-testid="text-profile-heading">
        My Profile
      </h1>

      <Card className="mb-6">
        <CardContent className="flex items-center gap-4 pt-6">
          <Avatar className="h-16 w-16" data-testid="img-avatar">
            <AvatarImage src={avatarUrl} alt={displayName} />
            <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-semibold" data-testid="text-user-name">{displayName}</p>
            <p className="text-sm text-muted-foreground" data-testid="text-user-email">{data?.user.email}</p>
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
