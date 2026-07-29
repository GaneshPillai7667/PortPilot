import { Link } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import logo from "@/assets/logo.svg";
import { NAV_ITEMS } from "./navItems";
import { SidebarNavItem } from "./SidebarNavItem";

interface MobileDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileDrawer({ open, onOpenChange }: MobileDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="flex w-72 flex-col gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
      >
        <SheetHeader className="h-16 flex-row items-center justify-start gap-2.5 space-y-0 px-4">
          <Link
            to="/"
            className="flex items-center gap-2.5"
            onClick={() => onOpenChange(false)}
          >
            <img src={logo} alt="" className="h-7 w-7 shrink-0" />
            <SheetTitle className="text-base font-semibold tracking-tight">
              PortPilot
            </SheetTitle>
          </Link>
        </SheetHeader>

        <nav
          className="flex flex-1 flex-col gap-1 overflow-y-auto px-2.5 py-3"
          aria-label="Primary"
        >
          {NAV_ITEMS.map((item) => (
            <SidebarNavItem
              key={item.path}
              item={item}
              collapsed={false}
              onNavigate={() => onOpenChange(false)}
            />
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
