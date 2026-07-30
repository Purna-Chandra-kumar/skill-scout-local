import { createFileRoute } from "@tanstack/react-router";
import { Bot, Send, Sparkles } from "lucide-react";
import { useRef, useState, useEffect } from "react";

import { SectionHeader } from "@/components/dashboard/stat-card";
import { RequireRole } from "@/components/layout/require-role";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { estimate, type AssistantMessage } from "@/lib/assistant";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant — SkillLink AI" },
      {
        name: "description",
        content:
          "Estimate labour charges, material prices and service costs before you book a professional.",
      },
      { property: "og:title", content: "AI Assistant — SkillLink AI" },
      {
        property: "og:description",
        content: "Get instant cost estimates for plumbing, electrical, AC and more.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <RequireRole role="customer">
      <AssistantPage />
    </RequireRole>
  ),
});

const SUGGESTIONS = [
  "What is today's average plumbing service charge?",
  "What is the price of a 1-inch PVC pipe?",
  "What is the labour cost for electrical wiring?",
  "How much does AC servicing usually cost?",
];

function AssistantPage() {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I can estimate labour charges, material prices and total service costs before you book. Ask me about plumbing, electrical work, AC servicing, painting, carpentry and more.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, thinking]);

  function ask(question: string) {
    const text = question.trim();
    if (!text || thinking) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setDraft("");
    setThinking(true);
    // Mock reasoning delay — swap `estimate()` for a live pricing API or LLM later.
    setTimeout(() => {
      setMessages((m) => [...m, { role: "assistant", content: estimate(text) }]);
      setThinking(false);
    }, 550);
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <SectionHeader
        title="AI Assistant"
        description="Estimate service costs before you book a professional."
      />

      <div className="border-primary/20 bg-primary-soft text-primary mb-4 flex items-start gap-2 rounded-2xl border p-3 text-xs">
        <Sparkles className="mt-0.5 size-4 shrink-0" />
        <p>
          Estimates use SkillLink AI's local pricing model. Live market pricing and LLM-powered
          answers are coming in a future release.
        </p>
      </div>

      <div className="bg-card flex h-[560px] flex-col overflow-hidden rounded-3xl border">
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted rounded-bl-md",
                )}
              >
                {m.content}
              </div>
            </div>
          ))}
          {thinking && (
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <Bot className="size-4" /> Estimating…
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="text-muted-foreground hover:border-primary hover:text-primary rounded-full border px-3 py-1.5 text-[11px] font-medium transition"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about a price, e.g. “cost to install a ceiling fan”"
              className="rounded-full"
            />
            <Button type="submit" size="icon" className="rounded-full" aria-label="Send">
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
