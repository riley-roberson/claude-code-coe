"use client";

import { useState, useRef, useCallback } from "react";

interface FileUploadProps {
  onContent: (content: string, filename: string) => void;
}

export function FileUpload({ onContent }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteContent, setPasteContent] = useState("");
  const [pasteFilename, setPasteFilename] = useState("CLAUDE.md");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        onContent(text, file.name);
      };
      reader.readAsText(file);
    },
    [onContent]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div className="space-y-4">
      {!pasteMode ? (
        <>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
              isDragging
                ? "border-accent bg-accent/5"
                : "border-border hover:border-muted"
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".md,.json,.yaml,.yml,.txt"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
              className="hidden"
            />
            <svg
              className="w-10 h-10 mx-auto mb-4 text-muted"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="text-foreground font-medium mb-1">
              Drop a file here or click to browse
            </p>
            <p className="text-sm text-muted">
              Supports CLAUDE.md, skill files (.md), settings.json, and more
            </p>
          </div>
          <button
            onClick={() => setPasteMode(true)}
            className="text-sm text-muted hover:text-accent transition-colors"
          >
            Or paste content directly
          </button>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted">Filename:</label>
            <select
              value={pasteFilename}
              onChange={(e) => setPasteFilename(e.target.value)}
              className="bg-card border border-border rounded px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              <option value="CLAUDE.md">CLAUDE.md</option>
              <option value="skill.md">skill.md</option>
              <option value="settings.json">settings.json</option>
              <option value="hooks.json">hooks.json</option>
            </select>
          </div>
          <textarea
            value={pasteContent}
            onChange={(e) => setPasteContent(e.target.value)}
            placeholder="Paste your file content here..."
            rows={12}
            className="w-full bg-card border border-border rounded-lg p-4 text-sm font-mono text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 resize-y"
          />
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (pasteContent.trim()) {
                  onContent(pasteContent, pasteFilename);
                }
              }}
              disabled={!pasteContent.trim()}
              className="px-4 py-2 bg-accent hover:bg-accent-light disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
            >
              Analyze
            </button>
            <button
              onClick={() => {
                setPasteMode(false);
                setPasteContent("");
              }}
              className="px-4 py-2 text-sm text-muted hover:text-foreground transition-colors"
            >
              Back to file upload
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
