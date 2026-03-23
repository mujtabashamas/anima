"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiSendPlaneLine, RiRobot2Line, RiUserLine,
  RiSparklingLine, RiDeleteBinLine, RiRefreshLine,
} from "react-icons/ri";

const WELCOME_MESSAGE = {
  role: "assistant",
  content:
    "Hello! I'm your AI Advisor, powered by your personal knowledge base. I can help you with:\n\n" +
    "- Health & wellness guidance based on your data\n" +
    "- Financial planning and analysis insights\n" +
    "- Productivity tips and strategy recommendations\n" +
    "- Lifestyle optimization advice\n" +
    "- Answering questions from your uploaded documents\n\n" +
    "Ask me anything, and I'll provide personalized answers drawing from your knowledge base and AI capabilities.",
};

const SUGGESTED_PROMPTS = [
  "What are the best morning routines for productivity?",
  "Summarize my recent health trends",
  "Help me create a weekly meal plan",
  "What should I focus on this week?",
];

export default function AIAdvisorPage() {
  const { user, fetchUser } = useAuthStore();
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const loadHistory = useCallback(async () => {
    if (!user?.id || historyLoaded) return;
    try {
      const { data } = await axios.get(`/api/knowledge-base/chat?userId=${user.id}`);
      const history = data.data || [];
      if (history.length > 0) {
        const mapped = history.map((msg) => ({
          role: msg.role || (msg.isUser ? "user" : "assistant"),
          content: msg.content || msg.message || "",
          timestamp: msg.createdAt || msg.timestamp,
        }));
        setMessages([WELCOME_MESSAGE, ...mapped]);
      }
      setHistoryLoaded(true);
    } catch (err) {
      // If endpoint doesn't exist yet or fails, just keep the welcome message
      setHistoryLoaded(true);
    }
  }, [user?.id, historyLoaded]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { role: "user", content: text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post("/api/knowledge-base/chat", {
        userId: user.id,
        message: text,
        context: "global",
      });
      const aiMessage = {
        role: "assistant",
        content: data.data?.response || data.data?.message || "I received your message but couldn't generate a response. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error while processing your request. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleClearChat = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  const handleSuggestedPrompt = (prompt) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const formatMessageContent = (content) => {
    return content.split("\n").map((line, i) => (
      <span key={i}>
        {line}
        {i < content.split("\n").length - 1 && <br />}
      </span>
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: "rgba(255,26,26,0.08)" }}
          >
            <RiSparklingLine className="text-xl" style={{ color: "#ff1a1a" }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#111]">AI Advisor</h1>
            <p className="text-[#555] text-sm">Your personal AI assistant powered by your knowledge base</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleClearChat}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#555] px-4 py-2.5 rounded-xl hover:bg-[#f5f5f5] transition-colors"
          >
            <RiDeleteBinLine />
            Clear
          </button>
          <button
            onClick={() => { setHistoryLoaded(false); loadHistory(); }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#555] px-4 py-2.5 rounded-xl hover:bg-[#f5f5f5] transition-colors"
          >
            <RiRefreshLine />
            Refresh
          </button>
        </div>
      </div>

      {/* Chat Container */}
      <div
        className="bg-white border border-[#eee] rounded-2xl overflow-hidden flex flex-col"
        style={{ height: "calc(100vh - 240px)", minHeight: "500px" }}
      >
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  msg.role === "user" ? "bg-[#111]" : ""
                }`}
                style={msg.role === "assistant" ? { backgroundColor: "rgba(255,26,26,0.08)" } : {}}
              >
                {msg.role === "user" ? (
                  <RiUserLine className="text-sm text-white" />
                ) : (
                  <RiRobot2Line className="text-sm" style={{ color: "#ff1a1a" }} />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#111] text-white rounded-2xl rounded-tr-md"
                    : "bg-[#f7f7f8] text-[#111] rounded-2xl rounded-tl-md border border-[#eee]"
                }`}
              >
                {formatMessageContent(msg.content)}
                {msg.timestamp && (
                  <p className={`text-[10px] mt-2 ${msg.role === "user" ? "text-white/50" : "text-[#bbb]"}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="flex gap-3">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "rgba(255,26,26,0.08)" }}
              >
                <RiRobot2Line className="text-sm" style={{ color: "#ff1a1a" }} />
              </div>
              <div className="bg-[#f7f7f8] border border-[#eee] px-4 py-3 rounded-2xl rounded-tl-md">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#ccc] animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-[#ccc] animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-[#ccc] animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          {/* Suggested Prompts (only show if just welcome message) */}
          {messages.length === 1 && !loading && (
            <div className="pt-4">
              <p className="text-xs font-medium text-[#999] uppercase tracking-wider mb-3">Suggested questions</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTED_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestedPrompt(prompt)}
                    className="text-left px-4 py-3 rounded-xl border border-[#eee] text-sm text-[#555] hover:border-[#ccc] hover:bg-[#fafafa] transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-[#f0f0f0] p-4 bg-[#fafafa]">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                placeholder="Ask your AI Advisor anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={1}
                className="w-full px-4 py-3 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none bg-white"
                style={{ minHeight: "46px", maxHeight: "120px" }}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="flex items-center justify-center w-[46px] h-[46px] rounded-xl text-white transition-all disabled:opacity-40"
              style={{ backgroundColor: "#ff1a1a" }}
            >
              <RiSendPlaneLine className="text-lg" />
            </button>
          </div>
          <p className="text-[10px] text-[#bbb] mt-2 text-center">
            AI Advisor draws from your knowledge base. Responses may not always be accurate.
          </p>
        </div>
      </div>
    </div>
  );
}
