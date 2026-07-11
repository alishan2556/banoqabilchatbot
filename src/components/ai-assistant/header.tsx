"use client";

import { useState } from "react";
import {
  Plus,
  Share2,
  Bell,
  Settings,
  Menu,
  Lightbulb,
  Trash2,
  Info,
  LogOut,
  ChevronDown,
  GraduationCap,
  CalendarClock,
  Award,
  UserRound,
  Loader2,
  HelpCircle,
  Phone,
  Calendar,
  Briefcase,
  Images,
  Globe,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { useChatStore } from "@/lib/chat-store";
import { useAuthStore } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ProfileModal } from "./profile-modal";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NOTIFICATIONS = [
  {
    id: "n1",
    icon: GraduationCap,
    title: "BanoQabil 5.0 registrations are open",
    body: "Advanced AI-driven courses now available. Register before seats fill up.",
    time: "2h ago",
    tone: "primary" as const,
  },
  {
    id: "n2",
    icon: CalendarClock,
    title: "Aptitude test this Saturday",
    body: "Your Bano Qabil aptitude test is scheduled. Check your email for the admit card.",
    time: "1d ago",
    tone: "blue" as const,
  },
  {
    id: "n3",
    icon: Award,
    title: "Alibaba Cloud MoU signed",
    body: "New AI & Cloud training centres coming to Pakistan under Bano Qabil.",
    time: "3d ago",
    tone: "emerald" as const,
  },
];

