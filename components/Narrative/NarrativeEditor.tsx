"use client";

import React from "react";
import Button from "@/components/Common/Button";

interface NarrativeEditorProps {
  narrativeId?: string;
  initialContent: string;
  isLoading?: boolean;
  onSave: (content: string) => Promise<void>;
  onCancel?: () => void;
}

export default function NarrativeEditor({
  initialContent,
  isLoading = false,
  onSave,
  onCancel,
}: NarrativeEditorProps) {
  const [content, setContent] = React.useState(initialContent);
  const [saving, setSaving] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleSave = async () => {
    try {
      setSaving(true);
      await onSave(content);
    } catch (error) {
      console.error("Save error:", error);
      alert("Failed to save narrative");
    } finally {
      setSaving(false);
    }
  };

  const insertFormatting = (before: string, after: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const beforeText = content.substring(0, start);
    const afterText = content.substring(end);

    setContent(beforeText + before + selectedText + after + afterText);

    // Restore cursor position
    setTimeout(() => {
      textarea.selectionStart = start + before.length;
      textarea.selectionEnd = start + before.length + selectedText.length;
      textarea.focus();
    }, 0);
  };

  const characterCount = content.length;
  const wordCount = content.trim().split(/\s+/).filter((w) => w).length;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 p-3 bg-gray-100 rounded-lg border border-gray-300">
        <Button
          size="sm"
          variant="outline"
          onClick={() => insertFormatting("**", "**")}
          disabled={isLoading || saving}
          title="Bold"
        >
          B
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => insertFormatting("_", "_")}
          disabled={isLoading || saving}
          title="Italic"
        >
          I
        </Button>
        <div className="border-l border-gray-400 mx-2"></div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => insertFormatting("\n• ")}
          disabled={isLoading || saving}
          title="Bullet Point"
        >
          •
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => insertFormatting("\n1. ")}
          disabled={isLoading || saving}
          title="Numbered List"
        >
          1.
        </Button>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={isLoading || saving}
        className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm"
        placeholder="Enter narrative text..."
      />

      {/* Stats */}
      <div className="flex justify-between items-center text-sm text-gray-600">
        <div className="space-x-4">
          <span>Words: {wordCount}</span>
          <span>Characters: {characterCount}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          onClick={handleSave}
          loading={saving}
          disabled={isLoading || content === initialContent}
        >
          Save Changes
        </Button>
        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
