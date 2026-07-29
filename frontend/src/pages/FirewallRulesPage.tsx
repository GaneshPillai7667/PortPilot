import { ShieldAlert } from "lucide-react";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function FirewallRulesPage() {
  return (
    <ComingSoonPage
      title="Firewall Rules"
      description="Manage inbound/outbound firewall rules directly. Until this ships, use the Copy Command action from the Local Machine table to run block/unblock commands yourself."
      icon={ShieldAlert}
      plannedFeatures={[
        "One-click block / unblock for any port",
        "Rule listing synced with the OS firewall",
        "Rule templates and bulk apply",
        "Audit trail of firewall changes",
      ]}
    />
  );
}
