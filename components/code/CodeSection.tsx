"use client";

import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { Upload, Wrench, FileCode2, Copy } from "lucide-react";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAppStore } from "@/lib/stores/useAppStore";
import { simulateUpload } from "@/lib/mock/actions";

export function CodeSection() {
  const { commits, addCommit, walletAddress } = useAppStore();
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const dropRef = useRef<HTMLTextAreaElement>(null);

  async function onStore() {
    if (!walletAddress) return toast.error("Connect a Sui wallet first");
    if (!text.trim()) return toast.error("Paste or drop some code first");

    setProgress(0);
    const { cid } = await simulateUpload(setProgress);
    addCommit({
      id: cid,
      title: title.trim() || "untitled snippet",
      cid,
      author: walletAddress,
      size: new Blob([text]).size,
      ts: Date.now(),
    });
    toast.success("Stored on Walrus");
    setText("");
    setTitle("");
    setProgress(null);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      file.text().then((t) => {
        setText(t);
        if (!title) setTitle(file.name);
      });
    }
  }

  return (
    <div>
      <SectionHeader
        title="Codeberg"
        subtitle="Push snippets to decentralised storage. Each upload is a Proof-of-Build."
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Terminal */}
        <div className="card font-mono">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-coral/70" />
            <span className="h-3 w-3 rounded-full bg-cream/40" />
            <span className="h-3 w-3 rounded-full bg-mint/70" />
            <span className="ml-2 text-xs text-cream/40">walrus://upload</span>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="snippet name"
            className="mb-2 w-full rounded-lg border border-white/10 bg-base-900/60 px-3 py-2 text-sm text-cream outline-none focus:border-mint/40"
          />
          <textarea
            ref={dropRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            placeholder="// paste code or drop a file here"
            rows={10}
            className="w-full resize-none rounded-lg border border-dashed border-white/15 bg-base-900/60 p-3 text-sm text-mint/90 outline-none focus:border-mint/40"
          />

          {progress !== null && (
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-cream/50">
                <span>Uploading to Walrus…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-mint to-lilac transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            onClick={onStore}
            disabled={progress !== null}
            className="btn-primary mt-4 w-full"
          >
            <Upload size={15} /> Store on Walrus
          </button>
        </div>

        {/* Recent commits */}
        <div>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-cream/40">
            Recent Commits
          </h3>
          {commits.length === 0 ? (
            <div className="card text-center text-sm text-cream/40">
              No commits yet. Your Proof-of-Build history appears here.
            </div>
          ) : (
            <div className="space-y-3">
              {commits.map((c) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileCode2 size={15} className="shrink-0 text-lilac" />
                      <span className="truncate text-sm font-medium text-cream">{c.title}</span>
                    </div>
                    <span className="pill shrink-0 bg-mint/15 text-[10px] text-mint">
                      <Wrench size={10} /> Proof-of-Build
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-cream/40">
                    <span className="truncate font-mono">{c.cid.slice(0, 18)}…</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(c.cid);
                        toast.success("CID copied");
                      }}
                      className="flex items-center gap-1 hover:text-cream"
                    >
                      <Copy size={11} /> copy
                    </button>
                  </div>
                  <div className="mt-1 text-[10px] text-cream/30">
                    {c.size} bytes · {new Date(c.ts).toLocaleTimeString()}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
