import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useHackathon, useTracks, useCreateTrack } from "@/hooks/use-hackathon";
import { useToast } from "@/hooks/use-toast";
import type { User, Track, Award, JudgingCriteria } from "@shared/schema";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Layers, Award as AwardIcon, Users, Trash2, Plus, Edit, Shield, Crown, Loader2, Scale, Trophy, BarChart3, CheckCircle2, XCircle, FileText, Gavel, Calendar, GripVertical } from "lucide-react";

function GeneralSettingsTab() {
  const { hackathon, isLoading, updateHackathon, isUpdating } = useHackathon();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      registrationOpen: true,
      submissionDeadline: "",
      judgingStart: "",
      judgingEnd: "",
    },
  });

  useEffect(() => {
    if (hackathon) {
      form.reset({
        name: hackathon.name || "",
        description: hackathon.description || "",
        registrationOpen: hackathon.registrationOpen ?? true,
        submissionDeadline: hackathon.submissionDeadline ? new Date(hackathon.submissionDeadline).toISOString().slice(0, 16) : "",
        judgingStart: hackathon.judgingStart ? new Date(hackathon.judgingStart).toISOString().slice(0, 16) : "",
        judgingEnd: hackathon.judgingEnd ? new Date(hackathon.judgingEnd).toISOString().slice(0, 16) : "",
      });
    }
  }, [hackathon]);

  const onSubmit = (data: any) => {
    updateHackathon({
      ...data,
      submissionDeadline: data.submissionDeadline ? new Date(data.submissionDeadline).toISOString() : null,
      judgingStart: data.judgingStart ? new Date(data.judgingStart).toISOString() : null,
      judgingEnd: data.judgingEnd ? new Date(data.judgingEnd).toISOString() : null,
    });
  };

  const { data: milestonesList, isLoading: milestonesLoading } = useQuery<any[]>({
    queryKey: ["/api/milestones"],
  });

  const createMilestoneMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/milestones", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/milestones"] });
      toast({ title: "Milestone created" });
    },
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiRequest("PUT", `/api/milestones/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/milestones"] });
      toast({ title: "Milestone updated" });
    },
  });

  const deleteMilestoneMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/milestones/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/milestones"] });
      toast({ title: "Milestone deleted" });
    },
  });

  const addMilestone = () => {
    createMilestoneMutation.mutate({
      title: "New Milestone",
      date: new Date().toISOString(),
      description: "",
      isCompleted: false,
      sortOrder: (milestonesList?.length || 0) + 1,
    });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hackathon Name</FormLabel>
                  <FormControl>
                    <Input data-testid="input-hackathon-name" {...field} />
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
                    <Textarea data-testid="input-hackathon-description" className="min-h-[100px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="registrationOpen"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormLabel>Registration Open</FormLabel>
                  <FormControl>
                    <Switch data-testid="switch-registration-open" checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="submissionDeadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Submission Deadline</FormLabel>
                  <FormControl>
                    <Input data-testid="input-submission-deadline" type="datetime-local" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="judgingStart"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judging Start</FormLabel>
                  <FormControl>
                    <Input data-testid="input-judging-start" type="datetime-local" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="judgingEnd"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judging End</FormLabel>
                  <FormControl>
                    <Input data-testid="input-judging-end" type="datetime-local" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2"><Calendar className="h-4 w-4" />Milestones</CardTitle>
            <Button type="button" variant="outline" size="sm" data-testid="button-add-milestone" onClick={addMilestone} disabled={createMilestoneMutation.isPending}>
              {createMilestoneMutation.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Plus className="h-4 w-4 mr-1" />} Add Milestone
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {milestonesLoading ? (
              <div className="flex items-center justify-center p-4"><Loader2 className="h-5 w-5 animate-spin" /></div>
            ) : milestonesList && milestonesList.length > 0 ? (
              milestonesList.map((milestone: any) => (
                <div key={milestone.id} data-testid={`milestone-item-${milestone.id}`} className="flex flex-col gap-2 border rounded-md p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Switch
                        data-testid={`switch-milestone-completed-${milestone.id}`}
                        checked={milestone.isCompleted}
                        onCheckedChange={(checked) => updateMilestoneMutation.mutate({ id: milestone.id, data: { isCompleted: checked } })}
                      />
                      <Input
                        data-testid={`input-milestone-title-${milestone.id}`}
                        defaultValue={milestone.title}
                        className="font-medium"
                        onBlur={(e) => {
                          if (e.target.value !== milestone.title) {
                            updateMilestoneMutation.mutate({ id: milestone.id, data: { title: e.target.value } });
                          }
                        }}
                      />
                    </div>
                    <Button type="button" variant="ghost" size="icon" data-testid={`button-delete-milestone-${milestone.id}`} onClick={() => deleteMilestoneMutation.mutate(milestone.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <Input
                      data-testid={`input-milestone-date-${milestone.id}`}
                      type="datetime-local"
                      defaultValue={milestone.date ? new Date(milestone.date).toISOString().slice(0, 16) : ""}
                      onBlur={(e) => {
                        if (e.target.value) {
                          updateMilestoneMutation.mutate({ id: milestone.id, data: { date: new Date(e.target.value).toISOString() } });
                        }
                      }}
                    />
                    <Input
                      data-testid={`input-milestone-description-${milestone.id}`}
                      placeholder="Description"
                      defaultValue={milestone.description || ""}
                      onBlur={(e) => {
                        if (e.target.value !== (milestone.description || "")) {
                          updateMilestoneMutation.mutate({ id: milestone.id, data: { description: e.target.value } });
                        }
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No milestones yet.</p>
            )}
          </CardContent>
        </Card>

        <Button type="submit" data-testid="button-save-settings" disabled={isUpdating} className="w-full">
          {isUpdating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Save Settings
        </Button>
      </form>
    </Form>
  );
}

function TracksTab() {
  const { data: tracks, isLoading } = useTracks();
  const createTrack = useCreateTrack();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hackathon } = useHackathon();
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);

  const form = useForm({
    defaultValues: { name: "", description: "", icon: "" },
  });

  const editForm = useForm({
    defaultValues: { name: "", description: "", icon: "" },
  });

  useEffect(() => {
    if (editingTrack) {
      editForm.reset({
        name: editingTrack.name || "",
        description: editingTrack.description || "",
        icon: editingTrack.icon || "",
      });
    }
  }, [editingTrack]);

  const onAdd = (data: any) => {
    createTrack.mutate({ ...data, hackathonId: hackathon?.id || 1 }, {
      onSuccess: () => {
        form.reset();
        toast({ title: "Track created" });
      },
    });
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/tracks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tracks"] });
      toast({ title: "Track deleted" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiRequest("PUT", `/api/tracks/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tracks"] });
      setEditingTrack(null);
      toast({ title: "Track updated" });
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Track</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAdd)} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input data-testid="input-track-name" placeholder="Track name" {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Input data-testid="input-track-description" placeholder="Description" {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="icon" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icon Name</FormLabel>
                    <FormControl><Input data-testid="input-track-icon" placeholder="e.g. Zap" {...field} /></FormControl>
                  </FormItem>
                )} />
              </div>
              <Button type="submit" data-testid="button-add-track" disabled={createTrack.isPending}>
                {createTrack.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Plus className="h-4 w-4 mr-1" /> Add Track
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Tracks</CardTitle>
        </CardHeader>
        <CardContent>
          {tracks && tracks.length > 0 ? (
            <div className="space-y-3">
              {tracks.map((track: Track) => (
                <div key={track.id} data-testid={`track-item-${track.id}`} className="flex items-center justify-between gap-2 border rounded-md p-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{track.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{track.description}</p>
                  </div>
                  {track.icon && <Badge variant="secondary">{track.icon}</Badge>}
                  <div className="flex items-center gap-1">
                    <Dialog open={editingTrack?.id === track.id} onOpenChange={(open) => { if (!open) setEditingTrack(null); }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-edit-track-${track.id}`} onClick={() => setEditingTrack(track)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Edit Track</DialogTitle></DialogHeader>
                        <Form {...editForm}>
                          <form onSubmit={editForm.handleSubmit((data) => updateMutation.mutate({ id: track.id, data }))} className="space-y-4">
                            <FormField control={editForm.control} name="name" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl><Input data-testid="input-edit-track-name" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="description" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl><Input data-testid="input-edit-track-description" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="icon" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Icon</FormLabel>
                                <FormControl><Input data-testid="input-edit-track-icon" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <Button type="submit" data-testid="button-save-track" disabled={updateMutation.isPending} className="w-full">
                              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                              Save Changes
                            </Button>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-track-${track.id}`} onClick={() => deleteMutation.mutate(track.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No tracks yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CriteriaTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hackathon } = useHackathon();
  const [editingCriterion, setEditingCriterion] = useState<JudgingCriteria | null>(null);

  const { data: criteria, isLoading } = useQuery<JudgingCriteria[]>({
    queryKey: ["/api/criteria"],
  });

  const form = useForm({
    defaultValues: { name: "", description: "", weight: 1, maxScore: 10 },
  });

  const editForm = useForm({
    defaultValues: { name: "", description: "", weight: 1, maxScore: 10 },
  });

  useEffect(() => {
    if (editingCriterion) {
      editForm.reset({
        name: editingCriterion.name || "",
        description: editingCriterion.description || "",
        weight: editingCriterion.weight ?? 1,
        maxScore: editingCriterion.maxScore ?? 10,
      });
    }
  }, [editingCriterion]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/criteria", { ...data, hackathonId: hackathon?.id || 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/criteria"] });
      form.reset();
      toast({ title: "Criterion created" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiRequest("PUT", `/api/criteria/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/criteria"] });
      setEditingCriterion(null);
      toast({ title: "Criterion updated" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/criteria/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/criteria"] });
      toast({ title: "Criterion deleted" });
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Criterion</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input data-testid="input-criterion-name" placeholder="Criterion name" {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Input data-testid="input-criterion-description" placeholder="Description" {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="weight" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight</FormLabel>
                    <FormControl><Input data-testid="input-criterion-weight" type="number" min={1} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="maxScore" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Score</FormLabel>
                    <FormControl><Input data-testid="input-criterion-max-score" type="number" min={1} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl>
                  </FormItem>
                )} />
              </div>
              <Button type="submit" data-testid="button-add-criterion" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Plus className="h-4 w-4 mr-1" /> Add Criterion
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Criteria</CardTitle>
        </CardHeader>
        <CardContent>
          {criteria && criteria.length > 0 ? (
            <div className="space-y-3">
              {criteria.map((c: JudgingCriteria) => (
                <div key={c.id} data-testid={`criterion-item-${c.id}`} className="flex items-center justify-between gap-2 border rounded-md p-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{c.description}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" data-testid={`badge-criterion-weight-${c.id}`}>Weight: {c.weight}</Badge>
                    <Badge variant="secondary" data-testid={`badge-criterion-score-${c.id}`}>Max: {c.maxScore}</Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Dialog open={editingCriterion?.id === c.id} onOpenChange={(open) => { if (!open) setEditingCriterion(null); }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-edit-criterion-${c.id}`} onClick={() => setEditingCriterion(c)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Edit Criterion</DialogTitle></DialogHeader>
                        <Form {...editForm}>
                          <form onSubmit={editForm.handleSubmit((data) => updateMutation.mutate({ id: c.id, data }))} className="space-y-4">
                            <FormField control={editForm.control} name="name" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl><Input data-testid="input-edit-criterion-name" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="description" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl><Input data-testid="input-edit-criterion-description" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="weight" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Weight</FormLabel>
                                <FormControl><Input data-testid="input-edit-criterion-weight" type="number" min={1} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="maxScore" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Max Score</FormLabel>
                                <FormControl><Input data-testid="input-edit-criterion-max-score" type="number" min={1} {...field} onChange={(e) => field.onChange(Number(e.target.value))} /></FormControl>
                              </FormItem>
                            )} />
                            <Button type="submit" data-testid="button-save-criterion" disabled={updateMutation.isPending} className="w-full">
                              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                              Save Changes
                            </Button>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-criterion-${c.id}`} onClick={() => deleteMutation.mutate(c.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No criteria yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AwardsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hackathon } = useHackathon();
  const [editingAward, setEditingAward] = useState<Award | null>(null);

  const { data: awardsList, isLoading } = useQuery<Award[]>({
    queryKey: ["/api/awards"],
  });

  const form = useForm({
    defaultValues: { name: "", description: "", prize: "" },
  });

  const editForm = useForm({
    defaultValues: { name: "", description: "", prize: "" },
  });

  useEffect(() => {
    if (editingAward) {
      editForm.reset({
        name: editingAward.name || "",
        description: editingAward.description || "",
        prize: editingAward.prize || "",
      });
    }
  }, [editingAward]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/awards", { ...data, hackathonId: hackathon?.id || 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/awards"] });
      form.reset();
      toast({ title: "Award created" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiRequest("PUT", `/api/awards/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/awards"] });
      setEditingAward(null);
      toast({ title: "Award updated" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/awards/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/awards"] });
      toast({ title: "Award deleted" });
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Award</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input data-testid="input-award-name" placeholder="Award name" {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Input data-testid="input-award-description" placeholder="Description" {...field} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="prize" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prize</FormLabel>
                    <FormControl><Input data-testid="input-award-prize" placeholder="e.g. $500" {...field} /></FormControl>
                  </FormItem>
                )} />
              </div>
              <Button type="submit" data-testid="button-add-award" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Plus className="h-4 w-4 mr-1" /> Add Award
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Awards</CardTitle>
        </CardHeader>
        <CardContent>
          {awardsList && awardsList.length > 0 ? (
            <div className="space-y-3">
              {awardsList.map((award: Award) => (
                <div key={award.id} data-testid={`award-item-${award.id}`} className="flex items-center justify-between gap-2 border rounded-md p-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{award.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{award.description}</p>
                  </div>
                  {award.prize && <Badge variant="secondary" data-testid={`badge-award-prize-${award.id}`}>{award.prize}</Badge>}
                  <div className="flex items-center gap-1">
                    <Dialog open={editingAward?.id === award.id} onOpenChange={(open) => { if (!open) setEditingAward(null); }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-edit-award-${award.id}`} onClick={() => setEditingAward(award)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Edit Award</DialogTitle></DialogHeader>
                        <Form {...editForm}>
                          <form onSubmit={editForm.handleSubmit((data) => updateMutation.mutate({ id: award.id, data }))} className="space-y-4">
                            <FormField control={editForm.control} name="name" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl><Input data-testid="input-edit-award-name" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="description" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl><Input data-testid="input-edit-award-description" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <FormField control={editForm.control} name="prize" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Prize</FormLabel>
                                <FormControl><Input data-testid="input-edit-award-prize" {...field} /></FormControl>
                              </FormItem>
                            )} />
                            <Button type="submit" data-testid="button-save-award" disabled={updateMutation.isPending} className="w-full">
                              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                              Save Changes
                            </Button>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-award-${award.id}`} onClick={() => deleteMutation.mutate(award.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No awards yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UsersTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: usersList, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<User> }) => {
      await apiRequest("PUT", `/api/admin/users/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Users</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usersList && usersList.length > 0 ? usersList.map((u: User) => (
              <TableRow key={u.id} data-testid={`user-row-${u.id}`}>
                <TableCell data-testid={`text-user-name-${u.id}`} className="font-medium">{u.name}</TableCell>
                <TableCell data-testid={`text-user-email-${u.id}`}>{u.email}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 flex-wrap">
                    {u.isAdmin && <Badge variant="default" data-testid={`badge-admin-${u.id}`}><Crown className="h-3 w-3 mr-1" />Admin</Badge>}
                    {u.isJudge && <Badge variant="secondary" data-testid={`badge-judge-${u.id}`}><Scale className="h-3 w-3 mr-1" />Judge</Badge>}
                    {u.isBanned && <Badge variant="destructive" data-testid={`badge-banned-${u.id}`}>Banned</Badge>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid={`button-toggle-admin-${u.id}`}
                      disabled={updateUserMutation.isPending}
                      onClick={() => updateUserMutation.mutate({ id: u.id, data: { isAdmin: !u.isAdmin } })}
                    >
                      <Shield className="h-3 w-3 mr-1" />
                      {u.isAdmin ? "Remove Admin" : "Make Admin"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid={`button-toggle-judge-${u.id}`}
                      disabled={updateUserMutation.isPending}
                      onClick={() => updateUserMutation.mutate({ id: u.id, data: { isJudge: !u.isJudge } })}
                    >
                      <Scale className="h-3 w-3 mr-1" />
                      {u.isJudge ? "Remove Judge" : "Make Judge"}
                    </Button>
                    <Button
                      variant={u.isBanned ? "default" : "destructive"}
                      size="sm"
                      data-testid={`button-toggle-ban-${u.id}`}
                      disabled={updateUserMutation.isPending}
                      onClick={() => updateUserMutation.mutate({ id: u.id, data: { isBanned: !u.isBanned } })}
                    >
                      {u.isBanned ? "Unban" : "Ban"}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-4">No users found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function ContentTab() {
  const { hackathon, isLoading, updateHackathon, isUpdating } = useHackathon();
  const [rules, setRules] = useState("");
  const [terms, setTerms] = useState("");
  const [swagInfo, setSwagInfo] = useState("");
  const [faqItems, setFaqItems] = useState<{ question: string; answer: string }[]>([]);

  useEffect(() => {
    if (hackathon) {
      setRules(hackathon.rules || "");
      setTerms(hackathon.terms || "");
      setSwagInfo(hackathon.swagInfo || "");
      setFaqItems(hackathon.faq || []);
    }
  }, [hackathon]);

  const addFaqItem = () => {
    setFaqItems([...faqItems, { question: "", answer: "" }]);
  };

  const removeFaqItem = (index: number) => {
    setFaqItems(faqItems.filter((_, i) => i !== index));
  };

  const updateFaqItem = (index: number, field: "question" | "answer", value: string) => {
    const updated = [...faqItems];
    updated[index] = { ...updated[index], [field]: value };
    setFaqItems(updated);
  };

  const handleSave = () => {
    updateHackathon({ rules, terms, faq: faqItems, swagInfo });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Rules</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            data-testid="input-content-rules"
            className="min-h-[120px] font-mono"
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder="Hackathon rules (Markdown supported)"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Terms & Conditions</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            data-testid="input-content-terms"
            className="min-h-[120px] font-mono"
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            placeholder="Terms and conditions"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>FAQ</CardTitle>
          <Button type="button" variant="outline" size="sm" data-testid="button-add-faq" onClick={addFaqItem}>
            <Plus className="h-4 w-4 mr-1" /> Add Question
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {faqItems.map((item, index) => (
            <div key={index} className="flex flex-col gap-2 border rounded-md p-3">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs text-muted-foreground">Question {index + 1}</Label>
                <Button type="button" variant="ghost" size="icon" data-testid={`button-remove-faq-${index}`} onClick={() => removeFaqItem(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <Input
                data-testid={`input-faq-question-${index}`}
                placeholder="Question"
                value={item.question}
                onChange={(e) => updateFaqItem(index, "question", e.target.value)}
              />
              <Textarea
                data-testid={`input-faq-answer-${index}`}
                placeholder="Answer"
                value={item.answer}
                onChange={(e) => updateFaqItem(index, "answer", e.target.value)}
              />
            </div>
          ))}
          {faqItems.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No FAQ items yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Swag Info</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            data-testid="input-content-swag-info"
            className="min-h-[120px] font-mono"
            value={swagInfo}
            onChange={(e) => setSwagInfo(e.target.value)}
            placeholder="Swag information (HTML supported)"
          />
        </CardContent>
      </Card>

      <Button data-testid="button-save-content" disabled={isUpdating} className="w-full" onClick={handleSave}>
        {isUpdating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        Save Content
      </Button>
    </div>
  );
}

function JudgesTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedIdeaId, setSelectedIdeaId] = useState("");
  const [selectedJudgeId, setSelectedJudgeId] = useState("");

  const { data: assignments, isLoading: assignmentsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/assignments"],
  });

  const { data: allIdeas, isLoading: ideasLoading } = useQuery<any[]>({
    queryKey: ["/api/ideas"],
  });

  const { data: allUsers, isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
  });

  const assignMutation = useMutation({
    mutationFn: async ({ ideaId, judgeId }: { ideaId: number; judgeId: number }) => {
      await apiRequest("POST", "/api/admin/assignments", { ideaId, judgeId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/assignments"] });
      setSelectedIdeaId("");
      setSelectedJudgeId("");
      toast({ title: "Judge assigned" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const unassignMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/assignments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/assignments"] });
      toast({ title: "Judge unassigned" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const submittedIdeas = allIdeas?.filter((i: any) => i.status === "submitted") || [];
  const judges = allUsers?.filter((u: any) => u.isJudge) || [];

  const isLoading = assignmentsLoading || ideasLoading || usersLoading;

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Gavel className="h-4 w-4" />Assign Judge</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-end gap-4">
            <div className="flex-1 w-full">
              <Label className="text-sm mb-1 block">Idea</Label>
              <Select value={selectedIdeaId} onValueChange={setSelectedIdeaId}>
                <SelectTrigger data-testid="select-assign-idea">
                  <SelectValue placeholder="Select an idea" />
                </SelectTrigger>
                <SelectContent>
                  {submittedIdeas.map((idea: any) => (
                    <SelectItem key={idea.id} value={String(idea.id)} data-testid={`select-idea-option-${idea.id}`}>
                      {idea.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 w-full">
              <Label className="text-sm mb-1 block">Judge</Label>
              <Select value={selectedJudgeId} onValueChange={setSelectedJudgeId}>
                <SelectTrigger data-testid="select-assign-judge">
                  <SelectValue placeholder="Select a judge" />
                </SelectTrigger>
                <SelectContent>
                  {judges.map((judge: any) => (
                    <SelectItem key={judge.id} value={String(judge.id)} data-testid={`select-judge-option-${judge.id}`}>
                      {judge.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              data-testid="button-assign-judge"
              disabled={!selectedIdeaId || !selectedJudgeId || assignMutation.isPending}
              onClick={() => assignMutation.mutate({ ideaId: Number(selectedIdeaId), judgeId: Number(selectedJudgeId) })}
            >
              {assignMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Assign
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Idea</TableHead>
                <TableHead>Judge</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments && assignments.length > 0 ? assignments.map((assignment: any) => (
                <TableRow key={assignment.id} data-testid={`assignment-row-${assignment.id}`}>
                  <TableCell data-testid={`text-assignment-idea-${assignment.id}`}>{assignment.idea?.title}</TableCell>
                  <TableCell data-testid={`text-assignment-judge-${assignment.id}`}>{assignment.judge?.name}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid={`button-unassign-${assignment.id}`}
                      disabled={unassignMutation.isPending}
                      onClick={() => unassignMutation.mutate(assignment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground py-4">No assignments yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function WinnersTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: awardsList, isLoading: awardsLoading } = useQuery<Award[]>({
    queryKey: ["/api/awards"],
  });

  const { data: allIdeas, isLoading: ideasLoading } = useQuery<any[]>({
    queryKey: ["/api/ideas"],
  });

  const setWinnerMutation = useMutation({
    mutationFn: async ({ awardId, ideaId }: { awardId: number; ideaId: number }) => {
      await apiRequest("POST", "/api/admin/winners", { awardId, ideaId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/winners"] });
      toast({ title: "Winner declared" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const unsetWinnerMutation = useMutation({
    mutationFn: async (ideaId: number) => {
      await apiRequest("DELETE", "/api/admin/winners", { ideaId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ideas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/winners"] });
      toast({ title: "Winner removed" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  if (awardsLoading || ideasLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  const submittedIdeas = allIdeas?.filter((i: any) => i.status === "submitted") || [];
  const winnerIdeas = allIdeas?.filter((i: any) => i.status === "winner") || [];

  const getWinnerForAward = (awardId: number) => winnerIdeas.find((i: any) => i.winnerAwardId === awardId);
  const getCandidatesForAward = (awardId: number) => submittedIdeas.filter((i: any) => !i.winnerAwardId || i.winnerAwardId !== awardId);

  return (
    <div className="space-y-6">
      {(!awardsList || awardsList.length === 0) ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Create awards first in the Awards tab before declaring winners.</p>
          </CardContent>
        </Card>
      ) : (
        awardsList.map((award) => {
          const currentWinner = getWinnerForAward(award.id);
          const candidates = getCandidatesForAward(award.id);
          return (
            <Card key={award.id}>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    {award.name}
                  </CardTitle>
                  {award.prize && <p className="text-sm text-muted-foreground mt-1">{award.prize}</p>}
                </div>
              </CardHeader>
              <CardContent>
                {currentWinner ? (
                  <div data-testid={`winner-item-${currentWinner.id}`} className="flex items-center justify-between gap-2 border rounded-md p-3 bg-yellow-500/5">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{currentWinner.title}</p>
                      <p className="text-sm text-muted-foreground truncate">by {currentWinner.author?.name}</p>
                    </div>
                    <Badge variant="default" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Winner
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid={`button-remove-winner-${currentWinner.id}`}
                      disabled={unsetWinnerMutation.isPending}
                      onClick={() => unsetWinnerMutation.mutate(currentWinner.id)}
                    >
                      <XCircle className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Select a winner from submitted ideas:</Label>
                    {candidates.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-2">No submitted ideas available.</p>
                    ) : (
                      <div className="space-y-2">
                        {candidates.map((idea: any) => (
                          <div key={idea.id} data-testid={`award-${award.id}-idea-${idea.id}`} className="flex items-center justify-between gap-2 border rounded-md p-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{idea.title}</p>
                              <p className="text-xs text-muted-foreground">by {idea.author?.name}</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`button-set-winner-${award.id}-${idea.id}`}
                              disabled={setWinnerMutation.isPending}
                              onClick={() => setWinnerMutation.mutate({ awardId: award.id, ideaId: idea.id })}
                            >
                              <Trophy className="h-3 w-3 mr-1" /> Declare Winner
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}

function AnalyticsTab() {
  const { data: analytics, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/analytics"],
  });

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  if (!analytics) {
    return <p className="text-sm text-muted-foreground text-center py-4">No data available.</p>;
  }

  const summaryStats = [
    { label: "Total Users", value: analytics.totalUsers, color: "text-primary" },
    { label: "Total Ideas", value: analytics.totalIdeas, color: "text-info" },
    { label: "Total Teams", value: analytics.totalTeams, color: "text-success" },
    { label: "Team Members", value: analytics.totalMembers, color: "text-warning" },
    { label: "Total Ratings", value: analytics.totalRatings, color: "text-muted-foreground" },
    { label: "Total Votes", value: analytics.totalVotes, color: "text-primary" },
    { label: "Judges", value: analytics.judges, color: "text-warning" },
    { label: "Admins", value: analytics.admins, color: "text-success" },
  ];

  const statusEntries = Object.entries(analytics.ideasByStatus || {}) as [string, number][];
  const trackEntries = Object.entries(analytics.ideasByTrack || {}) as [string, number][];

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    submitted: "bg-primary/10 text-primary",
    winner: "bg-yellow-500/10 text-yellow-600",
    archived: "bg-destructive/10 text-destructive",
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="analytics-summary">
        {summaryStats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ideas by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {statusEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No ideas yet.</p>
            ) : (
              <div className="space-y-3">
                {statusEntries.map(([status, count]) => {
                  const total = analytics.totalIdeas || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={status} data-testid={`analytics-status-${status}`}>
                      <div className="flex items-center justify-between mb-1">
                        <Badge className={statusColors[status] || "bg-muted text-muted-foreground"}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Badge>
                        <span className="text-sm font-medium">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ideas by Track</CardTitle>
          </CardHeader>
          <CardContent>
            {trackEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No ideas yet.</p>
            ) : (
              <div className="space-y-3">
                {trackEntries.map(([track, count]) => {
                  const total = analytics.totalIdeas || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={track} data-testid={`analytics-track-${track}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{track}</span>
                        <span className="text-sm text-muted-foreground">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-success/60 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  const getTabFromUrl = () => {
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const raw = params.get("tab") || "settings";
    return raw === "general" ? "settings" : raw;
  };

  const [activeTab, setActiveTab] = useState(getTabFromUrl);

  useEffect(() => {
    setActiveTab(getTabFromUrl());
  }, [location]);

  useEffect(() => {
    const onPopState = () => setActiveTab(getTabFromUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const newUrl = value === "settings" ? "/admin" : `/admin?tab=${value}`;
    window.history.pushState(null, "", newUrl);
  };

  useEffect(() => {
    if (!isLoading && (!user || !user.isAdmin)) {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!user || !user.isAdmin) {
    return null;
  }

  return (
    <div className="max-w-5xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-display" data-testid="text-admin-title">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage hackathon settings, tracks, criteria, awards, and users.</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} data-testid="admin-tabs">
        <TabsList className="mb-6 flex-wrap" data-testid="admin-tabs-list">
          <TabsTrigger value="settings" data-testid="tab-settings"><Settings className="h-4 w-4 mr-1" />General</TabsTrigger>
          <TabsTrigger value="content" data-testid="tab-content"><FileText className="h-4 w-4 mr-1" />Content</TabsTrigger>
          <TabsTrigger value="tracks" data-testid="tab-tracks"><Layers className="h-4 w-4 mr-1" />Tracks</TabsTrigger>
          <TabsTrigger value="criteria" data-testid="tab-criteria"><Scale className="h-4 w-4 mr-1" />Criteria</TabsTrigger>
          <TabsTrigger value="awards" data-testid="tab-awards"><AwardIcon className="h-4 w-4 mr-1" />Awards</TabsTrigger>
          <TabsTrigger value="judges" data-testid="tab-judges"><Gavel className="h-4 w-4 mr-1" />Judges</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users"><Users className="h-4 w-4 mr-1" />Users</TabsTrigger>
          <TabsTrigger value="winners" data-testid="tab-winners"><Trophy className="h-4 w-4 mr-1" />Winners</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics"><BarChart3 className="h-4 w-4 mr-1" />Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="settings"><GeneralSettingsTab /></TabsContent>
        <TabsContent value="content"><ContentTab /></TabsContent>
        <TabsContent value="tracks"><TracksTab /></TabsContent>
        <TabsContent value="criteria"><CriteriaTab /></TabsContent>
        <TabsContent value="awards"><AwardsTab /></TabsContent>
        <TabsContent value="judges"><JudgesTab /></TabsContent>
        <TabsContent value="users"><UsersTab /></TabsContent>
        <TabsContent value="winners"><WinnersTab /></TabsContent>
        <TabsContent value="analytics"><AnalyticsTab /></TabsContent>
      </Tabs>
    </div>
  );
}
