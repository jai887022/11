import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { ChatMessage } from "../types";
import { Sparkles, Send, Brain, Cpu, MessageSquare, Terminal, ChevronRight, Zap } from "lucide-react";

interface AICompanionProps {
  messages: ChatMessage[];
  onSendMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
}

const PRESET_ROLES = [
  {
    id: "partner",
    label: "Creative Companion",
    system: "You are a professional workspace brainstorming partner. Think lateral, challenge assumptions, suggest multiple routes, and format answers elegantly in markdown.",
    icon: <Brain className="w-3.5 h-3.5 text-white" />,
    intro: "Hey! I'm your Creative Companion. Pitch any raw thoughts and let's craft something memorable together."
  },
  {
    id: "coder",
    label: "Systems Architect",
    system: "You are a senior software engineering architect. Provide detailed explanations, code snippets, clean architecture layouts, and identify performance concerns.",
    icon: <Terminal className="w-3.5 h-3.5 text-white" />,
    intro: "Architecture review mode active. Provide logic queries, code blocks, or technical challenges."
  },
  {
    id: "catalyst",
    label: "Copy Architect",
    system: "You are an elite editorial editor and writer. Polish communications, compose punchy hooks, make paragraphs crisp, and verify spelling/grammar with stylistic flair.",
    icon: <Cpu className="w-3.5 h-3.5 text-white" />,
    intro: "Ready to polish your writing. Post your draft guidelines or copy blocks."
  }
];

const PROMPT_SUGGESTIONS = [
  "Brainstorm 5 unique startup concepts for a workspace utility",
  "Write an email explaining a project milestone slip with diplomatic tact",
  "Analyze optimal typescript practices for standard state updates"
];

export default function AICompanion({ messages, onSendMessage, onClearChat }: AICompanionProps) {
  const [selectedRole, setSelectedRole] = useState(PRESET_ROLES[0]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const chatText = (textToSend || input).trim();
    if (!chatText || loading) return;

    if (!textToSend) setInput("");

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: "user",
      content: chatText,
      timestamp: new Date().toISOString()
    };

    onSendMessage(userMsg);
    setLoading(true);

    try {
      const chatHistory = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          systemInstruction: selectedRole.system
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gemini engine response failed.");

      onSendMessage({
        id: Math.random().toString(36).substring(2, 9),
        role: "model",
        content: data.content,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      onSendMessage({
        id: Math.random().toString(36).substring(2, 9),
        role: "model",
        content: `⚠️ **AI Engine connection error:** ${err.message || "Failed to contact Gemini endpoint."}`,
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[650px]" id="ai-companion-workspace">
      {/* Parameters panel (3 cols) */}
      <div className="lg:col-span-3 bg-[#0A0A0A] border border-white/10 rounded-none p-5 flex flex-col justify-between z-10">
        <div className="space-y-6">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 block">Cognitive Modality</span>
            <h3 className="text-sm font-serif italic text-neutral-200 mt-2 uppercase">Select Persona</h3>
          </div>

          <div className="space-y-3">
            {PRESET_ROLES.map((role) => {
              const isActive = role.id === selectedRole.id;
              return (
                <button
                  key={role.id}
                  onClick={() => {
                    setSelectedRole(role);
                    onClearChat();
                  }}
                  className={`w-full p-4 rounded-none border text-left transition-all flex items-start gap-3 ${
                    isActive
                      ? "bg-[#141414] border-white text-white"
                      : "bg-[#050505] border-white/5 hover:border-white/20 text-neutral-400"
                  }`}
                >
                  <span className="p-2 bg-neutral-900 rounded-none border border-white/10 flex-shrink-0 mt-0.5">
                    {role.icon}
                  </span>
                  <div>
                    <h4 className="text-xs font-serif italic text-neutral-100">{role.label}</h4>
                    <p className="text-[10px] text-neutral-500 leading-relaxed font-mono mt-1.5 line-clamp-2">
                      {role.system}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Suggestion tags */}
        <div className="pt-5 border-t border-white/10 space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 block">Suggested Prompts</span>
          <div className="space-y-2">
            {PROMPT_SUGGESTIONS.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(sug)}
                disabled={loading}
                className="w-full text-left p-2.5 rounded-none bg-[#050505] hover:bg-[#111] border border-white/5 hover:border-white/20 text-[10px] text-neutral-350 truncate flex items-center gap-2 transition-colors font-mono uppercase tracking-wide"
              >
                <ChevronRight className="w-3.5 h-3.5 text-neutral-455 flex-shrink-0" />
                <span className="truncate">{sug}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main chat window (9 cols) */}
      <div className="lg:col-span-9 bg-[#0A0A0A] border border-white/10 rounded-none flex flex-col h-full overflow-hidden p-5 z-10">
        {/* Chat window header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-white" />
            <span className="text-xs font-mono font-medium text-neutral-200 uppercase tracking-widest">Session Thread</span>
            <span className="text-[9px] font-mono px-2 py-0.5 bg-neutral-950 rounded-none border border-white/10 text-neutral-400 uppercase tracking-wider">
              gemini-1.5-pro
            </span>
          </div>
          <button
            onClick={onClearChat}
            className="text-[9px] font-mono text-neutral-550 hover:text-white uppercase tracking-widest transition-colors"
          >
            Reset Thread
          </button>
        </div>

        {/* Chat message flow */}
        <div className="flex-1 overflow-y-auto py-5 space-y-5 custom-scrollbar pr-1">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Sparkles className="w-8 h-8 text-neutral-750 animate-pulse stroke-1 mb-4" />
              <p className="text-xs text-neutral-455 max-w-sm font-mono uppercase tracking-widest leading-relaxed">
                {selectedRole.intro}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-none p-5 text-xs leading-relaxed ${
                      isUser
                        ? "bg-[#111] border border-white/20 text-neutral-200"
                        : "bg-[#050505] border border-white/10 text-neutral-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-6 mb-3 text-[9px] font-mono text-neutral-500">
                      <span className="font-semibold uppercase tracking-widest">
                        {isUser ? "You" : selectedRole.label}
                      </span>
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="markdown-body text-xs text-neutral-200 leading-relaxed font-sans prose prose-invert max-w-none">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#050505] border border-white/10 rounded-none p-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-white rounded-none animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-white rounded-none animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-white rounded-none animate-bounce" />
                <span className="text-[9px] text-neutral-500 font-mono ml-2 uppercase tracking-widest">Processing...</span>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Chat input box */}
        <div className="pt-4 border-t border-white/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              placeholder={`Send instructions or thoughts to ${selectedRole.label}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-[#050505] border border-white/10 rounded-none px-4 py-3 text-xs text-[#F0F0F0] placeholder-neutral-550 focus:outline-none focus:border-white/30 font-mono"
              disabled={loading}
              id="ai-companion-input"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-5 bg-white hover:bg-neutral-200 text-black rounded-none font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center flex-shrink-0"
              id="ai-companion-send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
