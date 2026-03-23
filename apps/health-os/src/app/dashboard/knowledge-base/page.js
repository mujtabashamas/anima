"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiBookOpenLine, RiAddLine, RiUploadCloud2Line, RiChat3Line,
  RiFileTextLine, RiFolder3Line, RiCloseLine, RiSendPlaneLine,
  RiArrowLeftLine, RiDeleteBinLine, RiSearchLine, RiDatabase2Line,
  RiGlobalLine, RiHeartPulseLine, RiMoneyDollarCircleLine,
  RiFlashlightLine, RiLeafLine,
} from "react-icons/ri";

const SCOPES = [
  { value: "global", label: "Global", icon: RiGlobalLine, color: "#6366f1" },
  { value: "health", label: "Health", icon: RiHeartPulseLine, color: "#ef4444" },
  { value: "finance", label: "Finance", icon: RiMoneyDollarCircleLine, color: "#22c55e" },
  { value: "productivity", label: "Productivity", icon: RiFlashlightLine, color: "#f97316" },
  { value: "lifestyle", label: "Lifestyle", icon: RiLeafLine, color: "#14b8a6" },
];

const SCOPE_COLORS = {
  global: { bg: "#eef2ff", text: "#6366f1" },
  health: { bg: "#fef2f2", text: "#ef4444" },
  finance: { bg: "#f0fdf4", text: "#22c55e" },
  productivity: { bg: "#fff7ed", text: "#f97316" },
  lifestyle: { bg: "#f0fdfa", text: "#14b8a6" },
};

