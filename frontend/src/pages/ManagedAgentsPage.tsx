import { Bot } from "lucide-react";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function ManagedAgentsPage() {
  return (
    <ComingSoonPage
      title="Managed Agents"
      description="Enroll lightweight PortPilot agents on remote machines to monitor and manage them centrally from this dashboard."
      icon={Bot}
      plannedFeatures={[
        "Agent enrollment and health heartbeats",
        "Per-agent process and port views",
        "Remote stop / force-stop actions",
        "Fleet-wide security warning rollup",
      ]}
    />
  );
}
