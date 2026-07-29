/**
 * Pure frontend command-template generator. No backend call is involved —
 * this only produces the shell command text a system administrator would
 * run manually to achieve an action that PortPilot's backend does not (yet)
 * expose an endpoint for (or as an OS-native alternative to an action it
 * does expose, e.g. killing a process by PID).
 */

import type { Protocol } from "@/types/process";

export interface OsCommand {
  os: "windows" | "linux";
  label: string;
  commands: string[];
}

export function killCommands(pid: number, force: boolean): OsCommand[] {
  return [
    {
      os: "windows",
      label: "Windows (PowerShell / cmd)",
      commands: [force ? `taskkill /PID ${pid} /F` : `taskkill /PID ${pid}`],
    },
    {
      os: "linux",
      label: "Linux / macOS (shell)",
      commands: [force ? `kill -9 ${pid}` : `kill ${pid}`],
    },
  ];
}

export function blockPortCommands(port: number, protocol: Protocol): OsCommand[] {
  const proto = protocol.toUpperCase();
  return [
    {
      os: "windows",
      label: "Windows (PowerShell / cmd, run as Administrator)",
      commands: [
        `netsh advfirewall firewall add rule name="PortPilot Block ${port}" dir=in action=block protocol=${proto} localport=${port}`,
      ],
    },
    {
      os: "linux",
      label: "Linux (ufw, run with sudo)",
      commands: [`sudo ufw deny ${port}/${protocol}`],
    },
    {
      os: "linux",
      label: "Linux (iptables alternative, run with sudo)",
      commands: [`sudo iptables -A INPUT -p ${protocol} --dport ${port} -j DROP`],
    },
  ];
}

export function unblockPortCommands(port: number, protocol: Protocol): OsCommand[] {
  return [
    {
      os: "windows",
      label: "Windows (PowerShell / cmd, run as Administrator)",
      commands: [
        `netsh advfirewall firewall delete rule name="PortPilot Block ${port}"`,
      ],
    },
    {
      os: "linux",
      label: "Linux (ufw, run with sudo)",
      commands: [`sudo ufw delete deny ${port}/${protocol}`],
    },
  ];
}
