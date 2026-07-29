import { useMemo } from "react";
import { Info, Router, Wifi, WifiOff } from "lucide-react";
import type { HostInfo, NetworkInterface } from "@/types/system";
import { cn } from "@/lib/utils";

interface NetworkTopologyViewProps {
  host: HostInfo | undefined;
  interfaces: NetworkInterface[];
}

const RADIUS = 150;
const CENTER = { x: 220, y: 190 };

export function NetworkTopologyView({ host, interfaces }: NetworkTopologyViewProps) {
  const nodes = useMemo(() => {
    const count = interfaces.length || 1;
    return interfaces.map((iface, i) => {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      const x = CENTER.x + RADIUS * Math.cos(angle);
      const y = CENTER.y + RADIUS * Math.sin(angle);
      const primaryAddr = iface.addresses.find((a) => a.family === "IPv4") ?? iface.addresses[0];
      return { iface, x, y, primaryAddr };
    });
  }, [interfaces]);

  const width = 440;
  const height = 380;

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full overflow-x-auto rounded-lg border border-border bg-muted/20 py-4">
        <svg
          role="img"
          aria-label="Network topology diagram showing this host and its network interfaces"
          viewBox={`0 0 ${width} ${height}`}
          className="mx-auto h-auto w-full max-w-[440px]"
        >
          {nodes.map((node, i) => (
            <line
              key={`edge-${i}`}
              x1={CENTER.x}
              y1={CENTER.y}
              x2={node.x}
              y2={node.y}
              stroke="hsl(var(--border))"
              strokeWidth={1.5}
              strokeDasharray={node.iface.is_up ? undefined : "4 4"}
            />
          ))}

          {nodes.map((node, i) => (
            <g key={i} transform={`translate(${node.x}, ${node.y})`}>
              <circle
                r={30}
                fill="hsl(var(--card))"
                stroke={node.iface.is_up ? "hsl(var(--success))" : "hsl(var(--border))"}
                strokeWidth={2}
              />
              <foreignObject x={-14} y={-14} width={28} height={28}>
                <div className="flex h-full w-full items-center justify-center">
                  {node.iface.is_up ? (
                    <Wifi className="h-4 w-4 text-success" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </foreignObject>
              <text
                y={48}
                textAnchor="middle"
                className="fill-foreground text-[11px] font-medium"
              >
                {node.iface.name.length > 14
                  ? `${node.iface.name.slice(0, 13)}…`
                  : node.iface.name}
              </text>
              {node.primaryAddr && (
                <text
                  y={62}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px]"
                >
                  {node.primaryAddr.address}
                </text>
              )}
            </g>
          ))}

          <g transform={`translate(${CENTER.x}, ${CENTER.y})`}>
            <circle r={42} fill="hsl(var(--primary) / 0.1)" stroke="hsl(var(--primary))" strokeWidth={2} />
            <foreignObject x={-16} y={-20} width={32} height={32}>
              <div className="flex h-full w-full items-center justify-center">
                <Router className="h-5 w-5 text-primary" />
              </div>
            </foreignObject>
            <text
              y={30}
              textAnchor="middle"
              className={cn("fill-foreground text-[12px] font-semibold")}
            >
              {host?.hostname ?? "This host"}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          Showing this host only. No remote hosts scanned yet — connect the
          Remote Scanner to populate additional nodes here.
        </p>
      </div>
    </div>
  );
}
