import {
  Bot,
  Gauge,
  HelpCircle,
  Radar,
  ScrollText,
  Server,
  Settings,
  ShieldAlert,
  TerminalSquare,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/", icon: Gauge, end: true },
  { label: "Local Machine", path: "/local", icon: Server },
  { label: "Remote Scanner", path: "/remote-scanner", icon: Radar },
  { label: "Managed Agents", path: "/agents", icon: Bot },
  { label: "Firewall Rules", path: "/firewall", icon: ShieldAlert },
  { label: "Command Generator", path: "/commands", icon: TerminalSquare },
  { label: "Audit Log", path: "/audit-log", icon: ScrollText },
  { label: "Settings", path: "/settings", icon: Settings },
  { label: "Help", path: "/help", icon: HelpCircle },
];

export function getPageTitle(pathname: string): string {
  const match = NAV_ITEMS.find((item) =>
    item.end ? pathname === item.path : pathname.startsWith(item.path),
  );
  return match?.label ?? "Not Found";
}