export function Header() {
  const newConversation = useChatStore((s) => s.newConversation);
  const setSidebarOpen = useChatStore((s) => s.setSidebarOpen);
  const sidebarOpen = useChatStore((s) => s.sidebarOpen);
  const conversations = useChatStore((s) => s.conversations);
  const clearAll = useChatStore((s) => s.clearAll);
  const activeConversation = useChatStore((s) => s.activeConversation());
  const setSidebarSearch = useChatStore((s) => s.setSearchQuery);
  const authUser = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [notifRead, setNotifRead] = useState<Record<string, boolean>>({});
  const [signingOut, setSigningOut] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName = authUser?.displayName || "BQ Student";
  const displayEmail = authUser?.email || "";
  const initials = authUser?.initials || "U";

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast({ title: "Signed out", description: "See you soon at Bano Qabil!" });
    } catch {
      toast({
        title: "Sign out failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSigningOut(false);
    }
  };

  const handleShare = async () => {
    const text = activeConversation
      ? activeConversation.messages
          .map((m) => `${m.role === "user" ? "You" : "Bano Qabil AI"}: ${m.content}`)
          .join("\n\n")
      : "My Bano Qabil AI conversation";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Bano Qabil AI", text });
      } else {
        await navigator.clipboard.writeText(text);
        toast({
          title: "Conversation copied",
          description: "The full chat has been copied to your clipboard.",
        });
      }
    } catch {
      /* user cancelled share */
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSidebarSearch(query);
    // open sidebar on desktop so the filtered list is visible
    if (!sidebarOpen) useChatStore.getState().setSidebarOpen(true);
    if (query.trim()) {
      const matches = conversations.filter((c) =>
        (c.title + " " + c.messages.map((m) => m.content).join(" "))
          .toLowerCase()
          .includes(query.toLowerCase())
      ).length;
      toast({
        title: matches > 0 ? `${matches} match(es) found` : "No matches",
        description:
          matches > 0
            ? "Results are highlighted in the sidebar."
            : "Try a different keyword, or ask Bano Qabil AI below.",
      });
    }
  };

  const handleClearAll = () => {
    clearAll();
    newConversation();
    toast({
      title: "All chats cleared",
      description: "Your conversation history has been removed from this device.",
    });
  };

  const unreadCount = NOTIFICATIONS.filter((n) => !notifRead[n.id]).length;

  return (
    <header className="flex items-center gap-3 h-16 px-4 md:px-6 border-b border-border bg-card/60 backdrop-blur-xl">
      {/* Mobile menu */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden grid place-items-center w-9 h-9 rounded-lg hover:bg-secondary text-foreground"
        aria-label="Toggle sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Brand (mobile) */}
      <div className="md:hidden flex items-center gap-2">
        <Logo size={30} tile withAiBadge />
        <span className="font-bold text-sm">
          Bano Qabil <span className="text-primary">AI</span>
        </span>
      </div>

      {/* Desktop search */}
      <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md">
        <div className="relative w-full group">
          <Lightbulb className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-primary/70 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSidebarSearch(e.target.value);
            }}
            placeholder="Search chats or ask Bano Qabil AI…"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-secondary/70 text-sm text-foreground placeholder:text-muted-foreground outline-none border border-transparent focus:border-primary/40 focus:bg-card transition-all"
          />
        </div>
      </form>

      <div className="flex-1 md:hidden" />

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => newConversation()}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-primary/30 bg-primary/5 text-primary text-sm font-medium hover:bg-primary/10 transition-colors"
              >
                <Plus className="w-[18px] h-[18px]" />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Start a new chat</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-card text-foreground text-sm font-medium hover:bg-secondary transition-colors"
              >
                <Share2 className="w-[18px] h-[18px]" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Share this conversation</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Notifications"
              className="relative grid place-items-center w-9 h-9 rounded-lg text-foreground hover:bg-secondary transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-bold grid place-items-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <p className="text-sm font-semibold">Notifications</p>
              <button
                onClick={() =>
                  setNotifRead(Object.fromEntries(NOTIFICATIONS.map((n) => [n.id, true])))
                }
                className="text-[11px] text-primary hover:underline"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto bq-scroll">
              {NOTIFICATIONS.map((n) => {
                const read = notifRead[n.id];
                const Icon = n.icon;
                return (
                  <button
                    key={n.id}
                    onClick={() => setNotifRead((p) => ({ ...p, [n.id]: true }))}
                    className={cn(
                      "w-full flex gap-3 px-4 py-3 text-left hover:bg-secondary/60 transition-colors border-b last:border-0",
                      !read && "bg-primary/[0.04]"
                    )}
                  >
                    <span
                      className={cn(
                        "grid place-items-center w-9 h-9 rounded-lg shrink-0",
                        n.tone === "primary" && "bg-primary/10 text-primary",
                        n.tone === "blue" && "bg-sky-500/10 text-sky-600",
                        n.tone === "emerald" && "bg-emerald-500/10 text-emerald-600"
                      )}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-foreground truncate">
                          {n.title}
                        </span>
                        {!read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                        )}
                      </span>
                      <span className="block text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {n.body}
                      </span>
                      <span className="block text-[10px] text-muted-foreground/70 mt-1">
                        {n.time}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Settings */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Settings"
              className="grid place-items-center w-9 h-9 rounded-lg text-foreground hover:bg-secondary transition-colors"
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 max-h-[70vh] overflow-y-auto bq-scroll">
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Quick Links
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {/* App info */}
            <DropdownMenuItem
              onClick={() =>
                toast({
                  title: "About Bano Qabil AI",
                  description:
                    "Free AI assistant for Alkhidmat Bano Qabil - courses, admissions & tech careers.",
                })
              }
            >
              <Info className="w-4 h-4 mr-2" />
              About this app
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                toast({
                  title: "How to use",
                  description:
                    "Pick a suggested prompt or type your question. Press Enter to send.",
                })
              }
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              How to use
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Bano Qabil Website
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            {/* Website links - open in new tab */}
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/courses"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 mr-2" />
                All Courses
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/campuses"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Find a Campus
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/events"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Events
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/careers"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Briefcase className="w-4 h-4 mr-2" />
                Careers
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/gallery"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Images className="w-4 h-4 mr-2" />
                Gallery
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/faq"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                FAQ
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org/contact-us"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Phone className="w-4 h-4 mr-2" />
                Contact Us
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Official Portals
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.org"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Globe className="w-4 h-4 mr-2" />
                banoqabil.org
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabil.pk"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Globe className="w-4 h-4 mr-2" />
                banoqabil.pk
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href="https://banoqabilisb.pk"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-pointer"
              >
                <Globe className="w-4 h-4 mr-2" />
                banoqabilisb.pk
                <ExternalLink className="w-3 h-3 ml-auto text-muted-foreground" />
              </a>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleClearAll}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear all chats
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px h-6 bg-border mx-1 hidden sm:block" />

        {/* User profile dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 h-10 pl-1 pr-2 rounded-full hover:bg-secondary transition-colors">
              <div className="relative">
                {authUser?.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={displayName}
                    className="w-9 h-9 rounded-full object-cover shadow-sm"
                  />
                ) : (
                  <div
                    className="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-semibold shadow-sm"
                    style={{
                      background: "linear-gradient(135deg, #8B5CF6, #A855F7)",
                    }}
                  >
                    {initials}
                  </div>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-card" />
              </div>
              <div className="hidden lg:block text-left leading-tight max-w-[140px]">
                <p className="text-sm font-semibold text-foreground truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {displayEmail || "BQ Student"}
                </p>
              </div>
              <ChevronDown className="hidden lg:block w-4 h-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <div className="px-3 py-3 flex items-center gap-3">
              {authUser?.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={displayName}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full grid place-items-center text-white text-sm font-semibold"
                  style={{ background: "linear-gradient(135deg, #8B5CF6, #A855F7)" }}
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{displayName}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {displayEmail || "Not signed in"}
                </p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setProfileOpen(true)}>
              <UserRound className="w-4 h-4 mr-2" />
              My profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              disabled={signingOut}
              className="text-destructive focus:text-destructive"
            >
              {signingOut ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4 mr-2" />
              )}
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ProfileModal open={profileOpen} onOpenChange={setProfileOpen} />
    </header>
  );
}