export default function KnowledgeBasePage() {
  const { user, fetchUser } = useAuthStore();
  const [kbList, setKbList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeKb, setActiveKb] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [filterScope, setFilterScope] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  const [createForm, setCreateForm] = useState({
    name: "",
    description: "",
    scope: "global",
  });

  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  const loadKbs = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/knowledge-base?userId=${user.id}`);
      setKbList(data.data || []);
    } catch (err) {
      console.error("Failed to load knowledge bases:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadKbs();
  }, [loadKbs]);

  const loadDocuments = useCallback(async (kbId) => {
    try {
      const { data } = await axios.get(`/api/knowledge-base/documents?knowledgeBaseId=${kbId}`);
      setDocuments(data.data || []);
    } catch (err) {
      console.error("Failed to load documents:", err);
      setDocuments([]);
    }
  }, []);

  const handleCreateKb = async () => {
    if (!createForm.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        userId: user.id,
        name: createForm.name.trim(),
        description: createForm.description.trim(),
        scope: createForm.scope,
      };
      const { data } = await axios.post("/api/knowledge-base", payload);
      setKbList((prev) => [data.data, ...prev]);
      setCreateForm({ name: "", description: "", scope: "global" });
      setShowCreateModal(false);
    } catch (err) {
      console.error("Failed to create KB:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeKb) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("knowledgeBaseId", activeKb.id);
      formData.append("userId", user.id);
      const { data } = await axios.post("/api/knowledge-base/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setDocuments((prev) => [data.data, ...prev]);
      // Reload KB list to update counts
      loadKbs();
    } catch (err) {
      console.error("Failed to upload file:", err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleOpenKb = (kb) => {
    setActiveKb(kb);
    setShowChat(false);
    setChatMessages([]);
    loadDocuments(kb.id);
  };

  const handleBackToList = () => {
    setActiveKb(null);
    setDocuments([]);
    setShowChat(false);
    setChatMessages([]);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userMessage = { role: "user", content: chatInput.trim() };
    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setChatLoading(true);
    try {
      const { data } = await axios.post("/api/knowledge-base/chat", {
        userId: user.id,
        knowledgeBaseId: activeKb.id,
        message: userMessage.content,
        context: activeKb.scope,
      });
      const aiMessage = {
        role: "assistant",
        content: data.data?.response || data.data?.message || "No response received.",
      };
      setChatMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const filteredKbs = filterScope === "all"
    ? kbList
    : kbList.filter((kb) => kb.scope === filterScope);

  // ---- Detail View (inside a KB) ----
  if (activeKb) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleBackToList}
            className="p-2 rounded-xl hover:bg-[#f5f5f5] transition-colors text-[#555]"
          >
            <RiArrowLeftLine className="text-xl" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#111]">{activeKb.name}</h1>
              <span
                className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: SCOPE_COLORS[activeKb.scope]?.bg || "#f5f5f5",
                  color: SCOPE_COLORS[activeKb.scope]?.text || "#555",
                }}
              >
                {activeKb.scope}
              </span>
            </div>
            {activeKb.description && (
              <p className="text-[#555] mt-1 text-sm">{activeKb.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowChat(!showChat)}
              className={`inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all ${
                showChat
                  ? "bg-[#f5f5f5] text-[#111]"
                  : "text-white"
              }`}
              style={!showChat ? { backgroundColor: "#ff1a1a" } : {}}
            >
              <RiChat3Line />
              {showChat ? "Documents" : "Chat with KB"}
            </button>
          </div>
        </div>

        {showChat ? (
          /* Chat Interface */
          <div className="bg-white border border-[#eee] rounded-2xl overflow-hidden flex flex-col" style={{ height: "65vh" }}>
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
                    <RiChat3Line className="text-2xl" style={{ color: "#ff1a1a" }} />
                  </div>
                  <p className="text-sm font-semibold text-[#111]">Chat with {activeKb.name}</p>
                  <p className="text-xs text-[#999] mt-1 max-w-sm">
                    Ask questions about your uploaded documents. The AI will search through your knowledge base to provide answers.
                  </p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#111] text-white rounded-br-md"
                        : "bg-[#f5f5f5] text-[#111] rounded-bl-md"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#f5f5f5] text-[#999] px-4 py-3 rounded-2xl rounded-bl-md text-sm">
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="border-t border-[#f0f0f0] p-4">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Ask about your documents..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendChat();
                    }
                  }}
                  className="flex-1 px-4 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
                <button
                  onClick={handleSendChat}
                  disabled={chatLoading || !chatInput.trim()}
                  className="p-2.5 rounded-xl text-white transition-all disabled:opacity-50"
                  style={{ backgroundColor: "#ff1a1a" }}
                >
                  <RiSendPlaneLine className="text-lg" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Documents View */
          <>
            {/* Upload Section */}
            <div className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
                    <RiUploadCloud2Line className="text-lg" style={{ color: "#ff1a1a" }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111]">Upload Documents</p>
                    <p className="text-xs text-[#999]">PDF, TXT, MD, CSV, JSON, DOCX</p>
                  </div>
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,.md,.csv,.json,.docx"
                    onChange={handleUploadFile}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all disabled:opacity-50"
                    style={{ backgroundColor: "#ff1a1a" }}
                  >
                    <RiUploadCloud2Line />
                    {uploading ? "Uploading..." : "Upload File"}
                  </button>
                </div>
              </div>
            </div>

            {/* Documents List */}
            <div className="bg-white border border-[#eee] rounded-2xl overflow-hidden hover:shadow-md transition-all">
              <div className="px-5 py-4 border-b border-[#f0f0f0] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RiFileTextLine className="text-[#999]" />
                  <h2 className="text-base font-bold text-[#111]">Documents</h2>
                </div>
                <span className="text-xs text-[#999]">{documents.length} document{documents.length !== 1 ? "s" : ""}</span>
              </div>

              {documents.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#f5f5f5]">
                    <RiFileTextLine className="text-2xl text-[#999]" />
                  </div>
                  <p className="text-sm font-semibold text-[#111]">No documents yet</p>
                  <p className="text-xs text-[#999] mt-1">Upload files to start building this knowledge base.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#f5f5f5]">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between px-5 py-4 hover:bg-[#fafafa] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#f5f5f5]">
                          <RiFileTextLine className="text-[#999]" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#111]">{doc.name || doc.fileName || "Untitled"}</p>
                          <p className="text-xs text-[#999]">
                            {doc.chunkCount ? `${doc.chunkCount} chunks` : "Processing..."}
                            {doc.createdAt && ` / ${new Date(doc.createdAt).toLocaleDateString()}`}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 rounded-lg hover:bg-red-50 text-[#999] hover:text-red-500 transition-colors">
                        <RiDeleteBinLine className="text-sm" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  // ---- KB List View ----
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">Knowledge Base</h1>
          <p className="text-[#555] mt-1">Upload files, build knowledge, and chat with your data across all sections.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          New Knowledge Base
        </button>
      </div>

      {/* Scope Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setFilterScope("all")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            filterScope === "all"
              ? "text-white"
              : "bg-[#f5f5f5] text-[#555] hover:bg-[#eee]"
          }`}
          style={filterScope === "all" ? { backgroundColor: "#ff1a1a" } : {}}
        >
          All
        </button>
        {SCOPES.map((scope) => (
          <button
            key={scope.value}
            onClick={() => setFilterScope(scope.value)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filterScope === scope.value
                ? "text-white"
                : "bg-[#f5f5f5] text-[#555] hover:bg-[#eee]"
            }`}
            style={filterScope === scope.value ? { backgroundColor: scope.color } : {}}
          >
            <scope.icon className="text-sm" />
            {scope.label}
          </button>
        ))}
      </div>

      {/* KB Cards */}
      {loading ? (
        <div className="bg-white border border-[#eee] rounded-2xl p-12 text-center">
          <p className="text-sm text-[#999]">Loading knowledge bases...</p>
        </div>
      ) : filteredKbs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredKbs.map((kb) => (
            <div
              key={kb.id}
              onClick={() => handleOpenKb(kb)}
              className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: SCOPE_COLORS[kb.scope]?.bg || "#f5f5f5" }}>
                  <RiDatabase2Line style={{ color: SCOPE_COLORS[kb.scope]?.text || "#555" }} />
                </div>
                <span
                  className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: SCOPE_COLORS[kb.scope]?.bg || "#f5f5f5",
                    color: SCOPE_COLORS[kb.scope]?.text || "#555",
                  }}
                >
                  {kb.scope}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#111] group-hover:text-[#ff1a1a] transition-colors">
                {kb.name}
              </h3>
              {kb.description && (
                <p className="text-xs text-[#555] mt-1 line-clamp-2">{kb.description}</p>
              )}
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#f5f5f5]">
                <div className="flex items-center gap-1.5">
                  <RiFileTextLine className="text-[#999] text-xs" />
                  <span className="text-xs text-[#999]">{kb.documentCount || 0} docs</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RiDatabase2Line className="text-[#999] text-xs" />
                  <span className="text-xs text-[#999]">{kb.chunkCount || 0} chunks</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-8">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255,26,26,0.08)" }}>
              <RiFolder3Line className="text-3xl" style={{ color: "#ff1a1a" }} />
            </div>
            <p className="mt-4 text-base font-semibold text-[#111]">
              {filterScope !== "all" ? `No ${filterScope} knowledge bases yet` : "No knowledge bases yet"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-[#999]">
              Create a knowledge base, upload your files (research papers, health docs, financial reports),
              and chat with them from any section of Anima.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all"
              style={{ backgroundColor: "#ff1a1a" }}
            >
              <RiAddLine />
              Create Your First KB
            </button>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setShowCreateModal(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="relative bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Create Knowledge Base</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-xl hover:bg-[#f5f5f5] transition-colors text-[#999]"
              >
                <RiCloseLine className="text-xl" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Name</label>
                <input
                  type="text"
                  placeholder="e.g. Health Research, Finance Reports..."
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  placeholder="What kind of documents will be in this knowledge base?"
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-2">Scope</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SCOPES.map((scope) => (
                    <button
                      key={scope.value}
                      onClick={() => setCreateForm({ ...createForm, scope: scope.value })}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                        createForm.scope === scope.value
                          ? "border-[#111] bg-[#fafafa]"
                          : "border-[#e5e5e5] hover:border-[#ccc]"
                      }`}
                    >
                      <scope.icon style={{ color: scope.color }} />
                      <span className="text-[#111]">{scope.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleCreateKb}
                disabled={saving || !createForm.name.trim()}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Creating..." : "Create Knowledge Base"}
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-sm text-[#777] hover:text-[#111] transition-colors px-4 py-2.5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
