/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, 
  Smartphone, 
  MapPin, 
  Activity, 
  Terminal, 
  Search, 
  Bell, 
  Settings, 
  Cpu, 
  Wifi, 
  Battery, 
  Lock,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Navigation,
  Crosshair,
  Plus,
  Trash2,
  Ghost,
  Zap,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Cyber Marker Icon
const createCyberIcon = (color: string) => L.divIcon({
  className: 'custom-div-icon',
  html: `
    <div style="
      background-color: ${color};
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 0 10px ${color};
    "></div>
  `,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

// Mock Data
const activityData = [
  { time: '00:00', threats: 12, traffic: 45 },
  { time: '04:00', threats: 8, traffic: 32 },
  { time: '08:00', threats: 25, traffic: 89 },
  { time: '12:00', threats: 42, traffic: 120 },
  { time: '16:00', threats: 30, traffic: 95 },
  { time: '20:00', threats: 18, traffic: 60 },
  { time: '23:59', threats: 15, traffic: 50 },
];

const INITIAL_DEVICES = [
  { id: 'DEV-001', name: 'iPhone 15 Pro', status: 'Secure', battery: 85, signal: 'Strong', lastSeen: '2m ago', lat: 48.8566, lng: 2.3522 },
  { id: 'DEV-002', name: 'Pixel 8 Pro', status: 'Warning', battery: 42, signal: 'Weak', lastSeen: '15m ago', lat: 48.8584, lng: 2.2945 },
  { id: 'DEV-003', name: 'Galaxy S24', status: 'Secure', battery: 98, signal: 'Strong', lastSeen: 'Just now', lat: 48.8606, lng: 2.3376 },
  { id: 'DEV-004', name: 'iPad Air M2', status: 'Offline', battery: 0, signal: 'None', lastSeen: '2h ago', lat: 48.8738, lng: 2.2950 },
];

const logs = [
  { id: 1, type: 'info', msg: 'System integrity check completed', time: '14:52:10' },
  { id: 2, type: 'warning', msg: 'Unusual traffic detected from DEV-002', time: '14:50:05' },
  { id: 3, type: 'error', msg: 'Failed login attempt on DEV-001', time: '14:48:22' },
  { id: 4, type: 'success', msg: 'Encrypted tunnel established', time: '14:45:15' },
  { id: 5, type: 'info', msg: 'Database sync successful', time: '14:42:00' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [geofences, setGeofences] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [devices, setDevices] = useState(INITIAL_DEVICES);

  // Simulate real-time movement
  useEffect(() => {
    const interval = setInterval(() => {
      setDevices(prev => prev.map(device => {
        if (device.status === 'Offline') return device;
        
        // Small random movement
        const latMove = (Math.random() - 0.5) * 0.001;
        const lngMove = (Math.random() - 0.5) * 0.001;
        
        return {
          ...device,
          lat: device.lat + latMove,
          lng: device.lng + lngMove,
          lastSeen: 'Just now'
        };
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen bg-cyber-bg text-cyber-text font-sans overflow-hidden cyber-grid">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-cyber-card border-r border-cyber-border flex flex-col z-20"
      >
        <div className="p-6 flex items-center gap-3 border-b border-cyber-border">
          <div className="w-10 h-10 bg-cyber-accent rounded flex items-center justify-center cyber-glow">
            <Shield className="text-cyber-bg w-6 h-6" />
          </div>
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold tracking-tighter text-xl"
            >
              CYBER<span className="text-cyber-accent">OPS</span>
            </motion.span>
          )}
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          <NavItem icon={Activity} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} collapsed={!isSidebarOpen} />
          <NavItem icon={Smartphone} label="Devices" active={activeTab === 'devices'} onClick={() => setActiveTab('devices')} collapsed={!isSidebarOpen} />
          <NavItem icon={MapPin} label="Tracking" active={activeTab === 'tracking'} onClick={() => setActiveTab('tracking')} collapsed={!isSidebarOpen} />
          <NavItem icon={Ghost} label="Ghost Tracker" active={activeTab === 'ghost_tracker'} onClick={() => setActiveTab('ghost_tracker')} collapsed={!isSidebarOpen} />
          <NavItem icon={Shield} label="Geofencing" active={activeTab === 'geofencing'} onClick={() => setActiveTab('geofencing')} collapsed={!isSidebarOpen} />
          <NavItem icon={Terminal} label="Console" active={activeTab === 'console'} onClick={() => setActiveTab('console')} collapsed={!isSidebarOpen} />
          <NavItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} collapsed={!isSidebarOpen} />
        </nav>

        <div className="p-4 border-t border-cyber-border">
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="w-full p-2 hover:bg-cyber-border rounded flex items-center justify-center transition-colors"
          >
            <ChevronRight className={`w-5 h-5 transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-cyber-border bg-cyber-card/50 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyber-muted" />
              <input 
                type="text" 
                placeholder="Search encrypted database..." 
                className="w-full bg-cyber-bg border border-cyber-border rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:border-cyber-accent transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-mono text-cyber-muted">
              <span className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse"></span>
              SYSTEM ONLINE
            </div>
            <button className="relative p-2 hover:bg-cyber-border rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-cyber-card"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-cyber-border">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium">gfbleu@gmail.com</div>
                <div className="text-[10px] text-cyber-muted font-mono uppercase tracking-widest">Admin Access</div>
              </div>
              <div className="w-8 h-8 rounded-full bg-cyber-border border border-cyber-accent/30 overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=gfbleu" alt="Avatar" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Switcher */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto p-8 space-y-8"
              >
                <DashboardView devices={devices} />
              </motion.div>
            )}
            {activeTab === 'devices' && (
              <motion.div 
                key="devices"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto p-8 space-y-8"
              >
                <DevicesView devices={devices} />
              </motion.div>
            )}
            {activeTab === 'tracking' && (
              <motion.div 
                key="tracking"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col"
              >
                <TrackingView 
                  devices={devices}
                  geofences={geofences} 
                  setGeofences={setGeofences} 
                  alerts={alerts} 
                  setAlerts={setAlerts} 
                />
              </motion.div>
            )}
            {activeTab === 'geofencing' && (
              <motion.div 
                key="geofencing"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto p-8 space-y-8"
              >
                <GeofencingView devices={devices} geofences={geofences} setGeofences={setGeofences} />
              </motion.div>
            )}
            {activeTab === 'ghost_tracker' && (
              <motion.div 
                key="ghost_tracker"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto p-8 space-y-8"
              >
                <GhostTrackerView />
              </motion.div>
            )}
            {activeTab === 'console' && (
              <motion.div 
                key="console"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full p-8"
              >
                <ConsoleView />
              </motion.div>
            )}
            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full overflow-y-auto p-8 space-y-8"
              >
                <SettingsView />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function DashboardView({ devices }: { devices: any[] }) {
  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Overview</h1>
          <p className="text-cyber-muted mt-1">Real-time telemetry and security metrics.</p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-cyber-card border border-cyber-border rounded-lg text-xs font-mono flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-cyber-accent" />
            {new Date().toLocaleTimeString()} UTC
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Smartphone} label="Active Devices" value="12" subValue="+2 today" color="cyber-accent" />
        <StatCard icon={Shield} label="Threats Blocked" value="1,284" subValue="99.9% rate" color="cyber-accent" />
        <StatCard icon={Activity} label="Network Load" value="42%" subValue="Stable" color="cyber-accent" />
        <StatCard icon={Cpu} label="System Health" value="94%" subValue="Optimal" color="cyber-accent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Widget */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-cyber-card border border-cyber-border rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyber-accent" />
              Network Activity
            </h3>
            <div className="flex gap-4 text-[10px] font-mono uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-cyber-accent"></div>
                Traffic
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                Threats
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-cyber-accent)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-cyber-accent)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-cyber-border)" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="var(--color-cyber-muted)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="var(--color-cyber-muted)" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--color-cyber-card)', 
                    border: '1px solid var(--color-cyber-border)',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="traffic" 
                  stroke="var(--color-cyber-accent)" 
                  fillOpacity={1} 
                  fill="url(#colorTraffic)" 
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="threats" 
                  stroke="#ef4444" 
                  strokeWidth={2} 
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Logs */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-cyber-card border border-cyber-border rounded-xl flex flex-col"
        >
          <div className="p-6 border-b border-cyber-border">
            <h3 className="font-semibold flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyber-accent" />
              Security Logs
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-[11px]">
            {logs.map((log) => (
              <div key={log.id} className="flex gap-3 group">
                <span className="text-cyber-muted shrink-0">[{log.time}]</span>
                <span className={`
                  ${log.type === 'error' ? 'text-red-500' : ''}
                  ${log.type === 'warning' ? 'text-yellow-500' : ''}
                  ${log.type === 'success' ? 'text-cyber-accent' : ''}
                  ${log.type === 'info' ? 'text-blue-400' : ''}
                `}>
                  {log.msg}
                </span>
              </div>
            ))}
            <div className="pt-2 animate-pulse text-cyber-accent">_</div>
          </div>
          <div className="p-4 border-t border-cyber-border">
            <button className="w-full py-2 text-xs font-mono text-cyber-muted hover:text-cyber-accent transition-colors uppercase tracking-widest">
              View All Logs
            </button>
          </div>
        </motion.div>
      </div>

      {/* Device Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden"
      >
        <div className="p-6 border-b border-cyber-border flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyber-accent" />
            Tracked Devices
          </h3>
          <button className="text-xs text-cyber-accent hover:underline">Manage All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-cyber-border text-[10px] text-cyber-muted uppercase tracking-wider font-mono">
                <th className="px-6 py-4 font-medium">Device ID</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Battery</th>
                <th className="px-6 py-4 font-medium">Signal</th>
                <th className="px-6 py-4 font-medium">Last Seen</th>
                <th className="px-6 py-4 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border">
              {devices.map((device) => (
                <tr key={device.id} className="hover:bg-cyber-border/30 transition-colors group">
                  <td className="px-6 py-4 font-mono text-xs">{device.id}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium">{device.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`
                      inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide
                      ${device.status === 'Secure' ? 'bg-cyber-accent/10 text-cyber-accent' : ''}
                      ${device.status === 'Warning' ? 'bg-yellow-500/10 text-yellow-500' : ''}
                      ${device.status === 'Offline' ? 'bg-cyber-muted/10 text-cyber-muted' : ''}
                    `}>
                      {device.status === 'Secure' && <CheckCircle2 className="w-3 h-3" />}
                      {device.status === 'Warning' && <AlertTriangle className="w-3 h-3" />}
                      {device.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Battery className={`w-4 h-4 ${device.battery < 20 ? 'text-red-500' : 'text-cyber-muted'}`} />
                      <span className="text-xs">{device.battery}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Wifi className="w-4 h-4 text-cyber-muted" />
                      <span className="text-xs">{device.signal}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-cyber-muted">{device.lastSeen}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-1 hover:bg-cyber-border rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </>
  );
}

function DevicesView({ devices }: { devices: any[] }) {
  const [filter, setFilter] = useState('All');

  const filteredDevices = useMemo(() => {
    if (filter === 'All') return devices;
    return devices.filter(d => d.status === filter);
  }, [filter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Device Management</h1>
          <p className="text-cyber-muted mt-1">Inventory and detailed status of all tracked units.</p>
        </div>
        <div className="flex items-center gap-2 bg-cyber-card border border-cyber-border p-1 rounded-lg">
          {['All', 'Secure', 'Warning', 'Offline'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-cyber-accent text-cyber-bg' : 'text-cyber-muted hover:text-cyber-text'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDevices.map((device) => (
          <motion.div
            key={device.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-cyber-card border border-cyber-border rounded-xl p-6 hover:border-cyber-accent/50 transition-colors group"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${device.status === 'Secure' ? 'bg-cyber-accent/10 text-cyber-accent' : 'bg-yellow-500/10 text-yellow-500'}`}>
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold">{device.name}</h3>
                  <p className="text-[10px] font-mono text-cyber-muted uppercase tracking-widest">{device.id}</p>
                </div>
              </div>
              <div className={`w-2 h-2 rounded-full ${device.status === 'Secure' ? 'bg-cyber-accent' : 'bg-yellow-500'} cyber-glow`}></div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-cyber-muted">Operating System</span>
                <span className="font-mono">iOS 17.4.1</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-cyber-muted">IP Address</span>
                <span className="font-mono">192.168.1.104</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-cyber-muted">Last Sync</span>
                <span className="font-mono">{device.lastSeen}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-cyber-border grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Battery className={`w-4 h-4 ${device.battery < 20 ? 'text-red-500' : 'text-cyber-accent'}`} />
                <span className="text-xs font-bold">{device.battery}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-cyber-accent" />
                <span className="text-xs font-bold">{device.signal}</span>
              </div>
            </div>

            <button className="w-full mt-6 py-2 bg-cyber-bg border border-cyber-border rounded-lg text-xs font-bold hover:bg-cyber-border transition-colors">
              Device Details
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function GeofencingView({ devices, geofences, setGeofences }: { devices: any[], geofences: any[], setGeofences: any }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<any>({});

  const handleEdit = (fence: any) => {
    setEditingId(fence.id);
    setEditValues({ ...fence });
  };

  const handleSave = () => {
    setGeofences(geofences.map(f => f.id === editingId ? editValues : f));
    setEditingId(null);
  };

  const removeFence = (id: string) => {
    setGeofences(geofences.filter(f => f.id !== id));
  };

  const bulkUpdateRadius = (radius: number) => {
    setGeofences(geofences.map(f => ({ ...f, radius })));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Geofence Management</h1>
          <p className="text-cyber-muted mt-1">Configure virtual boundaries and alert protocols.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs font-mono text-cyber-muted uppercase tracking-widest">Bulk Radius (m):</div>
          <div className="flex items-center gap-2">
            {[250, 500, 1000, 2000].map(r => (
              <button 
                key={r}
                onClick={() => bulkUpdateRadius(r)}
                className="px-3 py-1 bg-cyber-card border border-cyber-border rounded hover:border-cyber-accent transition-colors text-[10px] font-bold"
              >
                {r}m
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-cyber-border text-[10px] text-cyber-muted uppercase tracking-wider font-mono">
                <th className="px-6 py-4 font-medium">Fence ID</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Coordinates</th>
                <th className="px-6 py-4 font-medium">Radius (m)</th>
                <th className="px-6 py-4 font-medium">Active Devices</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border">
              {geofences.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-cyber-muted font-mono text-xs italic">
                    No geofences defined. Use the Tracking module to place boundaries.
                  </td>
                </tr>
              ) : (
                geofences.map((fence) => (
                  <tr key={fence.id} className="hover:bg-cyber-border/30 transition-colors group">
                    <td className="px-6 py-4 font-mono text-xs">{fence.id}</td>
                    <td className="px-6 py-4">
                      {editingId === fence.id ? (
                        <input 
                          type="text" 
                          value={editValues.name}
                          onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                          className="bg-cyber-bg border border-cyber-accent/50 rounded px-2 py-1 text-sm outline-none w-full"
                        />
                      ) : (
                        <div className="text-sm font-medium">{fence.name}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-[10px] text-cyber-muted">
                      {fence.lat.toFixed(4)}, {fence.lng.toFixed(4)}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === fence.id ? (
                        <input 
                          type="number" 
                          value={editValues.radius}
                          onChange={(e) => setEditValues({ ...editValues, radius: parseInt(e.target.value) })}
                          className="bg-cyber-bg border border-cyber-accent/50 rounded px-2 py-1 text-sm outline-none w-32"
                        />
                      ) : (
                        <div className="text-sm font-bold text-cyber-accent">{fence.radius}m</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex -space-x-2">
                        {devices.slice(0, 3).map((d, i) => (
                          <div key={i} className="w-6 h-6 rounded-full bg-cyber-border border border-cyber-bg flex items-center justify-center text-[8px] font-bold overflow-hidden" title={d.name}>
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${d.id}`} alt="" />
                          </div>
                        ))}
                        <div className="w-6 h-6 rounded-full bg-cyber-accent/20 border border-cyber-bg flex items-center justify-center text-[8px] font-bold text-cyber-accent">
                          +12
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {editingId === fence.id ? (
                          <button 
                            onClick={handleSave}
                            className="p-2 bg-cyber-accent text-cyber-bg rounded-lg hover:opacity-80 transition-opacity"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleEdit(fence)}
                            className="p-2 hover:bg-cyber-border rounded-lg transition-colors text-cyber-muted hover:text-cyber-accent"
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => removeFence(fence.id)}
                          className="p-2 hover:bg-cyber-border rounded-lg transition-colors text-cyber-muted hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Actions Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6">
          <h3 className="font-bold flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            Alert Protocols
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-cyber-bg/50 rounded-lg border border-cyber-border">
              <span className="text-xs">Notify on Entry</span>
              <div className="w-10 h-5 bg-cyber-accent rounded-full relative cursor-pointer"><div className="absolute right-0.5 top-0.5 w-4 h-4 bg-cyber-bg rounded-full"></div></div>
            </div>
            <div className="flex items-center justify-between p-3 bg-cyber-bg/50 rounded-lg border border-cyber-border">
              <span className="text-xs">Notify on Exit</span>
              <div className="w-10 h-5 bg-cyber-border rounded-full relative cursor-pointer"><div className="absolute left-0.5 top-0.5 w-4 h-4 bg-cyber-bg rounded-full"></div></div>
            </div>
          </div>
        </div>
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6">
          <h3 className="font-bold flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-cyber-accent" />
            Geofence Statistics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-cyber-bg/50 rounded-lg border border-cyber-border">
              <div className="text-2xl font-bold text-cyber-accent">{geofences.length}</div>
              <div className="text-[10px] font-mono text-cyber-muted uppercase tracking-widest">Total Zones</div>
            </div>
            <div className="text-center p-4 bg-cyber-bg/50 rounded-lg border border-cyber-border">
              <div className="text-2xl font-bold text-red-500">42</div>
              <div className="text-[10px] font-mono text-cyber-muted uppercase tracking-widest">Daily Alerts</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GhostTrackerView() {
  const parameters = [
    { name: 'Signal Masking', status: 'ENABLED', icon: EyeOff, color: 'text-cyber-accent' },
    { name: 'Predictive Pathing', status: 'ENABLED', icon: Navigation, color: 'text-blue-500' },
    { name: 'Ghost Echoes', status: 'ENABLED', icon: Ghost, color: 'text-purple-500' },
    { name: 'Neural Decryption', status: 'ENABLED', icon: Cpu, color: 'text-yellow-500' },
    { name: 'Stealth Mode', status: 'ENABLED', icon: Shield, color: 'text-red-500' },
    { name: 'AI Core Sync', status: 'ENABLED', icon: Zap, color: 'text-cyber-accent' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Ghost className="w-8 h-8 text-cyber-accent" />
            IA_auto_ghost.traker
          </h1>
          <p className="text-cyber-muted mt-1">Advanced AI-driven stealth tracking and signal obfuscation.</p>
        </div>
        <div className="px-4 py-2 bg-cyber-accent/10 border border-cyber-accent/30 rounded-full flex items-center gap-2 cyber-glow">
          <div className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse"></div>
          <span className="text-xs font-mono font-bold text-cyber-accent uppercase tracking-widest">Module #GH-772: ACTIVATED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AI Core Visualization */}
        <div className="lg:col-span-2 bg-cyber-card border border-cyber-border rounded-xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--color-cyber-accent)_0%,transparent_70%)]"></div>
          </div>
          
          <div className="relative z-10 flex flex-col items-center justify-center h-64">
            <motion.div 
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 180, 360]
              }}
              transition={{ 
                duration: 10, 
                repeat: Infinity, 
                ease: "linear" 
              }}
              className="w-32 h-32 border-2 border-cyber-accent/30 rounded-full flex items-center justify-center relative"
            >
              <div className="absolute inset-0 border-2 border-cyber-accent border-t-transparent rounded-full animate-spin"></div>
              <Ghost className="w-12 h-12 text-cyber-accent animate-pulse" />
            </motion.div>
            <div className="mt-6 text-center">
              <div className="text-xs font-mono text-cyber-muted uppercase tracking-widest mb-1">AI Core Processing</div>
              <div className="text-xl font-bold font-mono">NEURAL_LINK_ESTABLISHED</div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-1 bg-cyber-border rounded-full overflow-hidden">
                <motion.div 
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                  className="h-full w-1/2 bg-cyber-accent"
                ></motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* Parameters List */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-widest text-cyber-muted mb-4">Module Parameters</h3>
          <div className="space-y-3">
            {parameters.map((param, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between p-3 bg-cyber-bg/50 border border-cyber-border rounded-lg group hover:border-cyber-accent transition-colors"
              >
                <div className="flex items-center gap-3">
                  <param.icon className={`w-4 h-4 ${param.color}`} />
                  <span className="text-xs font-medium">{param.name}</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-cyber-accent bg-cyber-accent/10 px-2 py-0.5 rounded">
                  {param.status}
                </span>
              </motion.div>
            ))}
          </div>
          <button className="w-full py-3 mt-4 bg-cyber-accent text-cyber-bg rounded-lg font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity cyber-glow">
            RE-CALIBRATE AI
          </button>
        </div>
      </div>

      {/* Ghost Logs */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6">
        <h3 className="font-bold text-sm uppercase tracking-widest text-cyber-muted mb-4">Ghost Protocol Logs</h3>
        <div className="font-mono text-[10px] space-y-2 max-h-48 overflow-y-auto">
          <div className="text-cyber-accent">[15:51:02] IA_AUTO_GHOST: Initializing stealth handshake...</div>
          <div className="text-cyber-accent">[15:51:05] IA_AUTO_GHOST: Module #GH-772 online.</div>
          <div className="text-cyber-text">[15:51:08] SIGNAL: Masking active on 4 targets.</div>
          <div className="text-cyber-text">[15:51:12] NEURAL: Predictive pathing synchronized with satellite grid.</div>
          <div className="text-yellow-500">[15:51:15] WARNING: Ghost echoes deployed to obfuscate origin.</div>
          <div className="text-cyber-accent">[15:51:20] STATUS: All parameters activated. System nominal.</div>
        </div>
      </div>
    </div>
  );
}

function ConsoleView() {
  const [commands, setCommands] = useState([
    { type: 'system', text: 'CYBER-OPS TERMINAL v9.0.2 INITIALIZED' },
    { type: 'system', text: 'ESTABLISHING SECURE CONNECTION...' },
    { type: 'success', text: 'CONNECTION ESTABLISHED AT 192.168.1.1' },
    { type: 'input', text: 'scan --all-devices' },
    { type: 'output', text: 'Scanning 12 active units...' },
    { type: 'output', text: 'DEV-001: OK' },
    { type: 'output', text: 'DEV-002: WARNING - UNUSUAL TRAFFIC' },
  ]);
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    setCommands([...commands, { type: 'input', text: inputValue }]);
    setInputValue('');
    
    // Fake response
    setTimeout(() => {
      setCommands(prev => [...prev, { type: 'output', text: `Command '${inputValue}' executed successfully.` }]);
    }, 500);
  };

  return (
    <div className="h-full flex flex-col bg-black border border-cyber-border rounded-xl overflow-hidden shadow-2xl">
      <div className="px-4 py-2 bg-cyber-card border-b border-cyber-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyber-accent" />
          <span className="text-[10px] font-mono uppercase tracking-widest">System Console</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-cyber-accent/20 border border-cyber-accent/50"></div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 font-mono text-sm space-y-2">
        {commands.map((cmd, i) => (
          <div key={i} className="flex gap-3">
            {cmd.type === 'input' && <span className="text-cyber-accent shrink-0">$</span>}
            {cmd.type === 'output' && <span className="text-cyber-muted shrink-0">&gt;</span>}
            <span className={`
              ${cmd.type === 'system' ? 'text-blue-400 font-bold' : ''}
              ${cmd.type === 'success' ? 'text-cyber-accent' : ''}
              ${cmd.type === 'input' ? 'text-white' : ''}
              ${cmd.type === 'output' ? 'text-cyber-muted' : ''}
            `}>
              {cmd.text}
            </span>
          </div>
        ))}
        <div className="flex gap-3 items-center">
          <span className="text-cyber-accent">$</span>
          <form onSubmit={handleSubmit} className="flex-1">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus
              className="w-full bg-transparent border-none outline-none text-white focus:ring-0 p-0"
            />
          </form>
        </div>
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-cyber-muted mt-1">Configure your console and security preferences.</p>
      </div>

      <div className="space-y-6">
        <section className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden">
          <div className="p-6 border-b border-cyber-border">
            <h3 className="font-bold flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyber-accent" />
              Security & Authentication
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <SettingItem 
              label="Two-Factor Authentication" 
              description="Add an extra layer of security to your admin account."
              action={<button className="px-4 py-1.5 bg-cyber-accent text-cyber-bg rounded-lg text-xs font-bold">Enable</button>}
            />
            <SettingItem 
              label="Encryption Keys" 
              description="Manage your PGP and SSH keys for secure communication."
              action={<button className="px-4 py-1.5 bg-cyber-bg border border-cyber-border rounded-lg text-xs font-bold">Manage</button>}
            />
            <SettingItem 
              label="Session Timeout" 
              description="Automatically log out after a period of inactivity."
              action={<select className="bg-cyber-bg border border-cyber-border rounded-lg text-xs p-1.5 outline-none"><option>15 minutes</option><option>30 minutes</option></select>}
            />
          </div>
        </section>

        <section className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden">
          <div className="p-6 border-b border-cyber-border">
            <h3 className="font-bold flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyber-accent" />
              Notifications
            </h3>
          </div>
          <div className="p-6 space-y-6">
            <SettingItem 
              label="Threat Alerts" 
              description="Receive immediate notifications when a threat is detected."
              action={<div className="w-10 h-5 bg-cyber-accent rounded-full relative cursor-pointer"><div className="absolute right-0.5 top-0.5 w-4 h-4 bg-cyber-bg rounded-full"></div></div>}
            />
            <SettingItem 
              label="System Health" 
              description="Weekly reports on the health of your tracked devices."
              action={<div className="w-10 h-5 bg-cyber-border rounded-full relative cursor-pointer"><div className="absolute left-0.5 top-0.5 w-4 h-4 bg-cyber-bg rounded-full"></div></div>}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingItem({ label, description, action }: any) {
  return (
    <div className="flex items-center justify-between gap-8">
      <div>
        <div className="text-sm font-bold mb-1">{label}</div>
        <p className="text-xs text-cyber-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

function TrackingView({ devices, geofences, setGeofences, alerts, setAlerts }: { devices: any[], geofences: any[], setGeofences: any, alerts: any[], setAlerts: any }) {
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [isDetailOpen, setDetailOpen] = useState(false);
  const [isGeofenceMode, setGeofenceMode] = useState(false);

  useEffect(() => {
    if (selectedDevice) {
      setDetailOpen(true);
    }
  }, [selectedDevice]);

  // Helper to calculate distance between two points (meters)
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Check for geofence breaches
  useEffect(() => {
    if (geofences.length === 0) return;

    devices.forEach(device => {
      geofences.forEach(fence => {
        const dist = getDistance(device.lat, device.lng, fence.lat, fence.lng);
        const isInside = dist <= fence.radius;
        
        // In a real app, we'd compare with previous state. 
        // For this demo, let's just trigger an alert if it's a "new" detection.
        // We'll use a simple heuristic: if there's no alert for this device/fence combo in the last 10s.
        const recentAlert = alerts.find(a => a.deviceId === device.id && a.fenceId === fence.id && (Date.now() - a.timestamp < 10000));
        
        if (isInside && !recentAlert) {
          const newAlert = {
            id: Math.random().toString(36).substr(2, 9),
            deviceId: device.id,
            deviceName: device.name,
            fenceId: fence.id,
            fenceName: fence.name,
            type: 'ENTRY',
            timestamp: Date.now()
          };
          setAlerts(prev => [newAlert, ...prev].slice(0, 5)); // Keep last 5
        }
      });
    });
  }, [geofences, alerts]);

  const addGeofence = (lat: number, lng: number) => {
    const newFence = {
      id: `GF-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      lat,
      lng,
      radius: 500,
      name: `Zone ${geofences.length + 1}`
    };
    setGeofences([...geofences, newFence]);
    setGeofenceMode(false);
  };

  const removeGeofence = (id: string) => {
    setGeofences(geofences.filter(f => f.id !== id));
  };

  const breachedFenceIds = useMemo(() => {
    const breached = new Set<string>();
    devices.forEach(device => {
      geofences.forEach(fence => {
        const dist = getDistance(device.lat, device.lng, fence.lat, fence.lng);
        if (dist <= fence.radius) {
          breached.add(fence.id);
        }
      });
    });
    return breached;
  }, [devices, geofences]);

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
      {/* Map Area */}
      <div className="flex-1 relative bg-cyber-bg">
        <MapContainer 
          center={[48.8566, 2.3522]} 
          zoom={13} 
          style={{ height: '100%', width: '100%', filter: 'invert(100%) hue-rotate(180deg) brightness(0.9) contrast(0.9)' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          
          {/* Geofences */}
          {geofences.map((fence) => {
            const isBreached = breachedFenceIds.has(fence.id);
            return (
              <Circle 
                key={fence.id}
                center={[fence.lat, fence.lng]}
                radius={fence.radius}
                pathOptions={{ 
                  color: isBreached ? '#ef4444' : 'var(--color-cyber-accent)', 
                  fillColor: isBreached ? '#ef4444' : 'var(--color-cyber-accent)', 
                  fillOpacity: isBreached ? 0.3 : 0.1,
                  dashArray: isBreached ? '0' : '5, 10',
                  className: isBreached ? 'geofence-breached' : ''
                }}
              >
                <Popup className="cyber-popup">
                  <div className="p-2 font-sans">
                    <div className="font-bold text-cyber-bg">{fence.name}</div>
                    <div className="text-[10px] text-cyber-muted font-mono">{fence.id}</div>
                    {isBreached && (
                      <div className="mt-1 text-[10px] text-red-600 font-bold uppercase tracking-widest flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Breach Detected
                      </div>
                    )}
                    <button 
                      onClick={() => removeGeofence(fence.id)}
                      className="mt-2 text-[10px] text-red-500 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </Popup>
              </Circle>
            );
          })}

          {devices.map((device) => (
            <Marker 
              key={device.id} 
              position={[device.lat, device.lng]}
              icon={createCyberIcon(
                device.status === 'Secure' ? 'var(--color-cyber-accent)' : 
                device.status === 'Warning' ? '#eab308' : '#8e9299'
              )}
              eventHandlers={{
                click: () => setSelectedDevice(device),
              }}
            >
              <Popup className="cyber-popup">
                <div className="p-2 font-sans">
                  <div className="font-bold text-cyber-bg">{device.name}</div>
                  <div className="text-[10px] text-cyber-muted font-mono">{device.id}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <Battery className="w-3 h-3 text-cyber-bg" />
                    <span className="text-xs text-cyber-bg">{device.battery}%</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
          <MapController selectedDevice={selectedDevice} />
          <GeofenceHandler isActive={isGeofenceMode} onAdd={addGeofence} />
        </MapContainer>

        {/* Map Overlays */}
        <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
          <button 
            onClick={() => setSelectedDevice(null)}
            className="p-3 bg-cyber-card border border-cyber-border rounded-lg hover:bg-cyber-border transition-colors cyber-glow"
          >
            <Crosshair className="w-5 h-5 text-cyber-accent" />
          </button>
          <button 
            onClick={() => setGeofenceMode(!isGeofenceMode)}
            className={`p-3 border rounded-lg transition-all ${isGeofenceMode ? 'bg-cyber-accent text-cyber-bg border-cyber-accent cyber-glow' : 'bg-cyber-card border-cyber-border text-cyber-muted hover:bg-cyber-border'}`}
            title="Add Geofence"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Geofence Mode Indicator */}
        <AnimatePresence>
          {isGeofenceMode && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-6 left-1/2 -translate-x-1/2 z-[1000] bg-cyber-accent text-cyber-bg px-6 py-2 rounded-full font-bold text-xs shadow-lg flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              CLICK ON MAP TO PLACE GEOFENCE
            </motion.div>
          )}
        </AnimatePresence>

        {/* Alerts Overlay */}
        <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-2 pointer-events-none">
          <AnimatePresence>
            {alerts.map((alert) => (
              <motion.div 
                key={alert.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-red-500/90 backdrop-blur-md text-white p-4 rounded-xl shadow-xl border border-red-400/50 w-64 pointer-events-auto"
              >
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold">Geofence Alert</span>
                </div>
                <p className="text-xs font-bold">{alert.deviceName} entered {alert.fenceName}</p>
                <p className="text-[9px] opacity-70 mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-6 left-6 z-[1000] bg-cyber-card/80 backdrop-blur-md border border-cyber-border p-4 rounded-xl max-w-xs">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-2 h-2 rounded-full bg-cyber-accent animate-pulse"></div>
            <span className="text-[10px] font-mono uppercase tracking-widest">Active Signal Tracking</span>
          </div>
          <p className="text-xs text-cyber-muted">Encrypted satellite link established. Latency: 42ms. Precision: &lt;5m.</p>
        </div>

        {/* Detail Panel Overlay */}
        <AnimatePresence>
          {isDetailOpen && selectedDevice && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 h-full w-full sm:w-96 bg-cyber-card border-l border-cyber-border z-[2000] shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-cyber-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-cyber-accent/10 rounded flex items-center justify-center">
                    <Smartphone className="w-4 h-4 text-cyber-accent" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{selectedDevice.name}</h3>
                    <p className="text-[10px] font-mono text-cyber-muted uppercase tracking-widest">{selectedDevice.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setDetailOpen(false)}
                  className="p-2 hover:bg-cyber-border rounded-full transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Mini Map */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">Precise Location</span>
                  <div className="h-48 rounded-xl border border-cyber-border overflow-hidden relative">
                    <MapContainer 
                      center={[selectedDevice.lat, selectedDevice.lng]} 
                      zoom={15} 
                      style={{ height: '100%', width: '100%', filter: 'invert(100%) hue-rotate(180deg) brightness(0.9) contrast(0.9)' }}
                      zoomControl={false}
                      dragging={false}
                      scrollWheelZoom={false}
                      doubleClickZoom={false}
                    >
                      <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                      <Marker position={[selectedDevice.lat, selectedDevice.lng]} icon={createCyberIcon('var(--color-cyber-accent)')} />
                      <MapController selectedDevice={selectedDevice} />
                    </MapContainer>
                    <div className="absolute bottom-2 right-2 z-[1000] bg-cyber-bg/80 px-2 py-1 rounded text-[9px] font-mono border border-cyber-border">
                      {selectedDevice.lat.toFixed(4)}, {selectedDevice.lng.toFixed(4)}
                    </div>
                  </div>
                </div>

                {/* Status Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-cyber-bg/50 border border-cyber-border rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className={`w-4 h-4 ${selectedDevice.status === 'Secure' ? 'text-cyber-accent' : 'text-yellow-500'}`} />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">Status</span>
                    </div>
                    <div className="font-bold text-sm">{selectedDevice.status}</div>
                  </div>
                  <div className="p-4 bg-cyber-bg/50 border border-cyber-border rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Battery className={`w-4 h-4 ${selectedDevice.battery < 20 ? 'text-red-500' : 'text-cyber-accent'}`} />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">Battery</span>
                    </div>
                    <div className="font-bold text-sm">{selectedDevice.battery}%</div>
                  </div>
                  <div className="p-4 bg-cyber-bg/50 border border-cyber-border rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Wifi className="w-4 h-4 text-cyber-accent" />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">Signal</span>
                    </div>
                    <div className="font-bold text-sm">{selectedDevice.signal}</div>
                  </div>
                  <div className="p-4 bg-cyber-bg/50 border border-cyber-border rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-cyber-accent" />
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">Last Seen</span>
                    </div>
                    <div className="font-bold text-sm">{selectedDevice.lastSeen}</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">Remote Commands</span>
                  <div className="space-y-2">
                    <button className="w-full py-3 bg-cyber-border hover:bg-cyber-accent hover:text-cyber-bg transition-all rounded-lg text-xs font-bold flex items-center justify-center gap-2">
                      <Lock className="w-4 h-4" />
                      Lock Device
                    </button>
                    <button className="w-full py-3 border border-cyber-border hover:border-red-500 hover:text-red-500 transition-all rounded-lg text-xs font-bold flex items-center justify-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Wipe Data
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Device List Sidebar (Tracking Specific) */}
      <div className="w-full lg:w-80 bg-cyber-card border-l border-cyber-border flex flex-col overflow-hidden">
        <div className="p-6 border-b border-cyber-border">
          <h3 className="font-semibold flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyber-accent" />
            Active Targets
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {devices.map((device) => (
            <button 
              key={device.id}
              onClick={() => setSelectedDevice(device)}
              className={`
                w-full p-4 rounded-xl border transition-all text-left group
                ${selectedDevice?.id === device.id 
                  ? 'bg-cyber-accent/10 border-cyber-accent/30' 
                  : 'bg-cyber-bg/50 border-cyber-border hover:border-cyber-muted'}
              `}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-cyber-muted">{device.id}</span>
                <span className={`w-2 h-2 rounded-full ${device.status === 'Secure' ? 'bg-cyber-accent' : 'bg-yellow-500'}`}></span>
              </div>
              <div className="font-semibold text-sm mb-1">{device.name}</div>
              <div className="flex items-center justify-between text-[10px] text-cyber-muted">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {device.lat.toFixed(4)}, {device.lng.toFixed(4)}
                </div>
                <span>{device.lastSeen}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function GeofenceHandler({ isActive, onAdd }: { isActive: boolean, onAdd: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (isActive) {
        onAdd(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

function MapController({ selectedDevice }: { selectedDevice: any }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedDevice) {
      map.flyTo([selectedDevice.lat, selectedDevice.lng], 15, {
        duration: 1.5
      });
    }
  }, [selectedDevice, map]);

  return null;
}

function NavItem({ icon: Icon, label, active, onClick, collapsed }: any) {
  return (
    <button 
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all
        ${active 
          ? 'bg-cyber-accent/10 text-cyber-accent border border-cyber-accent/20 cyber-glow' 
          : 'text-cyber-muted hover:text-cyber-text hover:bg-cyber-border/50'}
      `}
    >
      <Icon className={`w-5 h-5 ${active ? 'text-cyber-accent' : ''}`} />
      {!collapsed && (
        <span className="text-sm font-medium tracking-tight">{label}</span>
      )}
    </button>
  );
}

function StatCard({ icon: Icon, label, value, subValue, color }: any) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-cyber-card border border-cyber-border p-6 rounded-xl relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icon className="w-12 h-12" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">{label}</span>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        <div className="text-[10px] font-mono text-cyber-accent">{subValue}</div>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyber-border group-hover:bg-cyber-accent transition-colors"></div>
    </motion.div>
  );
}
