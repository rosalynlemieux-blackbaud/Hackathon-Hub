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
import { Settings, Layers, Award as AwardIcon, Users, Trash2, Plus, Edit, Shield, Crown, Loader2, Scale } from "lucide-react";

function GeneralSettingsTab() {
  const { hackathon, isLoading, updateHackathon, isUpdating } = useHackathon();
  const [faqItems, setFaqItems] = useState<{ question: string; answer: string }[]>([]);

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      registrationOpen: true,
      submissionDeadline: "",
      judgingStart: "",
      judgingEnd: "",
      rules: "",
      terms: "",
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
        rules: hackathon.rules || "",
        terms: hackathon.terms || "",
      });
      setFaqItems(hackathon.faq || []);
    }
  }, [hackathon]);

  const onSubmit = (data: any) => {
    updateHackathon({
      ...data,
      submissionDeadline: data.submissionDeadline ? new Date(data.submissionDeadline).toISOString() : null,
      judgingStart: data.judgingStart ? new Date(data.judgingStart).toISOString() : null,
      judgingEnd: data.judgingEnd ? new Date(data.judgingEnd).toISOString() : null,
      faq: faqItems,
    });
  };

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
          <CardHeader>
            <CardTitle>Rules & Terms</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="rules"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rules (Markdown)</FormLabel>
                  <FormControl>
                    <Textarea data-testid="input-rules" className="min-h-[120px] font-mono text-sm" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Terms & Conditions</FormLabel>
                  <FormControl>
                    <Textarea data-testid="input-terms" className="min-h-[120px] font-mono text-sm" {...field} />
                  </FormControl>
                </FormItem>
              )}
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

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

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
    <div className="container max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-display" data-testid="text-admin-title">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage hackathon settings, tracks, criteria, awards, and users.</p>
      </div>

      <Tabs defaultValue="settings" data-testid="admin-tabs">
        <TabsList className="mb-6 flex-wrap" data-testid="admin-tabs-list">
          <TabsTrigger value="settings" data-testid="tab-settings"><Settings className="h-4 w-4 mr-1" />General</TabsTrigger>
          <TabsTrigger value="tracks" data-testid="tab-tracks"><Layers className="h-4 w-4 mr-1" />Tracks</TabsTrigger>
          <TabsTrigger value="criteria" data-testid="tab-criteria"><Scale className="h-4 w-4 mr-1" />Criteria</TabsTrigger>
          <TabsTrigger value="awards" data-testid="tab-awards"><AwardIcon className="h-4 w-4 mr-1" />Awards</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users"><Users className="h-4 w-4 mr-1" />Users</TabsTrigger>
        </TabsList>

        <TabsContent value="settings"><GeneralSettingsTab /></TabsContent>
        <TabsContent value="tracks"><TracksTab /></TabsContent>
        <TabsContent value="criteria"><CriteriaTab /></TabsContent>
        <TabsContent value="awards"><AwardsTab /></TabsContent>
        <TabsContent value="users"><UsersTab /></TabsContent>
      </Tabs>
    </div>
  );
}
