"use client";

import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

function getLabel(toolName: string, args: Record<string, unknown>): string {
  const path = args.path as string | undefined;
  const filename = path ? (path.split("/").pop() ?? path) : null;

  if (toolName === "str_replace_editor") {
    const command = args.command as string | undefined;
    if (command === "create") return filename ? `Creating ${filename}` : "Creating file";
    if (command === "view") return filename ? `Viewing ${filename}` : "Viewing file";
    return filename ? `Editing ${filename}` : "Editing file";
  }

  if (toolName === "file_manager") {
    const command = args.command as string | undefined;
    if (command === "delete") return filename ? `Deleting ${filename}` : "Deleting file";
    if (command === "rename") {
      const newPath = args.new_path as string | undefined;
      const newFilename = newPath ? (newPath.split("/").pop() ?? newPath) : null;
      return filename && newFilename ? `Renaming ${filename} to ${newFilename}` : "Renaming file";
    }
  }

  return toolName;
}

interface ToolCallBadgeProps {
  tool: ToolInvocation;
}

export function ToolCallBadge({ tool }: ToolCallBadgeProps) {
  const label = getLabel(tool.toolName, tool.args as Record<string, unknown>);
  const isDone = tool.state === "result" && tool.result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
