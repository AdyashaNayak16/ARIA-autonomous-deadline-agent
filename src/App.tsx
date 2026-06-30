import { useState, useEffect, useRef, FormEvent, MouseEvent, useMemo } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Skull,
  Activity,
  AlertTriangle,
  Zap,
  Target,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  Terminal,
  Send,
  Loader2,
  ChevronRight,
  ShieldAlert,
  Flame,
  Gauge,
  HelpCircle,
  TrendingUp,
  Sliders,
  Sparkles,
  Info,
  Clock,
  Briefcase,
  AlertCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  FileText,
  Award,
  Database
} from 'lucide-react';
import MissionLog, { MissionLogEntry } from './components/MissionLog';

// Interfaces
interface Subtask {
  id: string;
  title: string;
  estimatedHours: number;
  critical: boolean;
  completed?: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  difficulty: 'Low' | 'Medium' | 'High';
  daysLeft: number;
  completed: boolean;
  createdAt: string;
  riskScore?: number;
  riskSummary?: string;
  subtasks?: Subtask[];
}

interface PanicMitigation {
  threatLevel: string;
  headlineWarning: string;
  immediateCuts: string[];
  automationShortcuts: string[];
  hourByHourTriage: string[];
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export default function App() {
  // Task state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Mission Log state
  const [missionLogs, setMissionLogs] = useState<MissionLogEntry[]>([
    {
      id: 'log-init-1',
      timestamp: new Date(Date.now() - 300000).toLocaleTimeString(),
      level: 'info',
      message: 'SYS_BOOT: ARIA Tactical Supervisor Cockpit successfully initialized on Node.js.'
    },
    {
      id: 'log-init-2',
      timestamp: new Date(Date.now() - 240000).toLocaleTimeString(),
      level: 'success',
      message: 'DATA_SYNC: Restored active target task backlog from localStorage stream.'
    },
    {
      id: 'log-init-3',
      timestamp: new Date(Date.now() - 180000).toLocaleTimeString(),
      level: 'info',
      message: 'MATRIX_CALC: Calculated baseline flight stress indexes. Target thread load nominal.'
    },
    {
      id: 'log-init-4',
      timestamp: new Date().toLocaleTimeString(),
      level: 'success',
      message: 'SYS_ADVISOR: All telemetry channels green. Awaiting operator input...'
    }
  ]);
  const [autoRedAlertTriggered, setAutoRedAlertTriggered] = useState(false);

  const addMissionLog = (message: string, level: 'info' | 'warning' | 'critical' | 'success' = 'info') => {
    const timeStr = new Date().toLocaleTimeString();
    const newEntry: MissionLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeStr,
      level,
      message
    };
    setMissionLogs(prev => [newEntry, ...prev].slice(0, 50));
  };

  // Voice & Audio controls
  const [isListeningTitle, setIsListeningTitle] = useState(false);
  const [isListeningChat, setIsListeningChat] = useState(false);
  const [muteAudio, setMuteAudio] = useState(false);

  // Mission Debrief states
  const [activeDebriefTask, setActiveDebriefTask] = useState<Task | null>(null);
  const [debriefData, setDebriefData] = useState<{
    performanceScore: number;
    durationEstimated: string;
    tacticalCritique: string;
    lessonsLearned: string[];
  } | null>(null);
  const [isGeneratingDebrief, setIsGeneratingDebrief] = useState(false);

  // Live Stress Index Computation
  const liveStressIndex = useMemo(() => {
    if (tasks.length === 0) return 0;
    const activeTasks = tasks.filter(t => !t.completed);
    if (activeTasks.length === 0) return 15; // Low baseline stress

    let totalWeight = 0;
    let totalCalculatedRisk = 0;

    activeTasks.forEach(t => {
      // Base risk by difficulty
      let baseRisk = t.difficulty === 'High' ? 70 : t.difficulty === 'Medium' ? 45 : 20;
      
      // Days left modifier
      let daysMod = 0;
      if (t.daysLeft <= 1) daysMod = 25;
      else if (t.daysLeft <= 3) daysMod = 15;
      else if (t.daysLeft <= 5) daysMod = 5;
      else if (t.daysLeft >= 10) daysMod = -10;

      // Subtask completeness modifier
      let subtaskMod = 1.0;
      if (t.subtasks && t.subtasks.length > 0) {
        const completedCount = t.subtasks.filter(s => s.completed).length;
        subtaskMod = 1.0 - (completedCount / t.subtasks.length) * 0.45;
      }

      const taskRisk = Math.max(5, Math.min(100, (baseRisk + daysMod) * subtaskMod));
      const weight = t.difficulty === 'High' ? 1.5 : t.difficulty === 'Medium' ? 1.0 : 0.7;

      totalWeight += weight;
      totalCalculatedRisk += taskRisk * weight;
    });

    let aggregate = Math.round(totalCalculatedRisk / totalWeight);

    // Scaling penalty for high concurrency
    if (activeTasks.length > 3) {
      aggregate += (activeTasks.length - 3) * 5;
    }

    return Math.min(100, Math.max(0, aggregate));
  }, [tasks]);

