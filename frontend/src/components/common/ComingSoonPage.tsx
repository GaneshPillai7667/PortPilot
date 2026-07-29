import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ComingSoonPageProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  plannedFeatures?: string[];
}

export function ComingSoonPage({
  title,
  description,
  icon: Icon = Construction,
  plannedFeatures = [],
}: ComingSoonPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto flex max-w-2xl flex-col items-center py-10 text-center md:py-16"
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <Badge variant="secondary" className="mb-3">
        Coming soon
      </Badge>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {description}
      </p>

      {plannedFeatures.length > 0 && (
        <Card className="mt-6 w-full text-left">
          <CardContent className="pt-6">
            <p className="mb-3 text-sm font-medium">Planned for this page</p>
            <ul className="space-y-2">
              {plannedFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Button asChild variant="outline" className="mt-8 gap-2">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </Button>
    </motion.div>
  );
}
