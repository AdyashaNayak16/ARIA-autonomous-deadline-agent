import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, ShieldAlert, Sparkles, Filter, Trash2, Radio, CheckCircle, Database } from 'lucide-react';

export interface MissionLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'critical' | 'success';
  message: string;
}

interface MissionLogProps {
  logs: MissionLogEntry[];
  onClear: () => void;
}

export default function MissionLog({ logs, onClear }: MissionLogProps) {
  const [filter, setFilter] = useState<'all' | 'info' | 'warning' | 'critical' | 'success'>('all');
  const scrollRef = useRef<HTMLDivElement>(null);

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return logs;
    return logs.filter(log => log.level === filter);
  }, [logs, filter]);

  // Auto scroll to the top of list since new entries are appended at the top of the array,
  // or bottom if we reverse it. In our case, new logs are prepended at indices 0 (newest on top),
  // which is extremely standard for continuous HUD feeds. Let's make sure it resets scroll on new entries.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [logs]);

  const levelBadges = {
    info: 'bg-blue-950/80 text-blue-400 border-blue-900/40',
    warning: 'bg-amber-950/80 text-amber-400 border-amber-900/40',
    critical: 'bg-red-950 text-red-400 border-red-500/50 animate-pulse',
    success: 'bg-emerald-950/80 text-emerald-400 border-emerald-900/40'
  };

  const levelIndicators = {
    info: '●',
    warning: '▲',
    critical: '🚨',
    success: '✓'
  };

  return (
    <div id="aria_mission_log_panel" className="bg-[#0B101E] border border-slate-800 rounded-2xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.4)] flex flex-col h-[380px] relative z-10">
      
      {/* Panel header */}
      <div className="bg-[#10162A] border-b border-slate-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center space-x-2">
          <Database className="h-4 w-4 text-blue-500" />
          <div>
            <h2 className="text-xs font-black tracking-widest text-white uppercase">ARIA Autonomous Mission Log</h2>
            <p className="text-[9px] text-slate-500 uppercase font-black tracking-wider mt-0.5">Real-time Decision Stream Telemetry</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-2 self-end sm:self-auto">
          {/* Filters */}
          <div className="flex items-center bg-[#070913] border border-slate-800 px-2 py-1 rounded-lg space-x-1.5">
            <Filter className="h-3 w-3 text-slate-500" />
            <span className="text-[8px] font-black text-slate-500 uppercase mr-1">Filter:</span>
            {(['all', 'info', 'warning', 'critical', 'success'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilter(lvl)}
                className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase transition-all ${
                  filter === lvl
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Reset / Clear */}
          <button
            onClick={onClear}
            className="p-1.5 bg-[#12182B] hover:bg-red-950 border border-slate-800 hover:border-red-900/50 text-slate-400 hover:text-red-400 rounded-lg transition-all"
            title="Flush telemetry stream"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Real-time scrolling terminal screen */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#060912] font-mono text-[10.5px] leading-relaxed relative scroll-smooth"
      >
        {/* Futuristic signal emitter overlay */}
        <div className="absolute top-2 right-4 flex items-center space-x-1.5 text-[8px] font-black text-blue-500/60 uppercase select-none pointer-events-none tracking-widest z-20">
          <Radio className="h-3 w-3 text-blue-500 animate-pulse" />
          <span className="animate-pulse">STREAM ACTIVE</span>
        </div>

        <AnimatePresence initial={false}>
          {filteredLogs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-12"
            >
              <Terminal className="h-7 w-7 text-slate-800 mb-2" />
              <p className="font-bold uppercase tracking-wider">No logged transactions</p>
              <p className="text-[9px] uppercase text-slate-700 mt-1">Awaiting active cockpit operations</p>
            </motion.div>
          ) : (
            filteredLogs.map((log, index) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10, y: -5 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
                className={`p-2.5 rounded-lg border flex items-start gap-3 transition-colors ${
                  log.level === 'critical'
                    ? 'bg-red-950/20 border-red-500/30 text-red-200'
                    : log.level === 'warning'
                    ? 'bg-amber-950/10 border-amber-500/20 text-amber-200'
                    : log.level === 'success'
                    ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-200'
                    : 'bg-[#10162A]/30 border-slate-800/60 text-slate-300'
                } ${index === 0 ? 'border-l-4 border-l-blue-500 shadow-sm' : ''}`}
              >
                {/* Timestamp & Indicator */}
                <div className="flex items-center space-x-1.5 shrink-0 font-bold select-none text-slate-500 text-[9px] mt-0.5">
                  <span className={`text-[10px] ${
                    log.level === 'critical' ? 'text-red-500' :
                    log.level === 'warning' ? 'text-amber-500' :
                    log.level === 'success' ? 'text-emerald-500' : 'text-blue-500'
                  }`}>
                    {levelIndicators[log.level]}
                  </span>
                  <span>[{log.timestamp}]</span>
                </div>

                {/* Log message */}
                <div className="flex-1 min-w-0 font-medium">
                  <span className="break-all whitespace-pre-wrap">{log.message}</span>
                </div>

                {/* Level badge */}
                <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border shrink-0 ${levelBadges[log.level]}`}>
                  {log.level}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Small terminal footer status row */}
      <div className="bg-[#090D1A] border-t border-slate-900 px-4 py-1.5 flex items-center justify-between text-[8px] text-slate-500 uppercase font-bold select-none">
        <span>LOG CHANNELS: INFO / WARNING / CRIT / SUCCESS</span>
        <span className="flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
          <span>Buffer: {logs.length}/50 transactions synced</span>
        </span>
      </div>

    </div>
  );
}
