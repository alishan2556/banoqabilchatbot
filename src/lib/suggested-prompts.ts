import type { SuggestedPrompt } from "./chat-types";

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: "courses",
    title: "Explore IT & AI courses",
    prompt:
      "What free IT and AI courses does Bano Qabil offer, and which one is best for a beginner who wants to start a tech career?",
    icon: "GraduationCap",
    category: "Courses",
  },
  {
    id: "register",
    title: "How to register",
    prompt:
      "Walk me through the step-by-step registration process for Bano Qabil 5.0 and what documents I need.",
    icon: "ClipboardList",
    category: "Admissions",
  },
  {
    id: "roadmap",
    title: "Web dev roadmap",
    prompt:
      "Create a 4-month learning roadmap to become a freelance web developer starting from zero, based on Bano Qabil's Web Development course.",
    icon: "Route",
    category: "Learning",
  },
  {
    id: "career",
    title: "Career guidance",
    prompt:
      "I just finished intermediate. How can Bano Qabil help me build a career in Artificial Intelligence in Pakistan?",
    icon: "Briefcase",
    category: "Careers",
  },
  {
    id: "campuses",
    title: "Find a campus",
    prompt:
      "List the Bano Qabil campuses in Islamabad, Karachi and Lahore, and tell me how to choose the nearest one.",
    icon: "MapPin",
    category: "Campuses",
  },
  {
    id: "freelance",
    title: "Start freelancing",
    prompt:
      "I learned graphic design through Bano Qabil. How do I start earning as a freelancer on Fiverr and Upwork?",
    icon: "Wallet",
    category: "Earning",
  },
];
