import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'

const COMMON_PORTS = [
  { port: 20, protocol: 'TCP', service: 'FTP Data', description: 'File Transfer Protocol - data transfer' },
  { port: 21, protocol: 'TCP', service: 'FTP Control', description: 'File Transfer Protocol - command control' },
  { port: 22, protocol: 'TCP', service: 'SSH', description: 'Secure Shell - encrypted remote login and command execution' },
  { port: 23, protocol: 'TCP', service: 'Telnet', description: 'Unencrypted text communications and remote login' },
  { port: 25, protocol: 'TCP', service: 'SMTP', description: 'Simple Mail Transfer Protocol - email routing' },
  { port: 43, protocol: 'TCP', service: 'WHOIS', description: 'WHOIS directory service for domain lookups' },
  { port: 53, protocol: 'TCP/UDP', service: 'DNS', description: 'Domain Name System - domain name resolution' },
  { port: 67, protocol: 'UDP', service: 'DHCP Server', description: 'Dynamic Host Configuration Protocol - server' },
  { port: 68, protocol: 'UDP', service: 'DHCP Client', description: 'Dynamic Host Configuration Protocol - client' },
  { port: 69, protocol: 'UDP', service: 'TFTP', description: 'Trivial File Transfer Protocol' },
  { port: 80, protocol: 'TCP', service: 'HTTP', description: 'Hypertext Transfer Protocol - web traffic' },
  { port: 88, protocol: 'TCP/UDP', service: 'Kerberos', description: 'Network authentication protocol' },
  { port: 110, protocol: 'TCP', service: 'POP3', description: 'Post Office Protocol v3 - email retrieval' },
  { port: 111, protocol: 'TCP/UDP', service: 'RPC', description: 'Remote Procedure Call - SunRPC portmapper' },
  { port: 119, protocol: 'TCP', service: 'NNTP', description: 'Network News Transfer Protocol' },
  { port: 123, protocol: 'UDP', service: 'NTP', description: 'Network Time Protocol - clock synchronization' },
  { port: 135, protocol: 'TCP/UDP', service: 'MS RPC', description: 'Microsoft Remote Procedure Call' },
  { port: 137, protocol: 'UDP', service: 'NetBIOS Name', description: 'NetBIOS Name Service' },
  { port: 138, protocol: 'UDP', service: 'NetBIOS Datagram', description: 'NetBIOS Datagram Service' },
  { port: 139, protocol: 'TCP', service: 'NetBIOS Session', description: 'NetBIOS Session Service - Windows file sharing' },
  { port: 143, protocol: 'TCP', service: 'IMAP', description: 'Internet Message Access Protocol - email retrieval' },
  { port: 161, protocol: 'UDP', service: 'SNMP', description: 'Simple Network Management Protocol' },
  { port: 162, protocol: 'UDP', service: 'SNMP Trap', description: 'SNMP Trap notifications' },
  { port: 179, protocol: 'TCP', service: 'BGP', description: 'Border Gateway Protocol - internet routing' },
  { port: 194, protocol: 'TCP', service: 'IRC', description: 'Internet Relay Chat' },
  { port: 389, protocol: 'TCP/UDP', service: 'LDAP', description: 'Lightweight Directory Access Protocol' },
  { port: 443, protocol: 'TCP', service: 'HTTPS', description: 'HTTP Secure - encrypted web traffic' },
  { port: 445, protocol: 'TCP', service: 'SMB', description: 'Server Message Block - Windows file sharing' },
  { port: 465, protocol: 'TCP', service: 'SMTPS', description: 'SMTP over SSL - encrypted email sending' },
  { port: 514, protocol: 'UDP', service: 'Syslog', description: 'System logging protocol' },
  { port: 515, protocol: 'TCP', service: 'LPD', description: 'Line Printer Daemon - print service' },
  { port: 520, protocol: 'UDP', service: 'RIP', description: 'Routing Information Protocol' },
  { port: 543, protocol: 'TCP', service: 'Klogin', description: 'Kerberos login' },
  { port: 544, protocol: 'TCP', service: 'Kshell', description: 'Kerberos remote shell' },
  { port: 548, protocol: 'TCP', service: 'AFP', description: 'Apple Filing Protocol' },
  { port: 554, protocol: 'TCP/UDP', service: 'RTSP', description: 'Real Time Streaming Protocol' },
  { port: 587, protocol: 'TCP', service: 'SMTP Submission', description: 'Email message submission' },
  { port: 631, protocol: 'TCP/UDP', service: 'IPP', description: 'Internet Printing Protocol (CUPS)' },
  { port: 636, protocol: 'TCP', service: 'LDAPS', description: 'LDAP over SSL' },
  { port: 873, protocol: 'TCP', service: 'rsync', description: 'rsync file synchronization' },
  { port: 993, protocol: 'TCP', service: 'IMAPS', description: 'IMAP over SSL - encrypted email retrieval' },
  { port: 995, protocol: 'TCP', service: 'POP3S', description: 'POP3 over SSL - encrypted email retrieval' },
  { port: 1080, protocol: 'TCP', service: 'SOCKS', description: 'SOCKS proxy protocol' },
  { port: 1194, protocol: 'UDP', service: 'OpenVPN', description: 'OpenVPN tunneling' },
  { port: 1433, protocol: 'TCP', service: 'MSSQL', description: 'Microsoft SQL Server database' },
  { port: 1434, protocol: 'UDP', service: 'MSSQL Browser', description: 'Microsoft SQL Server Browser Service' },
  { port: 1521, protocol: 'TCP', service: 'Oracle DB', description: 'Oracle database listener' },
  { port: 1723, protocol: 'TCP', service: 'PPTP', description: 'Point-to-Point Tunneling Protocol VPN' },
  { port: 1883, protocol: 'TCP', service: 'MQTT', description: 'Message Queuing Telemetry Transport (IoT)' },
  { port: 2049, protocol: 'TCP/UDP', service: 'NFS', description: 'Network File System' },
  { port: 2181, protocol: 'TCP', service: 'ZooKeeper', description: 'Apache ZooKeeper coordination service' },
  { port: 2375, protocol: 'TCP', service: 'Docker', description: 'Docker REST API (unencrypted)' },
  { port: 2376, protocol: 'TCP', service: 'Docker TLS', description: 'Docker REST API (encrypted)' },
  { port: 3000, protocol: 'TCP', service: 'Dev Server', description: 'Common development server (Node.js, Grafana)' },
  { port: 3306, protocol: 'TCP', service: 'MySQL', description: 'MySQL / MariaDB database' },
  { port: 3389, protocol: 'TCP/UDP', service: 'RDP', description: 'Remote Desktop Protocol - Windows remote access' },
  { port: 4369, protocol: 'TCP', service: 'EPMD', description: 'Erlang Port Mapper Daemon' },
  { port: 5000, protocol: 'TCP', service: 'Dev Server', description: 'Common development server (Flask, Docker Registry)' },
  { port: 5432, protocol: 'TCP', service: 'PostgreSQL', description: 'PostgreSQL database' },
  { port: 5672, protocol: 'TCP', service: 'AMQP', description: 'Advanced Message Queuing Protocol (RabbitMQ)' },
  { port: 5900, protocol: 'TCP', service: 'VNC', description: 'Virtual Network Computing remote desktop' },
  { port: 5984, protocol: 'TCP', service: 'CouchDB', description: 'Apache CouchDB database' },
  { port: 6379, protocol: 'TCP', service: 'Redis', description: 'Redis in-memory data store' },
  { port: 6443, protocol: 'TCP', service: 'Kubernetes API', description: 'Kubernetes API server' },
  { port: 7000, protocol: 'TCP', service: 'Cassandra', description: 'Apache Cassandra inter-node communication' },
  { port: 7001, protocol: 'TCP', service: 'Cassandra SSL', description: 'Apache Cassandra SSL inter-node' },
  { port: 8000, protocol: 'TCP', service: 'Dev Server', description: 'Common development server (Django, PHP)' },
  { port: 8080, protocol: 'TCP', service: 'HTTP Proxy', description: 'HTTP proxy / alternative HTTP port' },
  { port: 8443, protocol: 'TCP', service: 'HTTPS Alt', description: 'Alternative HTTPS port' },
  { port: 8888, protocol: 'TCP', service: 'Jupyter', description: 'Jupyter Notebook default port' },
  { port: 9000, protocol: 'TCP', service: 'SonarQube', description: 'SonarQube / PHP-FPM' },
  { port: 9090, protocol: 'TCP', service: 'Prometheus', description: 'Prometheus monitoring' },
  { port: 9092, protocol: 'TCP', service: 'Kafka', description: 'Apache Kafka message broker' },
  { port: 9200, protocol: 'TCP', service: 'Elasticsearch', description: 'Elasticsearch REST API' },
  { port: 9300, protocol: 'TCP', service: 'Elasticsearch', description: 'Elasticsearch transport / node communication' },
  { port: 11211, protocol: 'TCP/UDP', service: 'Memcached', description: 'Memcached caching system' },
  { port: 15672, protocol: 'TCP', service: 'RabbitMQ Mgmt', description: 'RabbitMQ management web UI' },
  { port: 27017, protocol: 'TCP', service: 'MongoDB', description: 'MongoDB database' },
  { port: 27018, protocol: 'TCP', service: 'MongoDB Shard', description: 'MongoDB shard server' },
  { port: 27019, protocol: 'TCP', service: 'MongoDB Config', description: 'MongoDB config server' },
  { port: 50000, protocol: 'TCP', service: 'Jenkins', description: 'Jenkins build server agent' },
]

