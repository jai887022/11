import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Sparkles, CheckCircle2, BookOpen, Clock, AlertTriangle } from "lucide-react";

interface StatsProps {
  notesCount: number;
  tasksCount: number;
  completedTasksCount: number;
  apiKeyConfigured: boolean | null;
}

export default function DashboardStats({ notesCount, tasksCount, completedTasksCount, apiKeyConfigured }: StatsProps) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const completionRate = tasksCount === 0 ? 0 : Math.round((completedTasksCount / tasksCount) * 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
      {/* Dynamic Clock Widget */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        id="stats-clock-card"
        className="bg-neutral-950/40 border border-white/10 p-6 rounded-none flex flex-col justify-between"
      >
        <div className="flex items-center justify-between text-neutral-400 mb-3">
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] opacity-50">Global Timebase</span>
          <Clock className="w-3.5 h-3.5 text-neutral-400 animate-pulse" />
        </div>
        <div>
          <h3 className="text-sm font-mono font-medium text-neutral-200 tracking-tight">{time || "Loading..."}</h3>
          <p className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1.5 font-mono">Standard system sync</p>
        </div>
      </motion.div>

      {/* Intelligent Notes Counter */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        id="stats-notes-card"
        className="bg-neutral-950/40 border border-white/10 p-6 rounded-none flex flex-col justify-between"
      >
        <div className="flex items-center justify-between text-neutral-400 mb-3">
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] opacity-50">Structured Drafts</span>
          <BookOpen className="w-3.5 h-3.5 text-neutral-400" />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-serif italic text-[#F0F0F0]">{notesCount}</span>
            <span className="text-[10px] font-mono uppercase opacity-40">Indexes</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1.5 font-mono">Active mental states</p>
        </div>
      </motion.div>

      {/* Task Completion Matrix */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        id="stats-tasks-card"
        className="bg-neutral-950/40 border border-white/10 p-6 rounded-none flex flex-col justify-between"
      >
        <div className="flex items-center justify-between text-neutral-400 mb-3">
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] opacity-50">Goal Fulfilled</span>
          <CheckCircle2 className="w-3.5 h-3.5 text-neutral-400" />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-3xl font-serif italic text-[#F0F0F0]">{completionRate}%</span>
            <span className="text-[10px] font-mono uppercase opacity-40">
              {completedTasksCount}/{tasksCount} Done
            </span>
          </div>
          <div className="w-full bg-neutral-900 rounded-none h-1 overflow-hidden">
            <div
              className="bg-neutral-200 h-1 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* AI Key Connection Guard */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        id="stats-engine-card"
        className={`bg-neutral-950/40 border p-6 rounded-none flex flex-col justify-between transition-colors ${
          apiKeyConfigured ? "border-white/10" : "border-amber-500/20"
        }`}
      >
        <div className="flex items-center justify-between text-neutral-400 mb-3">
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] opacity-50">Cognitive Layer</span>
          {apiKeyConfigured ? (
            <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          )}
        </div>
        <div>
          {apiKeyConfigured === null ? (
            <div className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider">Awaiting response...</div>
          ) : apiKeyConfigured ? (
            <>
              <h3 className="text-sm font-medium text-neutral-300 font-mono tracking-wide">
                Gemini Gateway Ready
              </h3>
              <p className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1.5 font-mono">Server connection live</p>
            </>
          ) : (
            <>
              <h3 className="text-sm font-medium text-amber-500 font-mono tracking-wide">
                Key Standard Absent
              </h3>
              <p className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1.5 font-mono">Insert key in Secrets</p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
