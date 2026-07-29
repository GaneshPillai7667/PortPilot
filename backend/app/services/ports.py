import socket

_WELL_KNOWN_PORTS: dict[int, str] = {
    20: "ftp-data",
    21: "ftp",
    22: "ssh",
    23: "telnet",
    25: "smtp",
    53: "dns",
    67: "dhcp",
    68: "dhcp",
    80: "http",
    88: "kerberos",
    110: "pop3",
    111: "rpcbind",
    123: "ntp",
    135: "msrpc",
    137: "netbios-ns",
    138: "netbios-dgm",
    139: "netbios-ssn",
    143: "imap",
    161: "snmp",
    389: "ldap",
    443: "https",
    445: "smb",
    465: "smtps",
    514: "syslog",
    515: "printer",
    587: "smtp-submission",
    631: "ipp",
    636: "ldaps",
    993: "imaps",
    995: "pop3s",
    1433: "mssql",
    1521: "oracle",
    1723: "pptp",
    2049: "nfs",
    27017: "mongodb",
    3000: "dev-server",
    3306: "mysql",
    3389: "rdp",
    5000: "dev-server",
    5173: "vite-dev",
    5432: "postgresql",
    5900: "vnc",
    6379: "redis",
    6443: "kubernetes-api",
    8000: "dev-server",
    8080: "http-alt",
    8443: "https-alt",
    9000: "dev-server",
    9200: "elasticsearch",
    27015: "steam",
}


def lookup(port: int | None, proto: str) -> str:
    if port is None:
        return "Unknown"
    known = _WELL_KNOWN_PORTS.get(port)
    if known:
        return known
    try:
        return socket.getservbyport(port, proto)
    except OSError:
        return "Unknown"
