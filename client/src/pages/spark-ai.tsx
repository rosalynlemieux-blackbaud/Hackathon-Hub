import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function SparkAI() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm Spark. Describe a problem you want to solve, and I'll help you brainstorm a hackathon idea!" }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [proposal, setProposal] = useState<{title: string, description: string} | null>(null);

  const sparkMutation = useMutation({
    mutationFn: async (msgs: Message[]) => {
      const res = await fetch(api.ai.spark.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: msgs.map(m => ({ role: m.role, content: m.content })) }),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to get response");
      return res.json() as Promise<{ message: string, ideaProposal?: { title: string, description: string } }>;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: "assistant", content: data.message }]);
      if (data.ideaProposal) {
        setProposal(data.ideaProposal);
      }
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsgs = [...messages, { role: "user" as const, content: input }];
    setMessages(newMsgs);
    setInput("");
    sparkMutation.mutate(newMsgs);
  };

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-64px)] flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-yellow-100 rounded-lg">
          <Sparkles className="w-6 h-6 text-yellow-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold font-display">Spark AI</h1>
          <p className="text-muted-foreground text-sm">Brainstorming Assistant</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden bg-muted/10 border-muted-foreground/20 shadow-lg">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "assistant" && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarFallback className="bg-yellow-100 text-yellow-700">AI</AvatarFallback>
                  </Avatar>
                )}
                <div className={`p-3 rounded-2xl max-w-[80%] text-sm leading-relaxed ${
                  m.role === "user" 
                    ? "bg-primary text-primary-foreground rounded-br-none" 
                    : "bg-background border shadow-sm rounded-bl-none"
                }`}>
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_p]:my-1 [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm [&_code]:text-xs [&_pre]:text-xs [&_pre]:bg-muted [&_pre]:p-2 [&_pre]:rounded-md">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    m.content
                  )}
                </div>
                {m.role === "user" && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarFallback>Me</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {sparkMutation.isPending && (
              <div className="flex gap-3 justify-start">
                 <Avatar className="h-8 w-8 border">
                    <AvatarFallback className="bg-yellow-100 text-yellow-700">AI</AvatarFallback>
                  </Avatar>
                  <div className="bg-background border shadow-sm p-3 rounded-2xl rounded-bl-none flex items-center">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {proposal && (
          <div className="p-4 bg-yellow-50 border-t border-yellow-200 flex items-center justify-between">
            <div className="text-sm">
              <span className="font-semibold text-yellow-800">Ready to build?</span>
              <p className="text-yellow-700 truncate max-w-md">{proposal.title}</p>
            </div>
            <Link href={`/ideas/new?title=${encodeURIComponent(proposal.title)}&desc=${encodeURIComponent(proposal.description)}`}>
              <Button size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-white">
                Create Idea Draft
              </Button>
            </Link>
          </div>
        )}

        <div className="p-4 bg-background border-t">
          <form 
            className="flex gap-2"
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          >
            <Input 
              placeholder="E.g. I want to help non-profits manage volunteers..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={sparkMutation.isPending || !input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
