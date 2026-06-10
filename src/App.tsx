import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Note, Task, ChatMessage } from "./types";
import DashboardStats from "./components/DashboardStats";
import NotesBoard from "./components/NotesBoard";
import TaskBoard from "./components/TaskBoard";
import AICompanion from "./components/AICompanion";
import {
  Sparkles,
  BookOpen,
  CheckSquare,
  MessageSquare,
  HelpCircle,
  Cpu,
  RefreshCw,
} from "lucide-react";

// Preseeded high-fidelity defaults so user has gorgeous context immediately
const INITIAL_NOTES: Note[] = [
  {
    id: "note-1",
    title: "🚀 App Launch Architecture & Principles",
    content: `Overview outlining our master deployment framework and user guidelines.

Core Principles:
1. Architectural Honesty - Keep UI simple and clear. Avoid telemetry logs or technical margin clutter.
2. Purposeful Animation - Use subtle micro-interactions to guide eyes.
3. Decoupled Context - Offload demanding analysis to Gemini server-side.

Review Objectives:
- Ensure all CORS headers are locked.
- Verify production esbuild and runtime bundler sizes.
- Configure visual CSS frameworks around native slate color themes.`,
    updatedAt: new Date().toISOString(),
    color: "Indigo",
    tags: ["Systems", "Draft"],
  },
  {
    id: "note-2",
    title: "💡 Brand Copy & Copywriting Brainstorms",
    content: `Product Strategy pitching notes.

Potential slogans to optimize:
- "The humble portal for your cognitive focus."
- "Organize parameters cleanly, build with clarity."

Next Goals:
- Ask AI to polish these snippets into impactful statements.
- Extract actionable to-dos.`,
    updatedAt: new Date(Date.now() - 3640000).toISOString(),
    color: "Bronze",
    tags: ["Strategy"],
  },
];