  // Derived Red Alert state
  const isRedAlert = liveStressIndex >= 80;

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDaysLeft, setNewDaysLeft] = useState(5);
  const [newDifficulty, setNewDifficulty] = useState<'Low' | 'Medium' | 'High'>('Medium');

  // Daily Focus lock
  const [focusTerm, setFocusTerm] = useState('Optimize React Render Cycle');
  const [isEditingFocus, setIsEditingFocus] = useState(false);
  const [focusInput, setFocusInput] = useState('');

  // Stop-watch timer for current focus session
  const [focusSeconds, setFocusSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Cockpit overall telemetry stats
  const [compositeRisk, setCompositeRisk] = useState(35);
  const [fatigueScore, setFatigueScore] = useState(40);
  const [deficitScore, setDeficitScore] = useState(25);
  const [telemetryStatus, setTelemetryStatus] = useState('NOMINAL');
  const [tacticalAppraisal, setTacticalAppraisal] = useState('System parameters standard. Velocity matches planned output curve.');
  const [directives, setDirectives] = useState<string[]>([
    'Prune obsolete client requests from backlog.',
    'Keep cognitive focus locked under 3 parallel streams.',
    'Monitor sleep metrics; fatigue rating trending upward.'
  ]);

  // Loading states
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [isAssessingRisk, setIsAssessingRisk] = useState(false);
  const [isMitigatingPanic, setIsMitigatingPanic] = useState(false);
  const [isChatting, setIsChatting] = useState(false);

  // Panic Mode state
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [panicReason, setPanicReason] = useState('');
  const [panicMitigation, setPanicMitigation] = useState<PanicMitigation | null>(null);

  // Chat/Terminal advisor state
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Clock
  const [currentUtcTime, setCurrentUtcTime] = useState('');

  // Set default initial demo data so the cockpit looks impressive and functional instantly
  useEffect(() => {
    // Generate actual current date representation
    const now = new Date();
    const mockTasks: Task[] = [
      {
        id: 'task-1',
        title: 'Refactor WASM Cryptographic Core',
        description: 'Optimize Rust compilation size and eliminate high-density memory allocations.',
        difficulty: 'High',
        daysLeft: 3,
        completed: false,
        createdAt: now.toISOString(),
        riskScore: 78,
        riskSummary: 'High-density logic module with less than 72 hours left. Scope compression recommended.',
        subtasks: [
          { id: 'sub-1-1', title: 'Audit alloc profiles in WASM', estimatedHours: 4, critical: true, completed: true },
          { id: 'sub-1-2', title: 'Compile using lto and opt-level=z', estimatedHours: 2, critical: false, completed: false },
          { id: 'sub-1-3', title: 'Run stress test under extreme payload', estimatedHours: 5, critical: true, completed: false },
          { id: 'sub-1-4', title: 'Verify signature latency curves', estimatedHours: 3, critical: false, completed: false }
        ]
      },
      {
        id: 'task-2',
        title: 'Integrate Webhooks for Stripe Event Loop',
        description: 'Establish idempotent receivers for checkout session completions and fail-safe logs.',
        difficulty: 'Medium',
        daysLeft: 8,
        completed: false,
        createdAt: now.toISOString(),
        riskScore: 32,
        riskSummary: 'Standard microservice integration. Risk level guarded; watch for concurrent retry floods.',
        subtasks: [
          { id: 'sub-2-1', title: 'Draft schema for webhook logs', estimatedHours: 2, critical: false, completed: true },
          { id: 'sub-2-2', title: 'Configure signature matching middleware', estimatedHours: 3, critical: true, completed: true },
          { id: 'sub-2-3', title: 'Write local payload injection emulator', estimatedHours: 4, critical: false, completed: false }
        ]
      },
      {
        id: 'task-3',
        title: 'Deploy End-to-End Key Rotation Service',
        description: 'Rotate server certificates and secret keys across high-availability clusters.',
        difficulty: 'High',
        daysLeft: 12,
        completed: true,
        createdAt: now.toISOString(),
        riskScore: 10,
        riskSummary: 'Rotation task fully executed. System certificates marked as valid and hardened.',
        subtasks: [
          { id: 'sub-3-1', title: 'Verify client handshakes with TLS 1.3', estimatedHours: 2, critical: true, completed: true }
        ]
      }
    ];

    const savedTasks = localStorage.getItem('aria_tasks');
    const savedFocus = localStorage.getItem('aria_focus');
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        setTasks(mockTasks);
      }
    } else {
      setTasks(mockTasks);
      localStorage.setItem('aria_tasks', JSON.stringify(mockTasks));
    }

    if (savedFocus) {
      setFocusTerm(savedFocus);
    }

    // Default chat greetings from ARIA
    setChatHistory([
      {
        role: 'model',
        text: 'System online. Onboard Real-time Intelligence Advisor (ARIA) ready to triage deadline risks. Task matrices integrated. State your query.',
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  }, []);

  // Save tasks and focus state helper
  const saveTasks = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
    localStorage.setItem('aria_tasks', JSON.stringify(updatedTasks));
  };

  // Clock tick
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentUtcTime(d.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Focus Timer controls
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setFocusSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning]);

  // Handle chat auto scroll
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Alarm synthesizer for Red Alert warning systems
  const playAlarmSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.15);
      osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.42);
    } catch (e) {
      console.warn("AudioContext not allowed or initialized by browser rules:", e);
    }
  };

  // Red Alert periodic alarm effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRedAlert && !muteAudio) {
      playAlarmSound();
      interval = setInterval(() => {
        playAlarmSound();
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRedAlert, muteAudio]);

  // Automatic Red Alert Emergency Reallocation Mitigation Plan Generator
  const triggerAutoEmergencyMitigation = async () => {
    setIsPanicMode(true);
    setIsMitigatingPanic(true);
    
    // Automatically set panic reasoning
    const warningReason = `CRITICAL THREAT: Stress index exceeded safe limit (Current Index: ${liveStressIndex}%). System automatic backup.`;
    setPanicReason(warningReason);
    
    addMissionLog(`🚨 RED ALERT: Stress index exceeded 80% threshold (CURRENT: ${liveStressIndex}%). Auto-dispatching emergency reallocation algorithm.`, 'critical');
    
    try {
      const activePendingTasks = tasks.filter(t => !t.completed);
      const response = await fetch('/api/panic-mitigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: activePendingTasks,
          panicReason: warningReason
        })
      });

      if (!response.ok) throw new Error('Emergency processor failure.');
      const data = await response.json();
      setPanicMitigation(data);
      addMissionLog(`⚡ EMERGENCY ALLOCATION COMPLETE: Threat level classified as ${data.threatLevel || 'CRITICAL'}. Plan loaded into Cockpit.`, 'success');
      
      // Instantly upgrade cockpit status to alarm level
      setCompositeRisk(98);
      setTelemetryStatus('CATASTROPHIC COCKPIT');
    } catch (err) {
      console.error(err);
      addMissionLog('⚠️ EMERGENCY REALLOCATION TIMEOUT. Falling back to safe contingency template.', 'warning');
      // Fallback
      setPanicMitigation({
        threatLevel: "CRITICAL",
        headlineWarning: "STRESS LIMIT EXCEEDED. Backlog stream density threatening deadline integrity. Dispatching safe containment contingency.",
        immediateCuts: [
          "Postpone non-essential minor cosmetic refactors.",
          "Limit active telemetry reviews to 1 cycle per hour."
        ],
        automationShortcuts: [
          "Deploy boilerplate mock frameworks to bypass integration blocking.",
          "Use automated script runners for verification cycles."
        ],
        hourByHourTriage: [
          "Secure core WASM layer integration.",
          "Execute unit sanity specs on main loops.",
          "Validate state machine transition flows.",
          "Execute client synchronization checkpoints."
        ]
      });
    } finally {
      setIsMitigatingPanic(false);
    }
  };

  // Watch for Red Alert transitions to auto-trigger the emergency reallocation plan
  useEffect(() => {
    if (isRedAlert) {
      if (!autoRedAlertTriggered) {
        setAutoRedAlertTriggered(true);
        triggerAutoEmergencyMitigation();
      }
    } else {
      setAutoRedAlertTriggered(false);
    }
  }, [isRedAlert, autoRedAlertTriggered, tasks, liveStressIndex]);

  // Speech Recognition Service
  const startSpeechRecognition = (target: 'title' | 'chat') => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser Speech Recognition not supported in this environment frame.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    if (target === 'title') {
      setIsListeningTitle(true);
    } else {
      setIsListeningChat(true);
    }

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      if (target === 'title') {
        setNewTitle(text);
      } else {
        setChatInput(text);
      }
    };

    recognition.onend = () => {
      setIsListeningTitle(false);
      setIsListeningChat(false);
    };

    recognition.onerror = (err: any) => {
      console.error("Speech Recognition error:", err);
      setIsListeningTitle(false);
      setIsListeningChat(false);
    };

    recognition.start();
  };

  // Mission debrief generator fetch
  const triggerMissionDebrief = async (task: Task) => {
    setActiveDebriefTask(task);
    setIsGeneratingDebrief(true);
    setDebriefData(null);
    
    try {
      const response = await fetch('/api/debrief-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          difficulty: task.difficulty,
          daysLeft: task.daysLeft,
          subtasksCount: task.subtasks?.length || 0,
          completedSubtasksCount: task.subtasks?.filter(s => s.completed).length || 0
        })
      });

      if (!response.ok) throw new Error("Debrief calculation link failed.");
      const data = await response.json();
      setDebriefData(data);
      addMissionLog(`TACTICAL DEBRIEF COMPILED: "${task.title}" analyzed with performance rating of ${data.performanceScore}%.`, 'success');
      
      // Success chime sound
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          [523.25, 659.25, 783.99].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
            gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.08 + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.08);
            osc.stop(ctx.currentTime + idx * 0.08 + 0.45);
          });
        }
      } catch (_) {}
    } catch (err) {
      console.error(err);
      addMissionLog(`TACTICAL DEBRIEF LOCALIZED: Local telemetry used to debrief "${task.title}".`, 'warning');
      // Fallback local calculations
      setDebriefData({
        performanceScore: task.difficulty === 'High' ? 95 : 84,
        durationEstimated: "7h 15m",
        tacticalCritique: "Task successfully eliminated from the active telemetry stream. Focus retained and objectives secured on schedule.",
        lessonsLearned: [
          "Retain immediate scope boundaries to prevent lateral time slippage.",
          "Secure micro-milestone tracking on future high-complexity paths.",
          "Sustain focus lock ratios during operational peaks."
        ]
      });
    } finally {
      setIsGeneratingDebrief(false);
    }
  };

  // Add Task
  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTitle,
      description: newDesc,
      difficulty: newDifficulty,
      daysLeft: Number(newDaysLeft) || 3,
      completed: false,
      createdAt: new Date().toISOString(),
      subtasks: []
    };

    const updated = [newTask, ...tasks];
    saveTasks(updated);
    setSelectedTaskId(newTask.id);
    addMissionLog(`INITIALIZED NEW STREAM: "${newTask.title}" [${newTask.difficulty} DIFFICULTY]`, 'info');

    // Reset inputs
    setNewTitle('');
    setNewDesc('');
    setNewDaysLeft(5);
    setNewDifficulty('Medium');

    // Trigger AI Risk Telemetry auto recalibration after adding a task
    reassessScheduleRisk(updated);
  };

  // Delete Task
  const handleDeleteTask = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    const deletedTask = tasks.find(t => t.id === id);
    const filtered = tasks.filter(t => t.id !== id);
    if (selectedTaskId === id) {
      setSelectedTaskId(null);
    }
    saveTasks(filtered);
    if (deletedTask) {
      addMissionLog(`PRUNED STREAM: Removed target "${deletedTask.title}" from active decks.`, 'warning');
    }
    reassessScheduleRisk(filtered);
  };

  // Toggle Task Completion
  const handleToggleTask = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    let completedTaskReference: Task | null = null;
    const orig = tasks.find(t => t.id === id);
    const updated = tasks.map(t => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        const updatedTask = {
          ...t,
          completed: nextCompleted,
          riskScore: nextCompleted ? 0 : (t.riskScore || undefined)
        };
        if (nextCompleted) {
          completedTaskReference = updatedTask;
        }
        return updatedTask;
      }
      return t;
    });
    saveTasks(updated);
    reassessScheduleRisk(updated);

    if (orig) {
      addMissionLog(`STREAM STATE RECOVAL: "${orig.title}" set to ${!orig.completed ? 'COMPLETED' : 'REOPENED'}`, !orig.completed ? 'success' : 'warning');
    }

    if (completedTaskReference) {
      triggerMissionDebrief(completedTaskReference);
    }
  };

  // Toggle Subtask Completion
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    let completedTaskReference: Task | null = null;
    const origTask = tasks.find(t => t.id === taskId);
    const origSub = origTask?.subtasks?.find(s => s.id === subtaskId);
    
    const updated = tasks.map(t => {
      if (t.id === taskId && t.subtasks) {
        const nextSubtasks = t.subtasks.map(s => {
          if (s.id === subtaskId) {
            return { ...s, completed: !s.completed };
          }
          return s;
        });

        const allDone = nextSubtasks.every(s => s.completed);
        const nextCompleted = allDone ? true : t.completed;
        
        const updatedTask = {
          ...t,
          subtasks: nextSubtasks,
          completed: nextCompleted,
          riskScore: nextCompleted ? 0 : (t.riskScore || undefined)
        };

        if (nextCompleted && !t.completed) {
          completedTaskReference = updatedTask;
        }
        return updatedTask;
      }
      return t;
    });
    saveTasks(updated);

    if (origTask && origSub) {
      addMissionLog(`SUBTASK TELEMETRY UPDATE: "${origSub.title}" in "${origTask.title}" set to ${!origSub.completed ? 'RESOLVED' : 'PENDING'}`, 'info');
    }

    if (completedTaskReference) {
      triggerMissionDebrief(completedTaskReference);
    }
  };

  // ARIA AI Task Breakdown Trigger
  const handleAIBreakdown = async (taskId: string) => {
    const targetTask = tasks.find(t => t.id === taskId);
    if (!targetTask) return;

    setIsBreakingDown(true);
    try {
      const response = await fetch('/api/breakdown-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: targetTask.title,
          description: targetTask.description,
          daysLeft: targetTask.daysLeft,
          difficulty: targetTask.difficulty
        })
      });

      if (!response.ok) throw new Error('API communication link lost.');
      const data = await response.json();

      const updated = tasks.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            riskScore: data.riskScore,
            riskSummary: data.riskSummary,
            subtasks: data.subtasks.map((s: any) => ({ ...s, completed: false }))
          };
        }
        return t;
      });

      saveTasks(updated);
      addMissionLog(`COGNITIVE BREAKDOWN COMPLETE: Target stream "${targetTask.title}" split into ${data.subtasks?.length || 4} milestones.`, 'success');
      reassessScheduleRisk(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setIsBreakingDown(false);
    }
  };

  // Recalibrate / Assess overall schedule risk
  const reassessScheduleRisk = async (currentTasksList: Task[] = tasks) => {
    setIsAssessingRisk(true);
    try {
      const response = await fetch('/api/assess-risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: currentTasksList,
          focusTerm
        })
      });

      if (!response.ok) throw new Error('Risk evaluation stream offline.');
      const data = await response.json();

      setCompositeRisk(data.compositeRiskScore ?? 35);
      setFatigueScore(data.fatigueRiskScore ?? 40);
      setDeficitScore(data.timeDeficitScore ?? 25);
      setTelemetryStatus(data.telemetryStatus || 'NOMINAL');
      setTacticalAppraisal(data.tacticalAppraisal || '');
      setDirectives(data.directives || []);
      addMissionLog(`COCKPIT RECALIBRATION: Calculated Stress composite at ${data.compositeRiskScore ?? 35}% | Telemetry: ${data.telemetryStatus || 'NOMINAL'}`, 'info');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAssessingRisk(false);
    }
  };

  // Panic Mode MITIGATION Request
  const handlePanicMitigateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!panicReason.trim()) return;

    setIsMitigatingPanic(true);
    try {
      const response = await fetch('/api/panic-mitigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: tasks.filter(t => !t.completed),
          panicReason
        })
      });

      if (!response.ok) throw new Error('Emergency processor failure.');
      const data = await response.json();
      setPanicMitigation(data);

      // Instantly crank up overall cockpit risk to match the emergency level
      setCompositeRisk(95);
      setTelemetryStatus('CATASTROPHIC PANEL');
    } catch (err) {
      console.error(err);
    } finally {
      setIsMitigatingPanic(false);
    }
  };

  // Trigger Panic Toggle
  const handleTogglePanicMode = () => {
    const nextState = !isPanicMode;
    setIsPanicMode(nextState);
    if (!nextState) {
      // Clear current panic state details
      setPanicReason('');
      setPanicMitigation(null);
      reassessScheduleRisk();
    } else {
      setCompositeRisk(88);
      setTelemetryStatus('CRITICAL THREAT');
    }
  };

  // Terminal advisor chat submit
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMsgText = chatInput;
    setChatInput('');

    const timestamp = new Date().toLocaleTimeString();
    const updatedHistory = [
      ...chatHistory,
      { role: 'user' as const, text: userMsgText, timestamp }
    ];
    setChatHistory(updatedHistory);
    setIsChatting(true);
    addMissionLog(`OPERATOR CHAT TRANSMISSION: "${userMsgText.slice(0, 45)}${userMsgText.length > 45 ? '...' : ''}"`, 'info');

    try {
      const response = await fetch('/api/chat-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: updatedHistory.slice(-8), // Keep window context small
          userMessage: userMsgText,
          tasks
        })
      });

      if (!response.ok) throw new Error('Communication signal degraded.');
      const data = await response.json();

      setChatHistory(prev => [
        ...prev,
        { role: 'model', text: data.text, timestamp: new Date().toLocaleTimeString() }
      ]);
      addMissionLog('ARIA INTEL DEPLOYED: Dispatched tactical advice to command terminal.', 'success');
    } catch (e: any) {
      setChatHistory(prev => [
        ...prev,
        { role: 'model', text: `ERROR: ${e.message || 'Signal disruption. Re-establish interface link.'}`, timestamp: new Date().toLocaleTimeString() }
      ]);
      addMissionLog('ARIA COMMAND SIGNAL FAULT: Onboard advisor connection degraded.', 'warning');
    } finally {
      setIsChatting(false);
    }
  };

  // Lock Focus
  const handleSaveFocus = () => {
    if (focusInput.trim()) {
      setFocusTerm(focusInput);
      localStorage.setItem('aria_focus', focusInput);
      setIsEditingFocus(false);
      reassessScheduleRisk();
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  return (
    <div id="aria_cockpit" className={`min-h-screen font-mono text-slate-200 selection:bg-blue-600 selection:text-white transition-all duration-500 relative ${
      isRedAlert 
        ? 'bg-[#180408] ring-8 ring-red-600 ring-inset shadow-[0_0_60px_rgba(239,68,68,0.5)] animate-[pulse_2s_infinite]' 
        : isPanicMode 
        ? 'bg-[#0E0509]' 
        : 'bg-[#080B14]'
    }`}>
      
      {/* RED ALERT WARN BANNER */}
      {isRedAlert && (
        <div className="bg-red-600 border-b-2 border-red-400 text-white px-4 py-3 text-center flex items-center justify-between font-mono animate-pulse text-xs uppercase font-extrabold relative z-30 shadow-[0_4px_30px_rgba(239,68,68,0.5)]">
          <div className="flex items-center space-x-2 mx-auto">
            <ShieldAlert className="h-4.5 w-4.5 text-white animate-bounce shrink-0" />
            <span className="tracking-widest font-black text-white">⚠ RED ALERT - CRITICAL THREAT DETECTED (STRESS: {liveStressIndex}%)</span>
          </div>
          <button 
            type="button"
            onClick={() => setMuteAudio(!muteAudio)}
            className="px-2.5 py-1 rounded bg-red-950/80 hover:bg-red-900 border border-red-300 text-[10px] text-white font-bold transition-all shrink-0 uppercase flex items-center space-x-1"
          >
            {muteAudio ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 animate-bounce" />}
            <span>{muteAudio ? 'Unmute' : 'Mute'}</span>
          </button>
        </div>
      )}

      {/* GLOW OVERLAYS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {isRedAlert ? (
          <div className="absolute inset-0 bg-red-950/10 animate-[pulse_1.5s_infinite]"></div>
        ) : isPanicMode ? (
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-red-950/20 rounded-full blur-[150px] animate-pulse"></div>
        ) : (
          <>
            <div className="absolute top-0 left-1/3 w-[600px] h-[500px] bg-blue-950/10 rounded-full blur-[140px]"></div>
            <div className="absolute bottom-1/4 right-10 w-[400px] h-[400px] bg-indigo-950/10 rounded-full blur-[120px]"></div>
          </>
        )}
      </div>

      {/* TOP FLIGHT HUD / HEADER */}
      <header id="hud_bar" className={`relative border-b py-3 px-4 sm:px-6 z-10 transition-colors duration-500 ${
        isRedAlert ? 'bg-red-950/30 border-red-900/50' : isPanicMode ? 'bg-red-950/20 border-red-900/40' : 'bg-[#0B1020]/90 border-slate-800'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* LOGO AND TELEMETRY HEARTBEAT */}
          <div className="flex items-center space-x-4">
            <div className={`p-2.5 rounded-lg border transition-all duration-500 ${
              isRedAlert 
                ? 'bg-red-950/80 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse'
                : isPanicMode 
                ? 'bg-red-950/60 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse' 
                : 'bg-blue-950/40 border-blue-500/40 text-blue-400'
            }`}>
              <Skull className={`h-6 w-6 ${isPanicMode || isRedAlert ? 'animate-bounce' : ''}`} />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h1 className="text-lg font-black tracking-wider text-white uppercase">ARIA // Core</h1>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border animate-pulse ${
                  isRedAlert 
                    ? 'bg-red-950 border-red-500 text-red-400' 
                    : isPanicMode 
                    ? 'bg-red-950 border-red-500/40 text-red-400' 
                    : 'bg-blue-950 border-blue-500/30 text-blue-400'
                }`}>
                  {isRedAlert ? 'RED ALERT REDIRECT' : isPanicMode ? 'OVERLOAD MODE TRIGGERED' : 'SYS NOMINAL'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">AUTONOMOUS RISK ASSESSMENT FLIGHT CONTROLLER</p>
            </div>
          </div>

          {/* TELEMETRY READOUTS */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] text-slate-400">
            <div className="flex items-center space-x-2 bg-[#0F1527] px-3 py-1.5 rounded border border-slate-800">
              <Activity className="h-3.5 w-3.5 text-blue-400" />
              <span>COGNITIVE VELOCITY: <strong className="text-white">OPTIMAL</strong></span>
            </div>
            <div className="flex items-center space-x-2 bg-[#0F1527] px-3 py-1.5 rounded border border-slate-800">
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              <span>UTC CHRONO: <strong className="text-slate-200">{currentUtcTime || 'LOADING..'}</strong></span>
            </div>
            
            {/* PANIC FLIGHT CONTROL BUTTON */}
            <button
              id="panic_hud_toggle"
              onClick={handleTogglePanicMode}
              className={`px-4 py-1.5 rounded text-xs font-black tracking-widest uppercase transition-all duration-300 border flex items-center space-x-2 ${
                isPanicMode
                  ? 'bg-emerald-900/30 hover:bg-emerald-900/50 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                  : 'bg-red-900/30 hover:bg-red-900/60 border-red-500/50 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{isPanicMode ? 'STAND DOWN PANIC' : 'PANIC INTRUSION'}</span>
            </button>
          </div>

        </div>
      </header>

      {/* PROMINENT LIVE STRESS INDEX HUD */}
      <section className="bg-[#0D1226]/50 border-b border-slate-800/80 py-4 px-4 sm:px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 w-full md:w-auto">
            <div className={`p-2 rounded-lg border ${
              isRedAlert 
                ? 'bg-red-950 text-red-400 border-red-500 animate-pulse' 
                : 'bg-blue-950/40 text-blue-400 border-blue-500/20'
            }`}>
              <Flame className={`h-5 w-5 ${isRedAlert ? 'animate-bounce' : ''}`} />
            </div>
            <div>
              <h2 className="text-xs font-black tracking-widest text-slate-300 uppercase">Live Cockpit Stress Index</h2>
              <p className="text-[10px] text-slate-500 uppercase font-bold mt-0.5">DEADLINE OVERLOAD PROBABILITY READOUT</p>
            </div>
          </div>
          
          <div className="w-full md:flex-1 max-w-xl bg-slate-950 rounded-full h-5 border border-slate-800 overflow-hidden flex items-center relative">
            <div 
              className={`h-full transition-all duration-500 ${
                isRedAlert 
                  ? 'bg-gradient-to-r from-red-600 to-rose-500 animate-pulse' 
                  : liveStressIndex >= 50 
                  ? 'bg-gradient-to-r from-yellow-500 to-amber-600' 
                  : 'bg-gradient-to-r from-blue-500 to-indigo-600'
              }`}
              style={{ width: `${liveStressIndex}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white uppercase drop-shadow">
              Stress Index: {liveStressIndex}% &bull; {
                isRedAlert 
                  ? 'OVERLOAD COLLAPSE IMMINENT' 
                  : liveStressIndex >= 50 
                  ? 'HIGH PRESSURE VECTOR' 
                  : 'NOMINAL OPERATION FLOW'
              }
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className={`text-[10px] font-mono px-2.5 py-1 rounded uppercase font-black tracking-widest border ${
              isRedAlert 
                ? 'bg-red-950 border-red-500 text-red-400 animate-pulse' 
                : liveStressIndex >= 50 
                ? 'bg-amber-950 border-amber-500/40 text-amber-400' 
                : 'bg-blue-950/40 border-blue-500/20 text-blue-400'
            }`}>
              {isRedAlert ? 'RED ALERT STATUS' : liveStressIndex >= 50 ? 'STRESSED STATUS' : 'CALM STATUS'}
            </span>
          </div>
        </div>
      </section>

      {/* COCKPIT STATS / RISK RINGS */}
      <section id="cockpit_hud_rings" className={`border-b transition-colors duration-500 ${
        isRedAlert ? 'bg-red-950/10 border-red-950/50' : isPanicMode ? 'bg-red-950/5 border-red-950' : 'bg-[#0B1020]/30 border-slate-800/60'
      } py-6`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            
            {/* COMPOSITE COCKPIT RISK RING */}
            <div id="stat_ring_risk" className="bg-[#0B101E] border border-slate-800 rounded-xl p-4 flex items-center space-x-4 relative overflow-hidden">
              <div className="relative flex-shrink-0 w-20 h-20">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${isRedAlert ? 'text-red-500 animate-pulse' : isPanicMode ? 'text-red-500' : 'text-blue-500'}`}
                    strokeDasharray={`${liveStressIndex}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-black text-white">{liveStressIndex}%</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Schedule Risk</h3>
                <p className="text-[10px] text-slate-500 mt-1 uppercase">BACKLOG THREAT LOAD LEVEL</p>
                <div className="mt-1 flex items-center space-x-1.5">
                  <span className={`w-2 h-2 rounded-full ${
                    isRedAlert ? 'bg-red-500 animate-ping' : liveStressIndex > 40 ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}></span>
                  <span className="text-[10px] font-bold text-slate-300 uppercase">
                    {isRedAlert ? 'DANGER CONTEXT' : liveStressIndex > 40 ? 'STABLE GUARD' : 'SECURE FLOW'}
                  </span>
                </div>
              </div>
            </div>

            {/* FATIGUE SCORE RING */}
            <div id="stat_ring_fatigue" className="bg-[#0B101E] border border-slate-800 rounded-xl p-4 flex items-center space-x-4 relative overflow-hidden">
              <div className="relative flex-shrink-0 w-20 h-20">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-amber-500"
                    strokeDasharray={`${fatigueScore}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-black text-white">{fatigueScore}%</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Fatigue Burn</h3>
                <p className="text-[10px] text-slate-500 mt-1 uppercase">ESTIMATED COGNITIVE HEAT</p>
                <div className="mt-1 flex items-center space-x-2">
                  <button 
                    onClick={() => setFatigueScore(Math.max(10, fatigueScore - 10))}
                    className="text-[9px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                  >
                    - COOL
                  </button>
                  <button 
                    onClick={() => setFatigueScore(Math.min(100, fatigueScore + 10))}
                    className="text-[9px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                  >
                    + HEAT
                  </button>
                </div>
              </div>
            </div>

            {/* TIME DEFICIT SCORE RING */}
            <div id="stat_ring_deficit" className="bg-[#0B101E] border border-slate-800 rounded-xl p-4 flex items-center space-x-4 relative overflow-hidden">
              <div className="relative flex-shrink-0 w-20 h-20">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-purple-500"
                    strokeDasharray={`${deficitScore}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-black text-white">{deficitScore}%</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Time Deficit</h3>
                <p className="text-[10px] text-slate-500 mt-1 uppercase">ESTIMATED OVERDUE SLIPPAGE</p>
                <div className="mt-1 flex items-center space-x-2">
                  <button 
                    onClick={() => setDeficitScore(Math.max(0, deficitScore - 10))}
                    className="text-[9px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                  >
                    - DROP
                  </button>
                  <button 
                    onClick={() => setDeficitScore(Math.min(100, deficitScore + 10))}
                    className="text-[9px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                  >
                    + RISK
                  </button>
                </div>
              </div>
            </div>

            {/* QUICK TELEMETRY ACTION PANEL */}
            <div className="bg-[#12182B] border border-slate-800/80 rounded-xl p-3.5 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                  <Sliders className="h-3 w-3 text-blue-500" />
                  <span>Onboard System Engine</span>
                </span>
                <span className="text-[9px] text-blue-400 animate-pulse">● FEED ACTIVE</span>
              </div>
              <p className="text-[10px] text-slate-300 mt-1.5 line-clamp-2 italic leading-relaxed">
                "{tacticalAppraisal || 'Scanning tasks list...'}"
              </p>
              <div className="mt-2 text-right">
                <button
                  id="recalibrate_telemetry_btn"
                  onClick={() => reassessScheduleRisk()}
                  disabled={isAssessingRisk}
                  className="text-[9px] px-2.5 py-1 bg-blue-950 hover:bg-blue-900 text-blue-300 hover:text-white border border-blue-800/40 rounded transition-all inline-flex items-center space-x-1 font-bold uppercase"
                >
                  {isAssessingRisk ? (
                    <>
                      <Loader2 className="h-2.5 w-2.5 animate-spin" />
                      <span>Syncing...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-2.5 w-2.5" />
                      <span>Recalibrate Telemetry</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* MAIN COCKPIT BODY LAYOUT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* PANIC ALERT BOARD */}
        <AnimatePresence>
          {isPanicMode && (
            <motion.div
              id="panic_board_overlay"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-gradient-to-r from-red-950/40 to-black border-2 border-red-500 rounded-2xl p-6 mb-8 shadow-[0_0_30px_rgba(239,68,68,0.15)] relative overflow-hidden"
            >
              <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 opacity-5 text-red-500">
                <ShieldAlert className="w-64 h-64" />
              </div>
              <div className="flex items-center space-x-3 text-red-500 pb-3 border-b border-red-900/60 mb-5">
                <Flame className="h-6 w-6 animate-pulse" />
                <h2 className="text-base font-black tracking-widest uppercase">TACTICAL EMERGENCY PANEL: RED PANIC</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Panic Statement Form */}
                <div className="space-y-4">
                  <p className="text-xs text-red-200/80 leading-relaxed">
                    CRITICAL DEADLINE EVASION SEQUENCES ENGAGED. Overwhelmed? State the major bottleneck, current bug, or mental fatigue trigger. ARIA will instantly generate a structural scope mitigation protocol.
                  </p>
                  <form onSubmit={handlePanicMitigateSubmit} className="space-y-3">
                    <div className="relative">
                      <textarea
                        id="panic_reason_input"
                        rows={3}
                        placeholder="Describe the bottleneck (e.g. 'Stuck trying to implement complex crypto code, only 24 hours left, severely fatigued')"
                        value={panicReason}
                        onChange={(e) => setPanicReason(e.target.value)}
                        className="w-full bg-[#181116] border border-red-500/40 focus:border-red-500 text-xs text-slate-100 placeholder-slate-500 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-red-500 leading-relaxed font-mono"
                      />
                    </div>
                    <button
                      id="trigger_mitigation_btn"
                      type="submit"
                      disabled={isMitigatingPanic || !panicReason.trim()}
                      className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-black tracking-wider uppercase py-3 rounded-xl transition-all flex items-center justify-center space-x-2"
                    >
                      {isMitigatingPanic ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>ARIA SOLVING COGNITIVE Backlog...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4" />
                          <span>Generate Emergency Mitigation Escape Plan</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Panic AI response output */}
                <div className="bg-[#1C0D12] border border-red-900/40 rounded-xl p-4 min-h-[160px] flex flex-col justify-between">
                  {isMitigatingPanic && (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-3" />
                      <p className="text-xs text-red-400">Tactical calculations in progress...</p>
                      <p className="text-[10px] text-red-600 uppercase mt-1">Pruning non-essential scope assets</p>
                    </div>
                  )}

                  {!isMitigatingPanic && !panicMitigation && (
                    <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
                      <Info className="h-8 w-8 mb-2 text-red-900" />
                      <p className="text-xs">Awaiting panic telemetry input.</p>
                      <p className="text-[10px] uppercase mt-1">Ready to draft ruthless scope-down guidelines.</p>
                    </div>
                  )}

                  {!isMitigatingPanic && panicMitigation && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-red-950">
                        <span className="text-[10px] font-black text-red-400 tracking-widest uppercase">
                          THREAT RATING: <strong className="text-white bg-red-600 px-1.5 py-0.5 rounded">{panicMitigation.threatLevel}</strong>
                        </span>
                        <span className="text-[9px] text-slate-400">AUTONOMOUS DISPATCH ACTIVE</span>
                      </div>
                      
                      <p className="text-xs font-black text-red-300 italic">
                        "{panicMitigation.headlineWarning}"
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-[11px] font-bold text-red-400 uppercase tracking-wider mb-1.5">1. Ruthless Scope Cuts</h4>
                          <ul className="space-y-1">
                            {panicMitigation.immediateCuts.map((cut, i) => (
                              <li key={i} className="text-[10px] text-slate-300 flex items-start space-x-1.5">
                                <span className="text-red-500">•</span>
                                <span>{cut}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-[11px] font-bold text-red-400 uppercase tracking-wider mb-1.5">2. Automation Shortcuts</h4>
                          <ul className="space-y-1">
                            {panicMitigation.automationShortcuts.map((sc, i) => (
                              <li key={i} className="text-[10px] text-slate-300 flex items-start space-x-1.5">
                                <span className="text-red-500">⚡</span>
                                <span>{sc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-red-950">
                        <h4 className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-1.5">Next 4-Hour Recovery Triage</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {panicMitigation.hourByHourTriage.map((step, i) => (
                            <div key={i} className="bg-red-950/30 p-2 rounded border border-red-900/30">
                              <span className="text-[8px] font-black block text-red-400 uppercase">HOUR {i + 1}</span>
                              <p className="text-[9px] text-slate-200 leading-tight mt-1">{step}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* PRIMARY SPLIT PANEL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 PANELS: Task Matrix and Directives */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* DAILY FOCUS WIDGET */}
            <div id="daily_focus_block" className="bg-[#0B101E] border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 text-slate-800/10 pointer-events-none">
                <Target className="w-24 h-24" />
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <div className="flex items-center space-x-2">
                  <Target className="h-4.5 w-4.5 text-blue-500" />
                  <h2 className="text-xs font-black tracking-widest text-slate-300 uppercase">Primary Focus Core</h2>
                </div>
                <span className="text-[10px] text-blue-400 animate-pulse font-semibold">COGNITIVE LOCK ACTIVE</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  {isEditingFocus ? (
                    <div className="flex items-center space-x-2">
                      <input
                        id="focus_lock_input"
                        type="text"
                        value={focusInput}
                        onChange={(e) => setFocusInput(e.target.value)}
                        placeholder="Enter primary focus area..."
                        className="bg-[#121829] border border-slate-700 text-xs text-white rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500 w-full"
                      />
                      <button
                        id="focus_lock_save"
                        onClick={handleSaveFocus}
                        className="bg-blue-600 hover:bg-blue-700 text-xs text-white px-3 py-1.5 rounded font-bold"
                      >
                        LOCK
                      </button>
                      <button
                        id="focus_lock_cancel"
                        onClick={() => setIsEditingFocus(false)}
                        className="text-xs text-slate-400 hover:text-white px-2 py-1"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p className="text-base font-bold text-white tracking-wide">{focusTerm}</p>
                      <p className="text-[10px] text-slate-500 mt-1 uppercase">REASSESS DAILY OBJECTIVE TO REDUCE COMPRESSION</p>
                    </div>
                  )}
                </div>

                {/* Timer Control Side */}
                <div className="flex items-center space-x-3.5 bg-[#12182B] border border-slate-800/80 px-4 py-2 rounded-xl shrink-0">
                  <div className="text-center">
                    <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider">ELAPSED ENERGY</span>
                    <span className="text-xs font-black text-slate-200">{formatTimer(focusSeconds)}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 border-l border-slate-800 pl-3">
                    <button
                      id="focus_timer_toggle"
                      onClick={() => setIsTimerRunning(!isTimerRunning)}
                      className={`p-1.5 rounded transition-colors ${
                        isTimerRunning 
                          ? 'bg-amber-900/40 text-amber-400 border border-amber-800/40 hover:bg-amber-900/60' 
                          : 'bg-blue-950 text-blue-400 border border-blue-800/40 hover:bg-blue-900/40'
                      }`}
                    >
                      {isTimerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      id="focus_timer_reset"
                      onClick={() => { setIsTimerRunning(false); setFocusSeconds(0); }}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded border border-slate-700/60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {!isEditingFocus && (
                <div className="mt-3.5 pt-3.5 border-t border-slate-800/40 flex justify-between items-center text-[10px] text-slate-400">
                  <span>SYSTEM METRIC TARGET: 4.5h DEPTH FOCUS DAILY</span>
                  <button
                    id="edit_focus_trigger"
                    onClick={() => { setFocusInput(focusTerm); setIsEditingFocus(true); }}
                    className="text-blue-400 hover:text-blue-300 font-bold uppercase tracking-wider"
                  >
                    Modify Target Objectives
                  </button>
                </div>
              )}
            </div>

            {/* FLIGHT DIRECTIVES DISPLAY */}
            <div id="flight_directives_block" className="bg-[#0B101E]/50 border border-slate-800/80 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center space-x-2">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                <span>Active Directives from ARIA Intelligence</span>
              </h3>
              <div className="space-y-2">
                {directives.map((dir, i) => (
                  <div key={i} className="flex items-start space-x-2.5 bg-[#0F1527] px-3 py-2 rounded-lg border border-slate-800/60 text-xs">
                    <span className="text-blue-500 font-bold shrink-0">{i + 1}.</span>
                    <p className="text-slate-300 leading-normal">{dir}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* TASK COCKPIT CONTROL BOARD */}
            <div id="task_matrix_board" className="bg-[#0B101E] border border-slate-800 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800 mb-5">
                <div>
                  <h2 className="text-sm font-black tracking-wider text-white uppercase">Task Priority Matrices</h2>
                  <p className="text-xs text-slate-400 mt-0.5">MANAGE TARGETS AND ENGAGE TACTICAL AI DECONSTRUCTION</p>
                </div>
                <span className="text-xs font-bold text-slate-400">
                  Total Active: <strong className="text-white">{tasks.filter(t => !t.completed).length}</strong>
                </span>
              </div>

              {/* TASK CREATION HUD FORM */}
              <form onSubmit={handleAddTask} className="bg-[#12182B] border border-slate-800 rounded-xl p-4 mb-6 space-y-4">
                <span className="text-[9px] font-black text-blue-400 tracking-widest uppercase block border-b border-slate-800 pb-1.5">
                  DEPLOY NEW TARGET STREAM
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Target Stream Title</label>
                    <div className="relative flex items-center">
                      <input
                        id="task_title_input"
                        type="text"
                        placeholder="e.g. Implement OIDC Authorization Flow"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        required
                        className="w-full bg-[#080B14] border border-slate-800 focus:border-blue-500 text-xs text-white rounded-lg pl-3 pr-10 py-2 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => startSpeechRecognition('title')}
                        className="absolute right-2 text-slate-400 hover:text-white p-1 rounded transition-colors"
                        title="Speak task title"
                      >
                        {isListeningTitle ? (
                          <MicOff className="h-4 w-4 text-red-500 animate-pulse" />
                        ) : (
                          <Mic className="h-4 w-4 hover:text-blue-400" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Context Description</label>
                    <input
                      id="task_desc_input"
                      type="text"
                      placeholder="Key integration specs or stack details..."
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      className="w-full bg-[#080B14] border border-slate-800 focus:border-blue-500 text-xs text-white rounded-lg px-3 py-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Days to Deadline</label>
                    <input
                      id="task_days_input"
                      type="number"
                      min={1}
                      max={365}
                      value={newDaysLeft}
                      onChange={(e) => setNewDaysLeft(Number(e.target.value) || 3)}
                      className="w-full bg-[#080B14] border border-slate-800 focus:border-blue-500 text-xs text-white rounded-lg px-3 py-2 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Complexity Gauge</label>
                    <select
                      id="task_difficulty_select"
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value as any)}
                      className="w-full bg-[#080B14] border border-slate-800 focus:border-blue-500 text-xs text-slate-300 rounded-lg px-3 py-2 focus:outline-none"
                    >
                      <option value="Low">Low (Nominal)</option>
                      <option value="Medium">Medium (Guarded)</option>
                      <option value="High">High (Severe)</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 pt-2">
                    <button
                      id="task_create_submit"
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-xs py-2.5 rounded-lg transition-all flex items-center justify-center space-x-1"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Engage Stream Target</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* ACTIVE TASK ROW DIRECTORY */}
              {tasks.length === 0 ? (
                <div className="py-12 border-2 border-dashed border-slate-800 rounded-xl text-center text-slate-500">
                  <Terminal className="h-8 w-8 mx-auto mb-2 text-slate-700" />
                  <p className="text-xs">No active target streams registered in telemetry.</p>
                  <p className="text-[10px] uppercase mt-1">Deploy a stream above to start supervising.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tasks.map((task) => {
                    const isSelected = selectedTaskId === task.id;
                    const pendingSubtasks = task.subtasks?.filter(s => !s.completed) || [];
                    const completedSubtasks = task.subtasks?.filter(s => s.completed) || [];
                    const progressPercent = task.subtasks && task.subtasks.length > 0 
                      ? Math.round((completedSubtasks.length / task.subtasks.length) * 100) 
                      : (task.completed ? 100 : 0);

                    return (
                      <div
                        id={`task_card_${task.id}`}
                        key={task.id}
                        onClick={() => setSelectedTaskId(task.id)}
                        className={`text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                          isSelected 
                            ? 'bg-[#12182B] border-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.15)]' 
                            : 'bg-[#0E1324] border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start space-x-3">
                            {/* Completion Box Toggle */}
                            <button
                              id={`task_toggle_complete_${task.id}`}
                              onClick={(e) => handleToggleTask(task.id, e)}
                              className="mt-0.5 text-slate-400 hover:text-blue-400 transition-colors shrink-0"
                            >
                              {task.completed ? (
                                <CheckSquare className="h-5 w-5 text-blue-500" />
                              ) : (
                                <Square className="h-5 w-5" />
                              )}
                            </button>
                            <div>
                              <h4 className={`font-bold text-sm leading-tight transition-all ${
                                task.completed ? 'line-through text-slate-500' : 'text-white'
                              }`}>
                                {task.title}
                              </h4>
                              {task.description && (
                                <p className="text-xs text-slate-400 mt-1 line-clamp-1">{task.description}</p>
                              )}
                            </div>
                          </div>

                          {/* Quick delete / labels */}
                          <div className="flex items-center space-x-2 shrink-0">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase border ${
                              task.difficulty === 'High' 
                                ? 'bg-red-950 border-red-900/40 text-red-400' 
                                : task.difficulty === 'Medium' 
                                ? 'bg-amber-950 border-amber-900/40 text-amber-400' 
                                : 'bg-slate-900 border-slate-800 text-slate-400'
                            }`}>
                              {task.difficulty}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">
                              {task.daysLeft}d left
                            </span>
                            <button
                              id={`task_delete_btn_${task.id}`}
                              onClick={(e) => handleDeleteTask(task.id, e)}
                              className="text-slate-500 hover:text-red-400 p-1 rounded transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Progress meter bar */}
                        {task.subtasks && task.subtasks.length > 0 && (
                          <div className="mt-3.5 pt-2 border-t border-slate-800/40">
                            <div className="flex justify-between items-center text-[9px] text-slate-500">
                              <span>BREAKDOWN MILESTONES: {completedSubtasks.length}/{task.subtasks.length}</span>
                              <span>{progressPercent}% RESOLVED</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-1">
                              <div 
                                className="bg-blue-500 h-full transition-all duration-300"
                                style={{ width: `${progressPercent}%` }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Active Risk Score Warning Indicator */}
                        {task.riskScore !== undefined && !task.completed && (
                          <div className="mt-2.5 flex items-center space-x-2 text-[10px] text-slate-400 bg-slate-950/40 px-2 py-1 rounded border border-slate-900">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              task.riskScore > 70 ? 'bg-red-500 animate-ping' : task.riskScore > 30 ? 'bg-yellow-500' : 'bg-emerald-500'
                            }`}></span>
                            <span className="truncate">Risk {task.riskScore}%: {task.riskSummary || 'Risk stable.'}</span>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              )}

            </div>

          </div>

          {/* RIGHT 5 PANELS: Focus Subtasks deconstruct, Terminal Agent advisor */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* FOCUS DETAILS & ACTIVE AI BREAKDOWN DECK */}
            <div id="ai_breakdown_deck" className="bg-[#0B101E] border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <div className="flex items-center space-x-2">
                  <Activity className="h-4 w-4 text-blue-500" />
                  <h2 className="text-xs font-black tracking-widest text-slate-300 uppercase">Tactical AI Breakdown</h2>
                </div>
                <span className="text-[10px] text-slate-500 uppercase font-bold">DECONSTRUCTION DECK</span>
              </div>

              {/* Task detail card context selection */}
              {!selectedTask ? (
                <div className="py-12 text-center text-slate-500 bg-slate-950/30 rounded-xl border border-dashed border-slate-800">
                  <Info className="h-6 w-6 mx-auto mb-2 text-slate-700" />
                  <p className="text-xs px-6 leading-relaxed">Select any active task stream from the matrix deck on the left to review telemetry and run dynamic micro-breakdowns.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-[#12182B] p-4 rounded-xl border border-slate-800">
                    <span className="text-[9px] font-black text-blue-400 tracking-wider block uppercase">SELECTED MONITOR SYSTEM</span>
                    <h3 className="font-extrabold text-sm text-white mt-1">{selectedTask.title}</h3>
                    {selectedTask.description && (
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed italic">"{selectedTask.description}"</p>
                    )}

                    <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
                      <span className="text-slate-500">CREATION SYSTEM LOG: {new Date(selectedTask.createdAt).toLocaleDateString()}</span>
                      <span className="font-bold text-slate-300">{selectedTask.daysLeft} DAYS REMAINING</span>
                    </div>
                  </div>

                  {/* Trigger breakdown AI action */}
                  {(!selectedTask.subtasks || selectedTask.subtasks.length === 0) && !isBreakingDown && (
                    <div className="text-center p-6 bg-slate-950/40 rounded-xl border border-slate-800/60">
                      <p className="text-xs text-slate-400 mb-4 leading-relaxed">No autonomous subtask milestones generated yet. Engage ARIA to parse this target stream into actionable active checklist steps.</p>
                      <button
                        id="engage_breakdown_btn"
                        onClick={() => handleAIBreakdown(selectedTask.id)}
                        className="w-full bg-blue-900/40 hover:bg-blue-900/80 text-blue-300 hover:text-white border border-blue-500/40 text-xs font-bold uppercase py-2.5 rounded-lg transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                        <span>Engage ARIA AI Breakdown</span>
                      </button>
                    </div>
                  )}

                  {isBreakingDown && (
                    <div className="py-10 text-center bg-slate-950/60 rounded-xl border border-slate-800/80">
                      <Loader2 className="h-7 w-7 animate-spin text-blue-500 mx-auto mb-3" />
                      <p className="text-xs text-slate-400">Analyzing engineering complexity...</p>
                      <p className="text-[10px] text-slate-600 uppercase mt-1">Generating 4-5 core subtask segments</p>
                    </div>
                  )}

                  {/* Render checklist subtasks */}
                  {selectedTask.subtasks && selectedTask.subtasks.length > 0 && !isBreakingDown && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Subtask Milestones</span>
                        <button
                          id="regenerate_breakdown_btn"
                          onClick={() => handleAIBreakdown(selectedTask.id)}
                          className="text-[9px] text-blue-400 hover:text-white underline flex items-center space-x-1 uppercase"
                        >
                          <RotateCcw className="h-2 w-2" />
                          <span>Re-Generate Breakdown</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {selectedTask.subtasks.map((sub) => (
                          <div
                            id={`subtask_row_${sub.id}`}
                            key={sub.id}
                            onClick={() => handleToggleSubtask(selectedTask.id, sub.id)}
                            className="bg-[#12182B]/60 hover:bg-[#12182B] border border-slate-800 p-2.5 rounded-lg flex items-center justify-between text-xs cursor-pointer transition-colors"
                          >
                            <div className="flex items-center space-x-2.5">
                              <span className="text-slate-500 shrink-0">
                                {sub.completed ? (
                                  <CheckSquare className="h-4 w-4 text-blue-500" />
                                ) : (
                                  <Square className="h-4 w-4 text-slate-600" />
                                )}
                              </span>
                              <span className={`leading-normal ${sub.completed ? 'line-through text-slate-500' : 'text-slate-200 font-medium'}`}>
                                {sub.title}
                              </span>
                            </div>

                            <div className="flex items-center space-x-2 shrink-0">
                              {sub.critical && !sub.completed && (
                                <span className="text-[8px] font-black bg-red-950 text-red-400 border border-red-900/30 px-1 rounded uppercase tracking-wider animate-pulse">
                                  CRIT
                                </span>
                              )}
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {sub.estimatedHours}h
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Cumulative total statistics */}
                      <div className="pt-3.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>TOTAL REQUIRED LOGIC TIME:</span>
                        <span className="font-bold text-white">
                          {selectedTask.subtasks.reduce((acc, curr) => acc + (curr.completed ? 0 : curr.estimatedHours), 0)} Hours Left
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ARIA COMMAND TERMINAL / CHAT */}
            <div id="aria_advisor_terminal" className="bg-[#0B101E] border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[400px]">
              
              {/* Terminal Head */}
              <div className="bg-[#10162A] border-b border-slate-800 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Terminal className="h-4 w-4 text-blue-400" />
                  <span className="text-xs font-black tracking-widest text-white uppercase">ARIA ONBOARD ADVISOR SIGNAL</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                  <span className="text-[9px] font-bold text-blue-400 uppercase">ACTIVE ADVISOR</span>
                </div>
              </div>

              {/* Chat Text Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-[11px] leading-relaxed bg-[#060912]">
                <AnimatePresence initial={false}>
                  {chatHistory.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex flex-col space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center space-x-2 text-[9px] text-slate-500">
                        <span>{msg.role === 'user' ? 'COGNITIVE OPERATOR' : 'ARIA INTEL'}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <div className={`p-2.5 rounded-xl max-w-[85%] border leading-relaxed break-words whitespace-pre-wrap ${
                        msg.role === 'user' 
                          ? 'bg-[#12182B] text-slate-200 border-slate-700/60' 
                          : 'bg-[#10162A]/40 text-slate-200 border-slate-800'
                      }`}>
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isChatting && (
                  <div className="flex items-center space-x-1.5 text-blue-400 py-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span className="text-[10px] uppercase">Aria evaluating system scope payload...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Terminal Form Input */}
              <form onSubmit={handleSendMessage} className="bg-[#12182B] border-t border-slate-800 p-2 flex items-center space-x-2">
                <div className="flex-1 relative flex items-center">
                  <input
                    id="advisor_chat_input"
                    type="text"
                    placeholder="Ask ARIA about deadlines, task triage, or rotation schedules..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isChatting}
                    className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 pl-3 pr-10 py-2.5 focus:outline-none focus:ring-0 leading-normal"
                  />
                  <button
                    type="button"
                    onClick={() => startSpeechRecognition('chat')}
                    className="absolute right-2 text-slate-400 hover:text-white p-1.5 rounded transition-colors"
                    title="Speak to ARIA"
                    disabled={isChatting}
                  >
                    {isListeningChat ? (
                      <MicOff className="h-4.5 w-4.5 text-red-500 animate-pulse" />
                    ) : (
                      <Mic className="h-4.5 w-4.5 hover:text-blue-400" />
                    )}
                  </button>
                </div>
                <button
                  id="advisor_send_btn"
                  type="submit"
                  disabled={isChatting || !chatInput.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2 rounded-xl transition-all"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

            </div>

          </div>

        </div>

        {/* MISSION TELEMETRY FEED (MISSION LOG) */}
        <div className="mt-8">
          <MissionLog 
            logs={missionLogs} 
            onClear={() => {
              setMissionLogs([]);
              addMissionLog('SYS_FLUSH: Telemetry log buffer cleared by supervisor.', 'info');
            }} 
          />
        </div>

      </main>

      {/* FOOTER */}
      <footer id="cockpit_footer" className="border-t border-slate-800/80 bg-[#060912]/90 py-6 mt-12 text-center text-slate-500 text-xs font-mono relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ARIA AUTOMATIC SUPERVISOR. ALL TELEMETRY CHANNELS REGISTERED VIA CLOUD RUN SECURE CONTAINER FRAMEWORK.</p>
          <div className="flex items-center space-x-4">
            <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2.5 py-1 rounded">BUILD V2.9.1</span>
            <span className="text-[10px] text-blue-400">STATUS: ONBOARD SYSTEM FULLY SECURED</span>
          </div>
        </div>
      </footer>

      {/* MISSION DEBRIEF OVERLAY MODAL */}
      <AnimatePresence>
        {activeDebriefTask && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0B1020] border-2 border-blue-500/50 shadow-[0_0_50px_rgba(59,130,246,0.25)] rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative overflow-hidden font-mono"
            >
              {/* Cyber matrix background lines */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,43,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,43,0.3)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none opacity-20"></div>

              {/* Scanning laser line */}
              <div className="absolute inset-x-0 h-[2px] bg-blue-500/40 shadow-[0_0_10px_#3b82f6] top-0 animate-[bounce_4s_infinite] pointer-events-none"></div>

              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6 relative z-10">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-950/60 border border-blue-500/30 text-blue-400 rounded-lg">
                    <Award className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[9px] font-black tracking-widest text-blue-400 block uppercase">TACTICAL ANALYSIS IN-PROGRESS</span>
                    <h2 className="text-sm font-black text-white uppercase tracking-wider">PROTOCOL: MISSION DEBRIEF</h2>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">SYSTEM ID</span>
                  <span className="text-xs font-bold text-slate-300">#ARIA-DEBRIEF-{activeDebriefTask.id.slice(-6).toUpperCase()}</span>
                </div>
              </div>

              {isGeneratingDebrief ? (
                <div className="py-16 text-center space-y-4 relative z-10">
                  <Loader2 className="h-10 w-10 animate-spin text-blue-500 mx-auto" />
                  <div className="space-y-1.5 text-xs text-slate-400 max-w-sm mx-auto">
                    <p className="font-bold text-white uppercase tracking-wider animate-pulse">Running full-spectrum payload diagnostics...</p>
                    <div className="bg-slate-950/80 p-3 rounded border border-slate-800 text-[10px] text-left font-mono space-y-1 text-slate-500">
                      <div>&gt; RETRIEVING TASK LOGIC STREAM...</div>
                      <div>&gt; MEASURING ESTIMATED DEADLINE GAP...</div>
                      <div>&gt; CONDUCTING HIGH-LEVEL TACTICAL CRITIQUE...</div>
                      <div>&gt; ENFORCING CONTINGENCY RETENTION PARAMETERS...</div>
                    </div>
                  </div>
                </div>
              ) : debriefData ? (
                <div className="space-y-6 relative z-10">
                  
                  {/* Task Completion Title */}
                  <div className="bg-[#12182B] border border-slate-800 rounded-xl p-4">
                    <span className="text-[9px] font-black text-slate-500 block uppercase tracking-widest">ELIMINATED TARGET STREAM</span>
                    <h3 className="text-base font-extrabold text-white mt-1">{activeDebriefTask.title}</h3>
                    {activeDebriefTask.description && (
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed italic">"{activeDebriefTask.description}"</p>
                    )}
                  </div>

                  {/* Score & Time Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Performance score meter */}
                    <div className="bg-[#12182B] border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
                      <div className="relative w-16 h-16 shrink-0">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-800"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className={debriefData.performanceScore >= 90 ? 'text-emerald-500' : debriefData.performanceScore >= 75 ? 'text-blue-500' : 'text-amber-500'}
                            strokeDasharray={`${debriefData.performanceScore}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-black text-white">{debriefData.performanceScore}%</span>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Performance Score</h4>
                        <p className="text-[10px] text-slate-500 uppercase font-bold mt-0.5">COMPLETION EFFICIENCY</p>
                        <span className={`text-[10px] font-black uppercase tracking-wider block mt-1 ${
                          debriefData.performanceScore >= 90 ? 'text-emerald-400' : debriefData.performanceScore >= 75 ? 'text-blue-400' : 'text-amber-400'
                        }`}>
                          {debriefData.performanceScore >= 90 ? 'EXCEPTIONAL VELOCITY' : debriefData.performanceScore >= 75 ? 'SECURED PROTOCOL' : 'DELAY RISK COMPROMISE'}
                        </span>
                      </div>
                    </div>

                    {/* Time taken */}
                    <div className="bg-[#12182B] border border-slate-800 rounded-xl p-4 flex items-center space-x-4">
                      <div className="p-3 bg-slate-950 rounded-lg text-blue-500 border border-slate-800 shrink-0">
                        <Clock className="h-6 w-6 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Operational Duration</h4>
                        <p className="text-[10px] text-slate-500 uppercase font-bold mt-0.5">ESTIMATED CYCLE TIME</p>
                        <span className="text-sm font-black text-white block mt-1">{debriefData.durationEstimated || '4h 15m'}</span>
                      </div>
                    </div>

                  </div>

                  {/* Tactical Critique */}
                  <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-xl">
                    <div className="flex items-center space-x-2 mb-2 text-blue-400 text-xs font-extrabold uppercase">
                      <Terminal className="h-3.5 w-3.5" />
                      <span>ARIA TACTICAL EVALUATION</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed italic pr-2">
                      "{debriefData.tacticalCritique}"
                    </p>
                  </div>

                  {/* Lessons Learned */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">OPERATIONAL PROTOCOLS TO MAINTAIN:</span>
                    <div className="space-y-2">
                      {debriefData.lessonsLearned && debriefData.lessonsLearned.map((lesson, idx) => (
                        <div key={idx} className="bg-[#12182B]/40 border border-slate-800/60 p-2.5 rounded-lg flex items-start space-x-3 text-xs">
                          <span className="text-blue-500 font-bold shrink-0">{idx + 1}.</span>
                          <span className="text-slate-300 leading-normal">{lesson}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Accept action buttons */}
                  <div className="pt-4 border-t border-slate-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDebriefTask(null);
                        setDebriefData(null);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-6 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                    >
                      Acknowledge & Sync Cockpit Telemetry
                    </button>
                  </div>

                </div>
              ) : null}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
