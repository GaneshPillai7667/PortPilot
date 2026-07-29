import { Radar } from "lucide-react";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function RemoteScannerPage() {
  return (
    <ComingSoonPage
      title="Remote Scanner"
      description="Discover and probe hosts on your network to map open ports and running services beyond this machine."
      icon={Radar}
      plannedFeatures={[
        "CIDR / IP-range network sweeps",
        "Per-host port and service discovery",
        "Add discovered hosts to the network topology view",
        "Scheduled recurring scans",
      ]}
    />
  );
}
