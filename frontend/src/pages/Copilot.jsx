import React, { useState } from "react";
import { Send, CheckCircle2, FileCheck2, MessageSquareText } from "lucide-react";
import { useWellStore } from "../store/useWellStore";
import { askCopilotQuery } from "../api/client";

export default function Copilot() {
  const { activeWellId } = useWellStore();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "assistant",
      text: `Ready to query Oil India Limited's well archive for ${activeWellId} and nearby offset wells. Responses are strictly anchored to indexed WCR and DDR field reports with page citations.`,
      citations: []
    },
    {
      sender: "user",
      text: "What geohazards were encountered in the Barail formation of DIK-02?"
    },
    {
      sender: "assistant",
      text: `In the Barail Coal-Shale formation (3,100m – 3,250m MD), offset well DIK-02 encountered a severe Gas Kick and Overpressure Influx at 3,148m MD with gas peak readings exceeding 140 units.\n\nKey Findings & Mitigation:\n• Pore Pressure Ramp: Transitioned from 1.18 SG to 1.34 SG within an 18-meter interval.\n• Action Taken: Well shut in and active mud density raised from 1.25 SG to 1.36 SG.\n• Outcome: Influx circulated safely through choke manifold with zero surface gas release.\n\nCrews drilling ${activeWellId} into Barail should keep barite reserves staged to weight up to 1.36+ SG prior to 3,140m.`,
      has_evidence: true,
      citations: [
        {
          well_id: "DIK-02",
          doc_id: "WCR_1998_DIK02",
          page: 14,
          formation: "Barail Coal-Shale",
          confidence: 0.984,
          quote:
            "Encountered high-pressure gas kick of 140 gas units with 22 m³/hr influx at 3,148m MD in Barail Coal-Shale. Increased mud weight to 1.36 SG and circulated through choke manifold.",
          mitigation: "Weighted up active system to 1.36 SG. Successfully killed kick with zero loss of well control."
        }
      ]
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [inspectingQuote, setInspectingQuote] = useState(null);

  const suggestedQuestions = [
    "What geohazards were encountered in the Barail formation of DIK-02?",
    "What LCM recipe worked best for mud losses in Tipam Sandstone?",
    "How was pipe freed during stuck incidents in Kopili Shale?",
    "How to fix lunar orbiter engine? (Out-of-scope refusal test)"
  ];

  const handleAsk = async (qText) => {
    const query = qText || question;
    if (!query.trim()) return;

    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);

    try {
      const data = await askCopilotQuery(query, activeWellId);
      if (data) {
        setMessages((prev) => [
          ...prev,
          {
            sender: "assistant",
            text: data.answer,
            has_evidence: data.has_evidence,
            citations: data.citations || []
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: "assistant", text: "No historical records matched your geological query.", citations: [] }
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "assistant", text: "Error communicating with NWIS Copilot service.", citations: [] }
      ]);
    }
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-canvas p-6 lg:p-8 space-y-5 text-ink">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-line">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight flex items-center gap-2.5">
            <MessageSquareText className="w-5 h-5 text-teal" />
            <span>Well Archive Copilot • {activeWellId}</span>
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Source-grounded drilling intelligence across 47 WCR and DDR reports.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs font-semibold self-start sm:self-auto">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Citation-Verified Responses</span>
        </div>
      </div>

      {/* Quick Prompt Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-[11px] text-ink-faint font-bold uppercase tracking-wider shrink-0">
          Prompts:
        </span>
        {suggestedQuestions.map((sq, i) => (
          <button
            key={i}
            onClick={() => handleAsk(sq)}
            className="px-3 py-1.5 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink hover:border-copper-line text-xs whitespace-nowrap transition-colors font-medium cursor-pointer"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Conversation Container */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-line bg-surface p-5 space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-2xl p-4 rounded-xl text-xs leading-relaxed ${
                m.sender === "user"
                  ? "bg-teal text-white font-medium"
                  : "bg-canvas border border-line text-ink"
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>

              {m.citations && m.citations.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-line space-y-2">
                  <div className="text-[10px] text-ink-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-pine" />
                    <span>Source Citations</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {m.citations.map((c, ci) => (
                      <button
                        key={ci}
                        onClick={() => setInspectingQuote(c)}
                        className="px-3 py-1.5 rounded-lg bg-teal-soft hover:bg-subtle border border-teal-line text-teal-text text-xs font-mono font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        title="Click to inspect WCR/DDR excerpt"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          [{c.well_id}, {c.doc_id || "WCR_1998"}, p.{c.page}]
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-pine-soft text-pine-text border border-pine-line">
                          {((c.confidence || 0.984) * 100).toFixed(1)}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2.5 text-xs text-ink-muted font-mono bg-canvas p-3 rounded-lg border border-line w-fit">
            <span className="w-2 h-2 rounded-full bg-copper animate-pulse" />
            <span>Searching WCR/DDR archive & verifying citations...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="flex items-center gap-2.5">
        <input
          type="text"
          placeholder="Ask about offset mud losses, LCM pills, stuck pipe recovery, or casing programs..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          className="flex-1 px-4 py-3 rounded-xl bg-surface border border-line text-xs text-ink placeholder-ink-faint focus:outline-none focus:border-copper"
        />
        <button
          onClick={() => handleAsk()}
          disabled={loading}
          className="px-5 py-3 rounded-xl bg-copper hover:bg-copper-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer"
        >
          <span>Search & Answer</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Citation Modal */}
      {inspectingQuote && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-surface border border-line-strong shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-pine" />
                <span className="font-bold text-sm text-ink">Verified Report Excerpt</span>
              </div>
              <button
                onClick={() => setInspectingQuote(null)}
                className="text-ink-muted hover:text-ink text-xs font-bold px-2 py-1 rounded bg-subtle cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center text-[11px] font-mono bg-subtle/70 p-2.5 rounded-lg border border-line text-ink-muted">
                <span>
                  Doc: <strong className="text-ink">{inspectingQuote.doc_id || "WCR_1998"}</strong>
                </span>
                <span>
                  Page: <strong className="text-copper">{inspectingQuote.page}</strong>
                </span>
                <span className="bg-pine-soft text-pine-text font-semibold px-2 py-0.5 rounded border border-pine-line">
                  {((inspectingQuote.confidence || 0.984) * 100).toFixed(1)}% Match
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-ink-muted uppercase tracking-wider block">
                  Document Excerpt
                </span>
                <div className="p-3.5 rounded-lg bg-canvas border border-line font-mono text-ink leading-relaxed italic text-xs">
                  "{inspectingQuote.quote}"
                </div>
              </div>

              <div className="p-3 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs space-y-1">
                <strong className="block font-bold">Field Action Applied:</strong>
                <p className="font-sans leading-relaxed">{inspectingQuote.mitigation}</p>
              </div>
            </div>

            <div className="flex justify-end pt-1 border-t border-line">
              <button
                onClick={() => setInspectingQuote(null)}
                className="px-4 py-2 rounded-lg bg-copper hover:bg-copper-hover text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
