"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

import { Button, EmptyState, ErrorText, PageHeader, Panel, ScrollList, inputClass } from "@/components/ui";
import { ChatMarkdown } from "@/components/ChatMarkdown";
import { ApiError, api } from "@/lib/api";
import type { Resume } from "@/lib/types";

type Message = { role: "user" | "assistant"; content: string };

const starterPrompts = [
  "Which career path fits my skills best?",
  "What should I learn in the next 90 days?",
  "How can I make my CV stronger?",
];

export default function CareerCoachPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void api.getCareerResumes().then((items) => {
      setResumes(items);
      const firstReady = items.find((item) => item.processing_status === "completed");
      if (firstReady) setResumeId(firstReady.id);
    }).catch((err) => setError(err instanceof ApiError ? err.message : "Could not load your CVs"));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(content: string) {
    const clean = content.trim();
    if (!clean || busy) return;
    const nextHistory = [...messages, { role: "user" as const, content: clean }];
    setMessages(nextHistory);
    setMessage(""); setBusy(true); setError(null);
    try {
      const result = await api.careerChat({ message: clean, resume_id: resumeId || undefined, history: messages });
      setMessages([...nextHistory, { role: "assistant", content: result.response }]);
    } catch (err) {
      setMessages(messages);
      setError(err instanceof ApiError ? err.message : "The career coach could not respond");
    } finally { setBusy(false); }
  }

  function onSubmit(event: FormEvent) { event.preventDefault(); void send(message); }

  function MessageBubble({ item }: { item: Message }) {
    const isUser = item.role === "user";
    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
        <div
          className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "bg-accent text-on-accent shadow-[var(--glow)]"
              : "border border-line bg-black/[0.02] text-text dark:bg-white/[0.04]"
          }`}
        >
          {isUser ? item.content : <ChatMarkdown content={item.content} />}
        </div>
      </div>
    );
  }

  return <div>
    <PageHeader title="Career coach" subtitle="Ask for practical, professional guidance on your next role, skills, CV, or job-search plan." />
    <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
      <Panel className="h-fit animate-fade-up">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">Private context</p>
        <h2 className="mt-2 text-lg font-semibold">Use your CV</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">Choose a CV so the coach can tailor advice to your experience. Your conversation stays private.</p>
        <select value={resumeId} onChange={(event) => setResumeId(event.target.value)} className={`${inputClass} mt-5`}>
          <option value="">No CV — general guidance</option>
          {resumes.filter((resume) => resume.processing_status === "completed").map((resume) => <option key={resume.id} value={resume.id}>{resume.original_filename}</option>)}
        </select>
        <div className="mt-6 border-t border-line pt-5"><p className="text-[11px] uppercase tracking-[0.16em] text-muted">Try asking</p><div className="mt-3 space-y-2">{starterPrompts.map((prompt) => <button key={prompt} type="button" onClick={() => void send(prompt)} disabled={busy} className="w-full rounded-xl border border-line bg-black/[0.02] px-3 py-2 text-left text-sm text-muted transition hover:border-accent/40 hover:text-text disabled:opacity-50 dark:bg-white/[0.03]">{prompt}</button>)}</div></div>
      </Panel>
      <Panel className="animate-fade-up stagger-2 flex max-h-[calc(100vh-13rem)] min-h-[420px] flex-col p-0">
        <div className="shrink-0 border-b border-line px-5 py-5 md:px-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-lg text-on-accent shadow-[var(--glow)]">✦</span><div><h2 className="font-semibold">HireFlow Career Coach</h2><p className="text-sm text-muted">Professional career recommendations, tailored to you</p></div></div></div>
        <ScrollList ref={scrollRef} className="min-h-0 flex-1 space-y-4 px-5 py-6 md:px-6">
          {!messages.length && !busy ? <EmptyState message="Start a conversation. Ask what career to pursue, which skills to build, or how to improve your CV." /> : messages.map((item, index) => <MessageBubble key={`${item.role}-${index}`} item={item} />)}
          {busy && <div className="flex justify-start"><div className="rounded-2xl border border-line bg-black/[0.02] px-4 py-3 text-sm text-muted dark:bg-white/[0.04]"><span className="inline-flex gap-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:150ms]" /><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:300ms]" /></span><span className="ml-2">Thinking through your next steps…</span></div></div>}
        </ScrollList>
        <div className="shrink-0 border-t border-line p-4 md:p-5"><ErrorText message={error} /><form onSubmit={onSubmit} className="mt-3 flex gap-2"><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask your career coach…" className={inputClass} disabled={busy} /><Button type="submit" disabled={busy || !message.trim()}>{busy ? "Thinking…" : "Send"}</Button></form></div>
      </Panel>
    </div>
  </div>;
}
