import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Note } from "../types";
import { Plus, Trash2, Sparkles, FileText, Check, Search, BookOpen, PenTool, LayoutGrid, Eye } from "lucide-react";

interface NotesBoardProps {
  notes: Note[];
  onAddNote: (note: Omit<Note, "id" | "updatedAt">) => void;
  onUpdateNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
}

const PRESET_COLORS = [
  { name: "Slate", bg: "bg-[#0A0A0A]/40 border-white/10", activeBg: "border-white", text: "text-[#F0F0F0]" },
  { name: "Charcoal", bg: "bg-neutral-900/30 border-white/5", activeBg: "border-neutral-300", text: "text-stone-100" },
  { name: "Emerald", bg: "bg-neutral-950/40 border-[#A3A3A3]/20", activeBg: "border-neutral-200", text: "text-neutral-200" },
  { name: "Indigo", bg: "bg-neutral-950/30 border-[#A3A3A3]/10", activeBg: "border-white/50", text: "text-neutral-200" },
  { name: "Bronze", bg: "bg-neutral-900/40 border-[#A3A3A3]/15", activeBg: "border-neutral-200", text: "text-neutral-100" },
];

export default function NotesBoard({ notes, onAddNote, onUpdateNote, onDeleteNote }: NotesBoardProps) {
  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [isEditing, setIsEditing] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0].name);

  // AI Assist State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [aiError, setAiError] = useState("");
  const [activeTab, setActiveTab] = useState<"edit" | "ai">("edit");

  // Filter notes
  const filteredNotes = notes.filter((note) => {
    const term = search.toLowerCase();
    return note.title.toLowerCase().includes(term) || note.content.toLowerCase().includes(term);
  });

  const handleCreateNew = () => {
    onAddNote({
      title: "Untitled Draft",
      content: "Start writing down your ideas here. Use the AI module to structure, expand, or summarize your thoughts.",
      color: "Slate",
      tags: ["Draft"],
    });
    setIsEditing(true);
  };

  // Ensure selected note remains valid when original changes
  const activeNote = notes.find((n) => n.id === selectedNote?.id) || notes[0] || null;

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setNewTitle(note.title);
    setNewContent(note.content);
    setSelectedColor(note.color || "Slate");
    setAiResult("");
    setAiError("");
    setActiveTab("edit");
    setIsEditing(false);
  };

  const handleSave = () => {
    if (!activeNote) return;
    onUpdateNote({
      ...activeNote,
      title: newTitle || activeNote.title,
      content: newContent,
      color: selectedColor,
      updatedAt: new Date().toISOString(),
    });
    setIsEditing(false);
  };

  const triggerAIAssist = async (action: "summarize" | "improve" | "insights") => {
    if (!activeNote) return;
    setAiLoading(true);
    setAiError("");
    setAiResult("");
    setActiveTab("ai");

    try {
      const response = await fetch("/api/notes/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: {
            title: activeNote.title,
            content: newContent || activeNote.content,
          },
          action,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to trigger AI engine");
      
      setAiResult(data.result);
    } catch (err: any) {
      setAiError(err.message || "Unable to contact your AI engine.");
    } finally {
      setAiLoading(false);
    }
  };

  const applyAIChange = () => {
    if (!aiResult) return;
    setNewContent(aiResult);
    setActiveTab("edit");
    onUpdateNote({
      ...activeNote!,
      content: aiResult,
      updatedAt: new Date().toISOString(),
    });
    setAiResult("");
  };

  const appendAIChange = () => {
    if (!aiResult) return;
    const combined = `${newContent}\n\n### AI Refinement\n${aiResult}`;
    setNewContent(combined);
    setActiveTab("edit");
    onUpdateNote({
      ...activeNote!,
      content: combined,
      updatedAt: new Date().toISOString(),
    });
    setAiResult("");
  };

  const getNoteStyle = (colorName?: string) => {
    return PRESET_COLORS.find((c) => c.name === colorName) || PRESET_COLORS[0];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[500px]" id="notes-board-container">
      {/* Sidebar List (4 cols) */}
      <div className="lg:col-span-4 bg-[#0A0A0A] border border-white/10 rounded-none p-6 flex flex-col h-[650px] z-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-serif italic tracking-wider text-neutral-200 flex items-center gap-2">
            Notes Vault
          </h2>
          <button
            onClick={handleCreateNew}
            id="notes-add-btn"
            className="px-3 py-1 bg-white hover:bg-neutral-200 text-black text-xs font-mono tracking-wider transition-colors flex items-center gap-1 rounded-none uppercase"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-neutral-500" />
          <input
            type="text"
            placeholder="Search indexing..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#050505] border border-white/10 rounded-none pl-9 pr-3 py-2 text-xs text-[#F0F0F0] placeholder-neutral-500 focus:outline-none focus:border-white/30 font-mono tracking-wide"
          />
        </div>

        {/* Note Cards Scroll */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
          {filteredNotes.length === 0 ? (
            <div className="text-center py-12 text-neutral-500 text-[10px] font-mono uppercase tracking-[0.2em]">
              No matching archives found
            </div>
          ) : (
            filteredNotes.map((note) => {
              const currentStyle = getNoteStyle(note.color);
              const isActive = activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => handleSelectNote(note)}
                  className={`p-5 rounded-none border cursor-pointer transition-all duration-300 ${
                    isActive ? "bg-white/5 border-white" : `${currentStyle.bg} hover:border-white/30`
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-serif italic text-neutral-200 leading-snug truncate">
                      {note.title || "Untitled Draft"}
                    </h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      className="text-neutral-500 hover:text-rose-400 p-1 rounded-none transition-colors"
                      title="Delete draft"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-neutral-400 mt-2 line-clamp-2 leading-relaxed opacity-75">
                    {note.content}
                  </p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-[9px] font-mono text-neutral-500">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                    <span className="px-2 py-0.5 bg-neutral-950 text-neutral-400 border border-white/10 text-[9px] font-mono uppercase tracking-wider">
                      {note.color || "Slate"}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Editor Main Canvas (8 cols) */}
      <div className="lg:col-span-8 flex flex-col h-[650px] bg-[#0A0A0A] border border-white/10 rounded-none overflow-hidden p-6 relative">
        {activeNote ? (
          <>
            {/* Header / Actions bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 border-b border-white/10 mb-5">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-neutral-950/40 border border-white/10 text-neutral-400">
                  {activeTab === "edit" ? <PenTool className="w-3.5 h-3.5 text-neutral-300" /> : <Sparkles className="w-3.5 h-3.5 text-neutral-300" />}
                </span>
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-[0.2em] font-medium text-neutral-200">
                    {activeTab === "edit" ? "Original Notebook" : "AI Neural Response"}
                  </h3>
                  <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono mt-0.5">
                    {activeTab === "edit" ? "Interactive Canvas" : "Adaptive text stream"}
                  </p>
                </div>
              </div>

              {/* Toggle Tab */}
              <div className="flex bg-[#050505] p-1 border border-white/10 text-[10px] font-mono uppercase tracking-wider select-none">
                <button
                  onClick={() => setActiveTab("edit")}
                  className={`px-3 py-1.5 transition-colors ${
                    activeTab === "edit" ? "bg-white text-black font-semibold" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  Edit Note
                </button>
                <button
                  onClick={() => setActiveTab("ai")}
                  disabled={!aiResult && !aiLoading}
                  className={`px-3 py-1.5 transition-all flex items-center gap-1.5 ${
                    activeTab === "ai" ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  Synthesis
                </button>
              </div>
            </div>

            {/* AI Control Palette - Docked inside Editor */}
            <div className="bg-[#050505] border border-white/10 rounded-none p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-white opacity-80" />
                <span className="text-[10px] font-mono tracking-wider text-neutral-350 uppercase">Neural Protocol:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => triggerAIAssist("summarize")}
                  disabled={aiLoading}
                  className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider bg-neutral-900 border border-white/5 hover:border-white/20 text-neutral-300 rounded-none transition-all disabled:opacity-40"
                >
                  Summarize
                </button>
                <button
                  onClick={() => triggerAIAssist("improve")}
                  disabled={aiLoading}
                  className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider bg-neutral-900 border border-white/5 hover:border-white/20 text-neutral-300 rounded-none transition-all disabled:opacity-40"
                >
                  Polish Writing
                </button>
                <button
                  onClick={() => triggerAIAssist("insights")}
                  disabled={aiLoading}
                  className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider bg-neutral-900 border border-white/5 hover:border-white/20 text-neutral-300 rounded-none transition-all disabled:opacity-40"
                >
                  Extract Plan
                </button>
              </div>
            </div>

            {/* Main view container */}
            <div className="flex-1 overflow-y-auto min-h-[300px] mb-4">
              <AnimatePresence mode="wait">
                {activeTab === "edit" ? (
                  <motion.div
                    key="editor"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-[9px] font-mono text-neutral-500 uppercase tracking-[0.2em] mb-1.5">
                        Title Field
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => {
                          setNewTitle(e.target.value);
                          setIsEditing(true);
                        }}
                        placeholder="Note title"
                        className="w-full bg-[#050505]/60 border border-white/10 rounded-none px-4 py-2.5 text-sm text-[#F0F0F0] font-medium focus:outline-none focus:border-white/30"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <label className="block text-[9px] font-mono text-neutral-500 uppercase tracking-[0.2em] mb-1.5">
                          Theme Preset Colors
                        </label>
                        <div className="flex items-center gap-2.5">
                          {PRESET_COLORS.map((color) => (
                            <button
                              key={color.name}
                              onClick={() => {
                                setSelectedColor(color.name);
                                setIsEditing(true);
                              }}
                              className={`w-4 h-4 rounded-none border border-white/10 flex items-center justify-center transition-transform hover:scale-110 ${color.bg}`}
                              title={color.name}
                            >
                              {selectedColor === color.name && (
                                <span className="w-1.5 h-1.5 bg-neutral-200" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono text-neutral-500 uppercase tracking-[0.2em] mb-1.5">
                        Content Body (Supports Draft Format)
                      </label>
                      <textarea
                        value={newContent}
                        onChange={(e) => {
                          setNewContent(e.target.value);
                          setIsEditing(true);
                        }}
                        placeholder="Write note content here..."
                        className="w-full bg-[#050505]/60 border border-white/10 rounded-none p-4 text-xs text-neutral-250 leading-relaxed font-sans focus:outline-none focus:border-white/30 min-h-[240px] resize-none"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="ai-assist"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col justify-between"
                  >
                    <div className="bg-[#050505] border border-white/10 rounded-none p-5 overflow-auto max-h-[350px] flex-1">
                      {aiLoading ? (
                        <div className="h-full flex flex-col items-center justify-center py-16 text-center">
                          <div className="w-4 h-4 border border-white text-neutral-300 border-t-transparent rounded-full animate-spin mb-3" />
                          <p className="text-[10px] uppercase tracking-widest text-neutral-500 font-mono">Synthesizing archives...</p>
                        </div>
                      ) : aiError ? (
                        <div className="text-amber-500 text-xs font-mono border border-amber-950/50 bg-[#0A0A0A] p-4 rounded-none">
                          Error: {aiError}
                        </div>
                      ) : (
                        <div className="prose prose-invert max-w-none text-xs text-neutral-300 whitespace-pre-wrap leading-relaxed">
                          {aiResult || "Select a neural response tool above to generate an intelligent analysis."}
                        </div>
                      )}
                    </div>

                    {!aiLoading && aiResult && (
                      <div className="flex gap-2.5 mt-4 justify-end">
                        <button
                          onClick={appendAIChange}
                          className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono bg-neutral-900 hover:bg-neutral-800 text-neutral-300 rounded-none transition-colors border border-white/5"
                        >
                          Append to Draft
                        </button>
                        <button
                          onClick={applyAIChange}
                          className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono bg-white text-black hover:bg-neutral-200 transition-colors border border-transparent flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" /> Replace Original Note
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Control */}
            {activeTab === "edit" && (
              <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-auto">
                <span className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider">
                  {isEditing ? "Pending commits present" : "Committed successfully"}
                </span>
                <button
                  onClick={handleSave}
                  id="notes-save-btn"
                  disabled={!isEditing}
                  className="px-4 py-2 bg-white hover:bg-neutral-200 text-black font-semibold text-xs tracking-wider uppercase rounded-none transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Save Drafting
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <BookOpen className="w-10 h-10 text-neutral-500 stroke-1 mb-4 opacity-40" />
            <h3 className="text-sm font-serif italic text-neutral-350">No active vault selected</h3>
            <p className="text-xs text-neutral-500 max-w-xs mt-1.5 leading-relaxed">
              Create a new draft or choose an existing draft from the Vault sidebar to start using smart functions.
            </p>
            <button
              onClick={handleCreateNew}
              className="mt-6 px-4 py-2 text-xs uppercase font-mono tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors"
            >
              Start First Draft
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