const PROTOCOL_BADGE_COLORS = {
  'TCP': 'bg-blue-500/15 text-blue-400',
  'UDP': 'bg-green-500/15 text-green-400',
  'TCP/UDP': 'bg-purple-500/15 text-purple-400',
}

export default function CommonPortsTool() {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return COMMON_PORTS
    return COMMON_PORTS.filter(
      (p) =>
        String(p.port).includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.protocol.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    )
  }, [search])

  return (
    <div className="space-y-4">
      {/* Search input */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by port number, service name, or protocol..."
          className="w-full bg-elevated border border-border-subtle rounded-lg pl-9 pr-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Results count */}
      <div className="text-[12px] text-text-tertiary">
        {filtered.length} {filtered.length === 1 ? 'port' : 'ports'} found
      </div>

      {/* Table header */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          No ports match your search
        </div>
      ) : (
        <div className="rounded-lg border border-border-subtle overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-2 bg-elevated border-b border-border-subtle text-[11px] font-medium text-text-tertiary uppercase tracking-wider">
            <span className="w-16 shrink-0">Port</span>
            <span className="w-20 shrink-0">Protocol</span>
            <span className="w-36 shrink-0">Service</span>
            <span className="flex-1">Description</span>
          </div>

          {/* Rows */}
          {filtered.map((entry, idx) => (
            <div
              key={`${entry.port}-${entry.protocol}`}
              className={`flex items-center gap-3 px-4 py-2.5 border-b border-border-subtle last:border-b-0 hover:bg-elevated transition-colors duration-100 ${
                idx % 2 === 0 ? 'bg-surface' : 'bg-surface'
              }`}
            >
              <span className="font-mono text-[13px] font-semibold text-text-primary w-16 shrink-0">
                {entry.port}
              </span>
              <span className="w-20 shrink-0">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${PROTOCOL_BADGE_COLORS[entry.protocol]}`}
                >
                  {entry.protocol}
                </span>
              </span>
              <span className="text-[13px] font-medium text-text-primary w-36 shrink-0">
                {entry.service}
              </span>
              <span className="text-[12px] text-text-secondary flex-1">
                {entry.description}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