const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Review deployment scripts and environment parameters",
    status: "in_progress",
    priority: "high",
    dueDate: new Date().toISOString().substring(0, 10),
    subtasks: [
      { id: "sub-1-1", title: "Double-check PORT and HOST environments are CWD safe", completed: true },
      { id: "sub-1-2", title: "Test Gemini-3.5-flash server routing models", completed: false },
    ],
    aiSuggested: true,
  },
  {
    id: "task-2",
    title: "Construct workspace roadmap",
    status: "todo",
    priority: "medium",
    dueDate: new Date(Date.now() + 86400000).toISOString().substring(0, 10),
    subtasks: [],
    aiSuggested: false,
  },
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: "chat-1",
    role: "model",
    content: "Welcome to your intelligent workspace chat companion thread! Here, you can brainstorm, critique code logic, or polish editorial assets. Select any model persona from the sidebar on the left.",
    timestamp: new Date().toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "notes" | "tasks" | "chat">("dashboard");
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem("workspace_notes");
    return saved ? JSON.parse(saved) : INITIAL_NOTES;
  });
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("workspace_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("workspace_chat");
    return saved ? JSON.parse(saved) : INITIAL_CHAT;
  });

  const [apiKeyConfigured, setApiKeyConfigured] = useState<boolean | null>(null);
  const [checkingEngine, setCheckingEngine] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("workspace_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("workspace_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("workspace_chat", JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Check backend server system health on boot
  const checkHealth = async () => {
    setCheckingEngine(true);
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setApiKeyConfigured(data.apiKeyConfigured);
    } catch {
      setApiKeyConfigured(false);
    } finally {
      setCheckingEngine(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  // Handlers for notes
  const handleAddNote = (newNote: Omit<Note, "id" | "updatedAt">) => {
    const note: Note = {
      ...newNote,
      id: "note-" + Math.random().toString(36).substring(2, 9),
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [note, ...prev]);
  };

  const handleUpdateNote = (updatedNote: Note) => {
    setNotes((prev) => prev.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // Handlers for tasks
  const handleAddTask = (newTask: Omit<Task, "id">) => {
    const task: Task = {
      ...newTask,
      id: "task-" + Math.random().toString(36).substring(2, 9),
    };
    setTasks((prev) => [task, ...prev]);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddChatMessage = (msg: ChatMessage) => {
    setChatMessages((prev) => [...prev, msg]);
  };

  const handleClearChat = () => {
    setChatMessages([]);
  };

  return (
    <div className="bg-[#0A0A0A] min-h-screen text-[#F0F0F0] font-sans flex flex-col justify-between selection:bg-neutral-800 selection:text-neutral-200 relative overflow-hidden">
      
      {/* Decorative Faint Background Serifs */}
      <div className="absolute -right-20 top-40 text-[200px] md:text-[320px] font-serif italic opacity-[0.02] select-none pointer-events-none uppercase tracking-tighter">
        SMART
      </div>

      {/* HEADER BAR */}
      <header className="border-b border-white/10 px-6 py-6 bg-[#0A0A0A]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-serif italic tracking-tighter text-[#F0F0F0]">
              Axiom / Smart Workspace
            </div>
          </div>

          {/* Tab Navigation Menu */}
          <nav className="flex flex-wrap items-center gap-x-6 md:gap-x-10 gap-y-2 text-[10px] uppercase tracking-[0.25em] font-medium opacity-80">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`pb-1 transition-all outline-none ${
                activeTab === "dashboard"
                  ? "border-b border-white text-white font-semibold opacity-100"
                  : "text-neutral-400 opacity-60 hover:opacity-100"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              className={`pb-1 transition-all outline-none ${
                activeTab === "notes"
                  ? "border-b border-white text-white font-semibold opacity-100"
                  : "text-neutral-400 opacity-60 hover:opacity-100"
              }`}
            >
              Notes Vault
            </button>
            <button
              onClick={() => setActiveTab("tasks")}
              className={`pb-1 transition-all outline-none ${
                activeTab === "tasks"
                  ? "border-b border-white text-white font-semibold opacity-100"
                  : "text-neutral-400 opacity-60 hover:opacity-100"
              }`}
            >
              Goal Planner
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`pb-1 transition-all outline-none ${
                activeTab === "chat"
                  ? "border-b border-white text-white font-semibold opacity-100"
                  : "text-[#F0F0F0] opacity-60 hover:opacity-100"
              }`}
            >
              Companion Guide
            </button>
          </nav>
        </div>
      </header>

      {/* CORE FRAMEWORK AND MAIN BODY VIEWPORT */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1 z-10">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              {/* Row: Stats Metric panels */}
              <DashboardStats
                notesCount={notes.length}
                tasksCount={tasks.length}
                completedTasksCount={tasks.filter((t) => t.status === "completed").length}
                apiKeyConfigured={apiKeyConfigured}
              />

              {/* Bento Row: Intro Welcome Card & Protocol panels */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
                
                {/* Intro Hero banner */}
                <div className="lg:col-span-8 flex flex-col justify-center py-4">
                  <h2 className="text-[52px] md:text-[88px] leading-[0.9] font-serif italic -ml-1 tracking-tighter mb-8 text-[#F0F0F0]">
                    Smart <br />
                    <span className="ml-16 md:ml-24 text-neutral-400">by Design.</span>
                  </h2>
                  <p className="max-w-lg text-base md:text-lg leading-relaxed opacity-85 pl-8 md:pl-16 border-l border-white/10 text-neutral-350">
                    We engineer interfaces that learn, adapt, and evolve. Our neural architectures redefine the boundary between human intent and machine execution. Supercharge ideas with live Gemini-3.5 cognitive synthesis.
                  </p>
                </div>

                {/* Right Column: details matching the style guidelines */}
                <div className="lg:col-span-4 flex flex-col justify-end space-y-10 pb-6">
                  <div className="space-y-2">
                    <div className="text-[10px] uppercase tracking-widest opacity-40 font-mono">Current Protocol</div>
                    <div className="text-2xl font-light tracking-tight text-neutral-100">
                      v4.0.2 / Adaptive
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-[10px] uppercase tracking-widest opacity-40 font-mono">Processing Efficiency</div>
                    <div className="text-2xl font-light tracking-tight text-neutral-150">
                      {tasks.length > 0 ? Math.round((tasks.filter(t => t.status === "completed").length / tasks.length) * 100) : 0}% Accuracy
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                    <span className="opacity-45">COGNITIVE FLOW</span>
                    <button
                      onClick={checkHealth}
                      disabled={checkingEngine}
                      className="text-neutral-400 hover:text-white flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${checkingEngine ? "animate-spin" : ""}`} />
                      <span>Sync Engine</span>
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
            >
              <NotesBoard
                notes={notes}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
              />
            </motion.div>
          )}

          {activeTab === "tasks" && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
            >
              <TaskBoard
                tasks={tasks}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
            </motion.div>
          )}

          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
            >
              <AICompanion
                messages={chatMessages}
                onSendMessage={handleAddChatMessage}
                onClearChat={handleClearChat}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER - 3-column Layout From Template */}
      <footer className="border-t border-white/10 pt-10 pb-12 mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl w-full mx-auto px-6 z-15">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">01 / Neural Architecture</span>
          <span className="text-xs opacity-75 leading-relaxed">Deep-link predictive modeling for seamless, lightning-fast navigation.</span>
        </div>
        <div className="flex flex-col border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
          <span className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">02 / Adaptive Learning</span>
          <span className="text-xs opacity-75 leading-relaxed">Interfaces that reorganize content vault cards dynamically using frequency models.</span>
        </div>
        <div className="flex flex-col border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
          <span className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">03 / Ethical Logic</span>
          <span className="text-xs opacity-75 leading-relaxed">Strict client local standard state management preserving workspace agency.</span>
        </div>
      </footer>

    </div>
  );
}
