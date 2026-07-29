import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Terminal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { OsCommand } from "@/lib/commands";

interface CopyCommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  commands: OsCommand[];
}

function CopyLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard API unavailable — silently ignore, user can still select text
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-2.5">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-xs scrollbar-thin">
        {command}
      </code>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-7 w-7 shrink-0"
        onClick={handleCopy}
        aria-label={`Copy command: ${command}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="check"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Check className="h-3.5 w-3.5 text-success" />
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Copy className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    </div>
  );
}

export function CopyCommandDialog({
  open,
  onOpenChange,
  title,
  description,
  commands,
}: CopyCommandDialogProps) {
  const windowsCommands = commands.filter((c) => c.os === "windows");
  const linuxCommands = commands.filter((c) => c.os === "linux");
  const defaultTab = windowsCommands.length > 0 ? "windows" : "linux";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-muted-foreground" />
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <Tabs defaultValue={defaultTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="windows" disabled={windowsCommands.length === 0}>
              Windows
            </TabsTrigger>
            <TabsTrigger value="linux" disabled={linuxCommands.length === 0}>
              Linux
            </TabsTrigger>
          </TabsList>
          <TabsContent value="windows" className="space-y-3">
            {windowsCommands.map((entry, i) => (
              <div key={i} className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  {entry.label}
                </p>
                {entry.commands.map((cmd, j) => (
                  <CopyLine key={j} command={cmd} />
                ))}
              </div>
            ))}
          </TabsContent>
          <TabsContent value="linux" className="space-y-3">
            {linuxCommands.map((entry, i) => (
              <div key={i} className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  {entry.label}
                </p>
                {entry.commands.map((cmd, j) => (
                  <CopyLine key={j} command={cmd} />
                ))}
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
