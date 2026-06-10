import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Task, Subtask } from "../types";
import { Check, Plus, Trash2, Sparkles, AlertCircle, Calendar, Play, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, "id">) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskBoard({ tasks, onAddTask, onUpdateTask, onDeleteTask }: TaskBoardProps) {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // AI Generation States
  const [aiGeneratingTaskId, setAiGeneratingTaskId] = useState<string | null>(null);
  const [aiError, setAiError] = useState("");

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      title: newTaskTitle.trim(),
      status: "todo",
      priority: newTaskPriority,
      subtasks: [],
      dueDate: new Date(Date.now() + 86450000 * 2).toISOString().substring(0, 10), // Default 2 days out
    });
    setNewTaskTitle("");
  };

  const toggleTaskStatus = (task: Task) => {
    const nextStatus: Record<Task["status"], Task["status"]> = {
      todo: "in_progress",
      in_progress: "completed",
      completed: "todo",
    };
    onUpdateTask({ ...task, status: nextStatus[task.status] });
  };

  const toggleSubtask = (task: Task, subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    // If all subtasks are finished, offer or auto transition status
    const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every((st) => st.completed);
    const updatedStatus = allDone && task.status !== "completed" ? "completed" : task.status;

    onUpdateTask({ ...task, subtasks: updatedSubtasks, status: updatedStatus as Task["status"] });
  };

  const handleAddManualSubtask = (task: Task, subtaskTitle: string) => {
    if (!subtaskTitle.trim()) return;
    const newSub: Subtask = {
      id: Math.random().toString(36).substring(2, 9),
      title: subtaskTitle.trim(),
      completed: false,
    };
    onUpdateTask({ ...task, subtasks: [...task.subtasks, newSub] });
  };

  const triggerAIBreakdown = async (task: Task) => {
    setAiGeneratingTaskId(task.id);
    setAiError("");
    setExpandedTaskId(task.id);

    try {
      const response = await fetch("/api/tasks/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: task.title }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to process task");

      if (data.subtasks && Array.isArray(data.subtasks)) {
        const generated: Subtask[] = data.subtasks.map((stName: string) => ({
          id: Math.random().toString(36).substring(2, 9),
          title: stName,
          completed: false,
        }));

        onUpdateTask({
          ...task,
          subtasks: [...task.subtasks, ...generated],
          priority: data.recommendedPriority || task.priority,
          aiSuggested: true,
        });
      }
    } catch (err: any) {
      setAiError(err.message || "Cognitive suggestion server errored.");
    } finally {
      setAiGeneratingTaskId(null);
    }
  };

  const getPriorityBadge = (p: Task["priority"]) => {
    const colors = {
      low: "bg-neutral-950 text-neutral-400 border-white/5",
      medium: "bg-neutral-950 text-neutral-200 border-white/10",
      high: "bg-[#0A0A0A] text-white border-white/20 font-bold",
    };
    return (
      <span className={`px-2 py-0.5 rounded-none text-[8px] font-mono border uppercase tracking-widest ${colors[p]}`}>
        {p}
      </span>
    );
  };

  const getStatusIcon = (status: Task["status"]) => {
    switch (status) {
      case "todo":
        return <Play className="w-3.5 h-3.5 text-neutral-500 hover:text-white cursor-pointer" />;
      case "in_progress":
        return <div className="w-3.5 h-3.5 rounded-none border border-dashed border-white animate-spin cursor-pointer" />;
      case "completed":
        return <CheckCircle2 className="w-3.5 h-3.5 text-white cursor-pointer" />;
    }
  };

  const handleToggleExpand = (id: string) => {
    setExpandedTaskId(expandedTaskId === id ? null : id);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="tasks-board-layout">
      {/* 1. Left Panel: Task Add & Status Lists (1 col) */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-[#0A0A0A] border border-white/10 rounded-none p-6 z-10">
          <h3 className="text-sm font-serif italic text-neutral-200 tracking-wider mb-6 flex items-center gap-2 uppercase">
            Create New Goal
          </h3>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Target objective (e.g. Design Pitch Deck)"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-none px-4 py-2.5 text-xs text-[#F0F0F0] placeholder-neutral-500 focus:outline-none focus:border-white/30 font-mono tracking-wide"
              />
            </div>
            <div className="flex items-center justify-between gap-2 bg-[#050505] border border-white/10 p-2.5 rounded-none">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest ml-1">Priority:</span>
              <div className="flex bg-neutral-950 border border-white/5 p-0.5 text-[9px] font-mono">
                {["low", "medium", "high"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNewTaskPriority(p as Task["priority"])}
                    className={`px-3 py-1 rounded-none transition-colors uppercase ${
                      newTaskPriority === p
                        ? "bg-white text-black font-semibold"
                        : "text-neutral-500 hover:text-neutral-300"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-white hover:bg-neutral-200 text-black font-semibold text-xs rounded-none transition-colors flex items-center justify-center gap-1 uppercase tracking-widest font-mono"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Forge Objective</span>
            </button>
          </form>
        </div>

        {/* Short info widget */}
        <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-none text-xs z-10">
          <div className="flex items-center gap-2 mb-3 text-neutral-300">
            <Sparkles className="w-3.5 h-3.5" />
            <h4 className="font-serif italic text-sm text-neutral-200">Neural Roadmap Planning</h4>
          </div>
          <p className="text-neutral-400 leading-relaxed font-sans mt-1">
            Build your high-level objective first, and let the Gemini client dissect it. The indexer handles optimal subtask alignment, schedules appropriate timeline sequences, and suggests precise priority modes.
          </p>
        </div>
      </div>

      {/* 2. Middle & Right Panels: Combined Task Breakdown View (2 cols) */}
      <div className="lg:col-span-2 bg-[#0A0A0A] border border-white/10 rounded-none p-6 h-[650px] flex flex-col z-10">
        <h3 className="text-sm font-serif italic text-neutral-200 tracking-wider mb-6 flex items-center gap-2 pb-3 border-b border-white/10 uppercase">
          Workspace Objectives Matrix
        </h3>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
          {tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-24 text-neutral-500 text-[10px] font-mono uppercase tracking-[0.25em]">
              <AlertCircle className="w-8 h-8 text-neutral-700 stroke-1 mb-3 opacity-30" />
              <span>No active objectives parsed. Blueprint a parameter on the left.</span>
            </div>
          ) : (
            tasks.map((task) => {
              const isExpanded = expandedTaskId === task.id;
              const completedSubtasksCount = task.subtasks.filter((st) => st.completed).length;
              const hasSubtasks = task.subtasks.length > 0;
              const isAiGenerating = aiGeneratingTaskId === task.id;

              return (
                <div
                  key={task.id}
                  className={`bg-[#050505] border rounded-none overflow-hidden transition-all duration-350 ${
                    isExpanded ? "border-white" : "border-white/10 hover:border-white/20"
                  }`}
                >
                  {/* Task Header row */}
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <button
                        onClick={() => toggleTaskStatus(task)}
                        className="p-1 rounded-none hover:bg-neutral-900 transition-colors"
                        title="Advance status layer"
                      >
                        {getStatusIcon(task.status)}
                      </button>

                      <div className="min-w-0">
                        <h4
                          className={`text-xs font-serif italic text-neutral-200 leading-snug truncate ${
                            task.status === "completed" ? "line-through text-neutral-500" : ""
                          }`}
                        >
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-2.5 mt-2 flex-wrap pb-0.5">
                          {getPriorityBadge(task.priority)}
                          <span
                            className={`px-2 py-0.5 rounded-none text-[8px] font-mono uppercase tracking-widest ${
                              task.status === "todo"
                                ? "bg-neutral-900 text-amber-500 border border-amber-950/40"
                                : task.status === "in_progress"
                                ? "bg-neutral-950/55 border border-white/10 text-neutral-200"
                                : "bg-neutral-900 text-neutral-400 border border-white/10"
                            }`}
                          >
                            {task.status.replace("_", " ")}
                          </span>
                          {hasSubtasks && (
                            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">
                              [{completedSubtasksCount}/{task.subtasks.length} subtasks]
                            </span>
                          )}
                          {task.aiSuggested && (
                            <span className="text-[8px] font-mono text-[#F0F0F0] bg-white/5 border border-white/20 px-1.5 py-0.5 rounded-none uppercase tracking-widest flex items-center gap-1">
                              <Sparkles className="w-2 h-2" /> AI Suggested
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      {!hasSubtasks && (
                        <button
                          onClick={() => triggerAIBreakdown(task)}
                          disabled={isAiGenerating}
                          className="px-2.5 py-1 bg-white hover:bg-neutral-200 text-black font-mono text-[9px] font-semibold tracking-wider border border-transparent rounded-none transition-all flex items-center gap-1 uppercase"
                        >
                          {isAiGenerating ? (
                            <div className="w-2.5 h-2.5 border border-black border-t-transparent animate-spin rounded-full" />
                          ) : (
                            <Sparkles className="w-2.5 h-2.5 text-black" />
                          )}
                          <span>AI Dissect</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleExpand(task.id)}
                        className="text-neutral-500 hover:text-white p-1"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="text-neutral-550 hover:text-rose-400 p-1 rounded-none transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Subtasks Panel */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/10 bg-[#0A0A0A]/40"
                      >
                        <div className="p-5 space-y-4">
                          {/* Inner list */}
                          <div className="space-y-2">
                            {task.subtasks.map((sub) => (
                              <label
                                key={sub.id}
                                className="flex items-center gap-3.5 p-2 hover:bg-neutral-900/40 rounded-none cursor-pointer border border-transparent hover:border-white/5 transition-all"
                              >
                                <input
                                  type="checkbox"
                                  checked={sub.completed}
                                  onChange={() => toggleSubtask(task, sub.id)}
                                  className="rounded-none border-white/10 bg-neutral-950 text-white focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5"
                                />
                                <span
                                  className={`text-xs text-neutral-350 ${
                                    sub.completed ? "line-through text-neutral-600" : ""
                                  }`}
                                >
                                  {sub.title}
                                </span>
                              </label>
                            ))}
                          </div>

                          {/* Quick manual subtask submit */}
                          <div className="flex gap-2.5 pt-3 border-t border-white/10">
                            <input
                              type="text"
                              placeholder="Add bespoke subtask step..."
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleAddManualSubtask(task, e.currentTarget.value);
                                  e.currentTarget.value = "";
                                }
                              }}
                              className="flex-1 bg-[#050505] border border-white/10 rounded-none px-3 py-2 text-[11px] text-[#F0F0F0] placeholder-neutral-550 focus:outline-none focus:border-white/30 font-mono"
                            />
                            <button
                              onClick={(e) => {
                                const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                if (input) {
                                  handleAddManualSubtask(task, input.value);
                                  input.value = "";
                                }
                              }}
                              className="px-3.5 py-1.5 text-[10px] uppercase font-mono tracking-wider bg-neutral-900 border border-white/10 text-neutral-300 hover:text-white hover:bg-neutral-850 rounded-none transition-colors"
                            >
                              Add Step
                            </button>
                          </div>

                          {/* AI Generator feedback / state */}
                          {isAiGenerating && (
                            <div className="flex items-center gap-2 p-3 bg-[#050505] rounded-none border border-white/5 text-[9px] uppercase tracking-wider font-mono text-neutral-400">
                              <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
                              <span>Deconvoluting high-level matrix utilizing Gemini neural maps...</span>
                            </div>
                          )}
                          {aiError && (
                            <div className="text-[10px] font-mono text-amber-500 bg-[#0A0A0A] px-4 py-2.5 rounded-none border border-amber-950/50">
                              Error: {aiError}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
