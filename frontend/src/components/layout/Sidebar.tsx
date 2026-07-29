import { motion } from "framer-motion";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import logo from "@/assets/logo.svg";
import { NAV_ITEMS } from "./navItems";
import { SidebarNavItem } from "./SidebarNavItem";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

const EXPANDED_WIDTH = 248;
const COLLAPSED_WIDTH = 76;

export function Sidebar({ collapsed, onToggleCollapsed }: SidebarProps) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
      transition={{ duration: 0.22, ease: "easeInOut" }}
      className="sticky top-0 hidden h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
    >
      <div className="flex h-16 items-center gap-2.5 px-4">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <img src={logo} alt="" className="h-7 w-7 shrink-0" />
          {!collapsed && (
            <span className="truncate text-base font-semibold tracking-tight">
              PortPilot
            </span>
          )}
        </Link>
      </div>

      <Separator className="bg-sidebar-border" />

      <nav
        className="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden px-2.5 py-3 scrollbar-thin"
        aria-label="Primary"
      >
        {NAV_ITEMS.map((item) => (
          <SidebarNavItem key={item.path} item={item} collapsed={collapsed} />
        ))}
      </nav>

      <Separator className="bg-sidebar-border" />

      <div className="flex items-center justify-center p-2.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="text-sidebar-foreground/70 hover:text-sidebar-foreground"
        >
          {collapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <ChevronsLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
    </motion.aside>
  );
}
