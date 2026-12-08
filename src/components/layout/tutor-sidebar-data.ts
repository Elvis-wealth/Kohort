import type { LucideIcon } from "lucide-react";
import {
  Award,
  CircleHelp,
  House,
  Link as LinkIcon,
  Megaphone,
  MonitorPlay,
  PenLine,
  Receipt,
  User,
  UserPlus,
  Users,
} from "lucide-react";

export type TutorSidebarActive =
  | "dashboard"
  | "cohorts"
  | "classes"
  | "submissions"
  | "announcements"
  | "certificates"
  | "learners"
  | "team"
  | "earnings"
  | "integrations"
  | "help"
  | "none";

export interface TutorSidebarCounts {
  cohorts?: number;
  nextClassChip?: string;
  submissions?: number;
  learners?: number;
}

export interface TutorNavItem {
  key: Exclude<TutorSidebarActive, "none">;
  label: string;
  href: string;
  icon: LucideIcon;
}

export const DASHBOARD_NAV_ITEM: TutorNavItem = {
  key: "dashboard",
  label: "Dashboard",
  href: "/dashboard",
  icon: House,
};

export const TUTOR_NAV_SECTIONS: readonly {
  heading: string;
  items: readonly TutorNavItem[];
}[] = [
  {
    heading: "Teach",
    items: [
      {
        key: "cohorts",
        label: "Cohorts",
        href: "/dashboard/cohorts",
        icon: Users,
      },
      {
        key: "classes",
        label: "Classes",
        href: "/dashboard/classes",
        icon: MonitorPlay,
      },
      {
        key: "submissions",
        label: "Submissions",
        href: "/dashboard/submissions",
        icon: PenLine,
      },
      {
        key: "announcements",
        label: "Announcements",
        href: "/dashboard/announcements",
        icon: Megaphone,
      },
      {
        key: "certificates",
        label: "Certificates",
        href: "/dashboard/certificates",
        icon: Award,
      },
    ],
  },
  {
    heading: "People",
    items: [
      {
        key: "learners",
        label: "Learners",
        href: "/dashboard/learners",
        icon: User,
      },
      { key: "team", label: "Team", href: "/dashboard/team", icon: UserPlus },
    ],
  },
  {
    heading: "Money",
    items: [
      {
        key: "earnings",
        label: "Earnings",
        href: "/dashboard/earnings",
        icon: Receipt,
      },
    ],
  },
];

export const TUTOR_TAIL_ITEMS: readonly TutorNavItem[] = [
  {
    key: "integrations",
    label: "Integrations",
    href: "/dashboard/integrations",
    icon: LinkIcon,
  },
  { key: "help", label: "Help", href: "/help", icon: CircleHelp },
];

export function formatPositiveCount(count?: number): string | null {
  if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) {
    return null;
  }
  return String(Math.floor(count));
}

export function hasRailIndicator(
  key: TutorNavItem["key"],
  counts?: TutorSidebarCounts
): boolean {
  if (!counts) return false;
  if (key === "cohorts") return Boolean(formatPositiveCount(counts.cohorts));
  if (key === "learners") return Boolean(formatPositiveCount(counts.learners));
  if (key === "submissions") {
    return Boolean(formatPositiveCount(counts.submissions));
  }
  if (key === "classes") return Boolean(counts.nextClassChip?.trim());
  return false;
}

export function formatTutorName(nameOrEmail: string): string {
  const clean = nameOrEmail.trim();
  if (!clean) return "Tutor";
  if (!clean.includes("@")) return clean;
  const local = clean.split("@")[0] ?? "";
  const words = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase());
  return words.length > 0 ? words.join(" ") : "Tutor";
}

export function getTutorInitials(nameOrEmail: string): string {
  const display = formatTutorName(nameOrEmail);
  const parts = display.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return display.slice(0, 2).toUpperCase();
}
