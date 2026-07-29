import { Monitor, Moon, Sun } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useTheme, type ThemePreference } from "@/hooks/useTheme";
import { usePrivilegeStatus } from "@/hooks/useSystemSummary";
import { Badge } from "@/components/ui/badge";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";
import { Settings as SettingsIcon } from "lucide-react";

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { preference, setPreference } = useTheme();
  const { data: privilege } = usePrivilegeStatus();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Appearance and environment settings for this PortPilot session.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>
            Choose how PortPilot looks. &quot;System&quot; follows your OS preference automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Label className="mb-2 block text-xs text-muted-foreground">Theme</Label>
          <div className="flex flex-wrap gap-2">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = preference === option.value;
              return (
                <Button
                  key={option.value}
                  type="button"
                  variant={active ? "default" : "outline"}
                  size="sm"
                  className={cn("gap-2", active && "pointer-events-none")}
                  onClick={() => setPreference(option.value)}
                  aria-pressed={active}
                >
                  <Icon className="h-4 w-4" />
                  {option.label}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Environment</CardTitle>
          <CardDescription>Read-only diagnostic information about this session.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Privilege level</span>
            <Badge variant={privilege?.is_elevated ? "default" : "secondary"}>
              {privilege
                ? privilege.is_elevated
                  ? "Elevated"
                  : "Standard user"
                : "Checking…"}
            </Badge>
          </div>
          {privilege?.message && (
            <p className="text-xs text-muted-foreground">{privilege.message}</p>
          )}
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Platform</span>
            <span className="font-medium">{privilege?.platform ?? "-"}</span>
          </div>
        </CardContent>
      </Card>

      <ComingSoonPage
        title="More settings"
        description="Notification preferences, API endpoint configuration, and account management are planned for a future release."
        icon={SettingsIcon}
      />
    </div>
  );
}
