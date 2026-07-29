import { ScrollText } from "lucide-react";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function AuditLogPage() {
  return (
    <ComingSoonPage
      title="Audit Log"
      description="A full, searchable history of administrative actions taken through PortPilot. In the meantime, recent actions are visible on the Dashboard."
      icon={ScrollText}
      plannedFeatures={[
        "Full-text search across all recorded actions",
        "Filter by user, action type, success/failure",
        "CSV / JSON export of the audit trail",
      ]}
    />
  );
}
