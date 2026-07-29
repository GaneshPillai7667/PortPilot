import { TerminalSquare } from "lucide-react";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function CommandGeneratorPage() {
  return (
    <ComingSoonPage
      title="Command Generator"
      description="A standalone workspace for generating Windows and Linux administration commands. Today, generate per-process commands from the Local Machine table's Copy Command action."
      icon={TerminalSquare}
      plannedFeatures={[
        "Freeform command builder for kill / firewall / diagnostics",
        "Saved command snippets",
        "One-click copy with OS tabs",
      ]}
    />
  );
}
