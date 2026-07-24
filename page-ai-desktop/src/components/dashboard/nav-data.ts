import type { IconName } from "./icons";

export type NavItem = {
  label: string;
  href: string;
  icon: IconName;
  soon?: boolean;
};

export type NavSection = {
  label: string;
  items: NavItem[];
  collapsible?: boolean;
};

export const navSections: NavSection[] = [
  {
    label: "Home",
    items: [{ label: "Dashboard", href: "/dashboard", icon: "home" }],
  },
  {
    label: "Learn",
    items: [
      { label: "Study Guide", href: "/study-guide", icon: "wand" },
      { label: "Resource Library", href: "/resources", icon: "library" },
      { label: "AI Tutor", href: "/ai-tutor", icon: "tutor" },
      { label: "Chat with Book", href: "/chat-with-book", icon: "chat" },
    ],
  },
  {
    label: "Practice",
    items: [
      { label: "Practice Mode", href: "/practice", icon: "target" },
      { label: "CBT Exams", href: "/cbt", icon: "exam" },
      { label: "Mistake Book", href: "/mistakes", icon: "mistake" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Profile", href: "/profile", icon: "profile" },
      { label: "Settings", href: "/settings", icon: "settings" },
      { label: "Help", href: "/help", icon: "help" },
    ],
  },
  {
    label: "Admin",
    items: [
      { label: "Upload Resources", href: "/admin/resources", icon: "upload" },
      { label: "Set Up CBT Exams", href: "/admin/cbt", icon: "exam" },
    ],
  },
];

export const builtRoutes = new Set([
  "/dashboard",
  "/study-guide",
  "/resources",
  "/ai-tutor",
  "/chat-with-book",
  "/practice",
  "/cbt",
  "/mistakes",
  "/profile",
  "/settings",
  "/help",
  "/admin/resources",
  "/admin/cbt",
]);
