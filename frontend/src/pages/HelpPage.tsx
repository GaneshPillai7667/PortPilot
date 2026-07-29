import { HelpCircle } from "lucide-react";
import { ComingSoonPage } from "@/components/common/ComingSoonPage";

export default function HelpPage() {
  return (
    <ComingSoonPage
      title="Help & Documentation"
      description="In-app documentation, keyboard shortcuts and troubleshooting guides are on the way."
      icon={HelpCircle}
      plannedFeatures={[
        "Searchable knowledge base",
        "Keyboard shortcut reference",
        "Guided tours for each page",
      ]}
    />
  );
}
