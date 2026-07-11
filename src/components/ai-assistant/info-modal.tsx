"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Logo } from "./logo";
import {
  GraduationCap,
  MapPin,
  Users,
  Award,
  MessageSquare,
  Send,
  Paperclip,
  Mic,
  Image as ImageIcon,
  Download,
  Maximize2,
  Sparkles,
  Lightbulb,
  BookOpen,
  ExternalLink,
  Shield,
} from "lucide-react";

interface InfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "about" | "howto";
}

export function InfoModal({ open, onOpenChange, type }: InfoModalProps) {
  const isAbout = type === "about";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0 max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-xl flex items-center gap-2">
            {isAbout ? (
              <>
                <Sparkles className="w-5 h-5 text-primary" />
                About Bano Qabil AI
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5 text-primary" />
                How to Use Bano Qabil AI
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {isAbout
              ? "Learn about Pakistan's largest free IT & AI training program and your AI assistant."
              : "A quick guide to get the most out of your Bano Qabil AI assistant."}
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto bq-scroll px-6 py-5">
          {isAbout ? <AboutContent /> : <HowToContent />}
        </div>

        <div className="border-t px-6 py-3 flex items-center justify-between bg-card/50">
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            Alkhidmat Foundation Pakistan Initiative
          </p>
          <button
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-secondary transition-colors"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AboutContent() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="flex flex-col items-center text-center py-2">
        <Logo size={72} tile withAiBadge />
        <h2 className="text-2xl font-bold mt-3">Bano Qabil AI</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your AI guide to free IT &amp; AI education in Pakistan
        </p>
      </div>

      {/* Description */}
      <div className="rounded-xl bg-secondary/50 p-4 text-sm leading-relaxed text-foreground">
        <p>
          Bano Qabil AI is the official AI assistant for{" "}
          <strong>Alkhidmat Bano Qabil</strong> - Pakistan&apos;s largest free
          IT &amp; AI training program for youth. This assistant helps you
          explore courses, understand the admission process, find campuses,
          and learn tech skills directly through conversation.
        </p>
      </div>

      {/* Impact stats */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Bano Qabil Impact
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            icon={<Users className="w-5 h-5" />}
            value="1.5M+"
            label="Students"
          />
          <StatCard
            icon={<GraduationCap className="w-5 h-5" />}
            value="175"
            label="Campuses"
          />
          <StatCard
            icon={<Award className="w-5 h-5" />}
            value="100K+"
            label="Graduates"
          />
          <StatCard
            icon={<MapPin className="w-5 h-5" />}
            value="65"
            label="Districts"
          />
        </div>
      </div>

      {/* What this assistant does */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          What This Assistant Does
        </h3>
        <ul className="space-y-2.5">
          <Feature
            icon={<BookOpen className="w-4 h-4" />}
            title="Course Information"
            desc="Get details about all 40+ courses across national, Karachi, and Islamabad portals."
          />
          <Feature
            icon={<GraduationCap className="w-4 h-4" />}
            title="Admission Guidance"
            desc="Step-by-step walkthrough of the 8-step admission process."
          />
          <Feature
            icon={<MapPin className="w-4 h-4" />}
            title="Campus Locator"
            desc="Find the nearest campus based on your city and region."
          />
          <Feature
            icon={<Sparkles className="w-4 h-4" />}
            title="Tech Teaching"
            desc="Learn programming, web dev, AI, and more with diagrams and code examples."
          />
          <Feature
            icon={<MessageSquare className="w-4 h-4" />}
            title="Career Advice"
            desc="Get freelancing tips, career roadmaps, and motivation from your AI mentor."
          />
        </ul>
      </div>

      {/* Official portals */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Official Portals
        </h3>
        <div className="space-y-2">
          <PortalLink
            href="https://banoqabil.org"
            name="banoqabil.org"
            desc="National program - Alkhidmat Foundation Pakistan"
          />
          <PortalLink
            href="https://banoqabil.pk"
            name="banoqabil.pk"
            desc="Karachi chapter - 29 professional courses"
          />
          <PortalLink
            href="https://banoqabilisb.pk"
            name="banoqabilisb.pk"
            desc="Islamabad chapter - Alkhidmat Foundation Islamabad"
          />
        </div>
      </div>

      {/* Leadership */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Leadership
        </h3>
        <div className="rounded-xl border border-border p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Patron-in-Chief</span>
            <span className="font-medium">Hafiz Naeem ur Rehman</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Chairman</span>
            <span className="font-medium">Mr. Naveed Ali Baig</span>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground pt-2">
        Urdu tagline: &quot;اپنی دنیا آپ پیدا کر&quot; - Create your own world
      </p>
    </div>
  );
}

function HowToContent() {
  return (
    <div className="space-y-6">
      {/* Quick start */}
      <div className="rounded-xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/15 p-4">
        <h3 className="font-semibold text-sm mb-1">Quick Start</h3>
        <p className="text-sm text-muted-foreground">
          Just type your question in the chat box below and press Enter. The AI
          will respond like a real mentor - no special commands needed!
        </p>
      </div>

      {/* Chat basics */}
      <Section title="Asking Questions" icon={<MessageSquare className="w-4 h-4" />}>
        <ul className="space-y-2 text-sm text-foreground">
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>
              <strong>Type your question</strong> in the input box at the
              bottom and press <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">Enter</kbd> to send.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>
              Use <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">Shift + Enter</kbd> for a new line without sending.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>
              You can ask in <strong>English, Urdu, or Roman Urdu</strong> - the AI understands all.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>
              Click any <strong>suggested prompt card</strong> on the welcome
              screen to start quickly.
            </span>
          </li>
        </ul>
      </Section>

      {/* Input features */}
      <Section title="Input Toolbar Features" icon={<Send className="w-4 h-4" />}>
        <div className="space-y-3">
          <ToolItem
            icon={<Sparkles className="w-4 h-4" />}
            name="New Chat (+)"
            desc="Start a fresh conversation."
          />
          <ToolItem
            icon={<Paperclip className="w-4 h-4" />}
            name="Attach File"
            desc="Upload documents, PDFs, or any file to share context with the AI."
          />
          <ToolItem
            icon={<ImageIcon className="w-4 h-4" />}
            name="Add Image"
            desc="Upload images - the AI can reference them in the conversation."
          />
          <ToolItem
            icon={<Mic className="w-4 h-4" />}
            name="Voice Input"
            desc="Click the mic, speak your question, and it will be transcribed automatically."
          />
        </div>
      </Section>

      {/* Diagrams */}
      <Section title="Diagrams & Visual Learning" icon={<BookOpen className="w-4 h-4" />}>
        <ul className="space-y-2 text-sm text-foreground">
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>Ask the AI to <strong>teach a concept</strong> and it will create colorful diagrams.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>
              Use the <Download className="w-3.5 h-3.5 inline" /> <strong>PNG</strong> or <strong>SVG</strong> button to download any diagram as an image.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>
              Click <Maximize2 className="w-3.5 h-3.5 inline" /> <strong>Open</strong> to view the diagram in fullscreen with zoom controls.
            </span>
          </li>
        </ul>
      </Section>

      {/* Sidebar */}
      <Section title="Managing Conversations" icon={<MessageSquare className="w-4 h-4" />}>
        <ul className="space-y-2 text-sm text-foreground">
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>All your conversations are saved in the <strong>sidebar</strong> (left side).</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span><strong>Hover</strong> over a chat to rename or delete it.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>Use the <strong>search bar</strong> to find old conversations.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary font-bold">•</span>
            <span>Click the collapse button to hide the sidebar for more space.</span>
          </li>
        </ul>
      </Section>

      {/* Example questions */}
      <Section title="Example Questions You Can Ask" icon={<Lightbulb className="w-4 h-4" />}>
        <div className="space-y-2">
          <ExamplePrompt text="What courses does Bano Qabil offer in Karachi?" />
          <ExamplePrompt text="Mujhe web development seekhni hai, kahan se shuru karu?" />
          <ExamplePrompt text="Explain how APIs work with a diagram" />
          <ExamplePrompt text="How do I register for Bano Qabil 5.0?" />
          <ExamplePrompt text="Mujhe Python sikhao, ek beginner hoon" />
          <ExamplePrompt text="Find a campus near me in Islamabad" />
        </div>
      </Section>

      {/* Tips */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
        <h4 className="text-sm font-semibold text-amber-900 mb-2 flex items-center gap-1.5">
          <Lightbulb className="w-4 h-4" />
          Pro Tips
        </h4>
        <ul className="space-y-1.5 text-sm text-amber-800">
          <li>• Be specific - &quot;Mujhe React hooks samjhao&quot; is better than &quot;React batao&quot;.</li>
          <li>• Ask for diagrams when learning visual concepts.</li>
          <li>• The AI knows all major tech topics, not just Bano Qabil courses.</li>
          <li>• If the AI makes a mistake, just ask it to clarify or correct.</li>
        </ul>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center">
      <div className="grid place-items-center w-10 h-10 rounded-lg bg-primary/10 text-primary mx-auto mb-2">
        {icon}
      </div>
      <p className="text-lg font-bold text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid place-items-center w-8 h-8 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
    </li>
  );
}

function PortalLink({
  href,
  name,
  desc,
}: {
  href: string;
  name: string;
  desc: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-border p-3 hover:bg-secondary/50 transition-colors group"
    >
      <span className="grid place-items-center w-9 h-9 rounded-lg bg-primary/10 text-primary shrink-0">
        <GraduationCap className="w-4 h-4" />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{name}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
    </a>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function ToolItem({
  icon,
  name,
  desc,
}: {
  icon: React.ReactNode;
  name: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid place-items-center w-8 h-8 rounded-lg bg-secondary text-foreground shrink-0 mt-0.5">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">{name}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function ExamplePrompt({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-secondary/50 border border-border px-3 py-2 text-sm text-foreground">
      <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
      <span>{text}</span>
    </div>
  );
}
