import { links } from "./links";

export interface AchievementItem {
  id: string;
  platform: string;
  badge: string;
  primaryMetric: string;
  primaryValue: number;
  primarySuffix?: string;
  primaryLabel: string;
  secondary: string;
  accent: string;
  href?: string;
  scale?: {
    min: number;
    max: number;
    value: number;
    label: string;
  };
  percentileBar?: {
    topPercent: number;
    label: string;
  };
}

export const achievements: AchievementItem[] = [
  {
    id: "leetcode",
    platform: "LeetCode",
    badge: "TOP 8.4%",
    primaryMetric: "1797",
    primaryValue: 1797,
    primaryLabel: "Max Rating",
    secondary: "700+ problems solved · Top 8.4% globally",
    accent: "#f97316",
    href: links.leetcode,
    percentileBar: {
      topPercent: 8.4,
      label: "Top 8.4% of users globally",
    },
    scale: {
      min: 1000,
      max: 2400,
      value: 1797,
      label: "Rating tier scale (1000–2400)",
    },
  },
  {
    id: "codechef",
    platform: "CodeChef",
    badge: "2-STAR",
    primaryMetric: "1437",
    primaryValue: 1437,
    primaryLabel: "Peak Rating",
    secondary: "2-Star coder on CodeChef",
    accent: "#22c55e",
    scale: {
      min: 1000,
      max: 2000,
      value: 1437,
      label: "Rating tier scale (1000–2000)",
    },
  },
  {
    id: "codeforces",
    platform: "Codeforces",
    badge: "ACTIVE",
    primaryMetric: "1037",
    primaryValue: 1037,
    primaryLabel: "Max Rating",
    secondary: "Active contest participant",
    accent: "#3b82f6",
    scale: {
      min: 800,
      max: 1600,
      value: 1037,
      label: "Rating tier scale (800–1600)",
    },
  },
  {
    id: "nimcet",
    platform: "NIMCET 2025",
    badge: "AIR 537",
    primaryMetric: "537",
    primaryValue: 537,
    primaryLabel: "All India Rank",
    secondary: "Merit admission to NIT Raipur",
    accent: "#8b5cf6",
  },
];
