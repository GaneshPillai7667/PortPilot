import {
  Activity,
  AlertTriangle,
  Bot,
  History,
  Network,
  ShieldBan,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SummaryCard, type SummaryCardTone } from "./SummaryCard";
import type { SummaryCounts } from "@/types/system";

interface SummaryCardsGridProps {
  summary: SummaryCounts | undefined;
  isLoading: boolean;
}

export function SummaryCardsGrid({ summary, isLoading }: SummaryCardsGridProps) {
  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-[124px] rounded-xl" />
        ))}
      </div>
    );
  }

  const securityCount = summary.security_warnings.length;
  const recentActionsCount = summary.recent_actions.length;

  const cards: {
    label: string;
    value: number;
    icon: typeof Activity;
    to: string;
    tone?: SummaryCardTone;
    helperText?: string;
  }[] = [
    {
      label: "Active listening ports",
      value: summary.listening_ports,
      icon: Network,
      to: "/local?status=listening",
    },
    {
      label: "Running processes",
      value: summary.running_processes,
      icon: Terminal,
      to: "/local",
    },
    {
      label: "Established connections",
      value: summary.established_connections,
      icon: Activity,
      to: "/local?status=established",
    },
    {
      label: "Detected hosts",
      value: summary.detected_hosts,
      icon: Network,
      to: "/local",
    },
    {
      label: "Managed agents",
      value: summary.managed_agents,
      icon: Bot,
      to: "/agents",
      helperText: "Agent management isn't built yet",
    },
    {
      label: "Blocked ports",
      value: summary.blocked_ports,
      icon: ShieldBan,
      to: "/firewall",
      helperText: "Firewall management isn't built yet",
    },
    {
      label: "Security warnings",
      value: securityCount,
      icon: securityCount > 0 ? AlertTriangle : ShieldCheck,
      to: securityCount > 0 ? "#security-alert-banners" : "/local",
      tone: securityCount > 0 ? "warning" : "default",
    },
    {
      label: "Recent administrative actions",
      value: recentActionsCount,
      icon: History,
      to: "#recent-actions",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <SummaryCard
          key={card.label}
          index={index}
          label={card.label}
          value={card.value}
          icon={card.icon}
          to={card.to}
          tone={card.tone}
          helperText={card.helperText}
        />
      ))}
    </div>
  );
}
