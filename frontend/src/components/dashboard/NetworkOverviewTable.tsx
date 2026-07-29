import { CheckCircle2, XCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { NetworkInterface } from "@/types/system";

interface NetworkOverviewTableProps {
  interfaces: NetworkInterface[];
}

export function NetworkOverviewTable({ interfaces }: NetworkOverviewTableProps) {
  if (interfaces.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No network interfaces reported.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Interface</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Speed</TableHead>
            <TableHead>Addresses</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {interfaces.map((iface) => (
            <TableRow key={iface.name}>
              <TableCell className="font-medium">{iface.name}</TableCell>
              <TableCell>
                {iface.is_up ? (
                  <Badge className="gap-1 border-success/30 bg-success/10 text-success hover:bg-success/10">
                    <CheckCircle2 className="h-3 w-3" /> Up
                  </Badge>
                ) : (
                  <Badge className="gap-1 border-muted-foreground/30 bg-muted text-muted-foreground hover:bg-muted">
                    <XCircle className="h-3 w-3" /> Down
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {iface.speed_mbps ? `${iface.speed_mbps} Mbps` : "-"}
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  {iface.addresses.length === 0 && (
                    <span className="text-muted-foreground">-</span>
                  )}
                  {iface.addresses.map((addr, i) => (
                    <span key={i} className="font-mono text-xs">
                      <span className="mr-1.5 text-muted-foreground">
                        {addr.family}
                      </span>
                      {addr.address}
                    </span>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
