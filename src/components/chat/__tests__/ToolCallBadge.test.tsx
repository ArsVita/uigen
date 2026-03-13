import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeToolInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "call" | "result" = "result",
  result: unknown = "Success"
): ToolInvocation {
  return { toolCallId: "test-id", toolName, args, state, result } as ToolInvocation;
}

// str_replace_editor labels

test("shows 'Creating' with filename for create command", () => {
  render(<ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "create", path: "/App.jsx" })} />);
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("shows 'Editing' with filename for str_replace command", () => {
  render(<ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "str_replace", path: "/src/components/Button.tsx" })} />);
  expect(screen.getByText("Editing Button.tsx")).toBeDefined();
});

test("shows 'Editing' with filename for insert command", () => {
  render(<ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "insert", path: "/App.jsx" })} />);
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Viewing' with filename for view command", () => {
  render(<ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "view", path: "/App.jsx" })} />);
  expect(screen.getByText("Viewing App.jsx")).toBeDefined();
});

test("shows 'Creating file' when create command has no path", () => {
  render(<ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "create" })} />);
  expect(screen.getByText("Creating file")).toBeDefined();
});

test("shows 'Editing file' when no path is provided", () => {
  render(<ToolCallBadge tool={makeToolInvocation("str_replace_editor", {})} />);
  expect(screen.getByText("Editing file")).toBeDefined();
});

// file_manager labels

test("shows 'Deleting' with filename for delete command", () => {
  render(<ToolCallBadge tool={makeToolInvocation("file_manager", { command: "delete", path: "/src/old.tsx" })} />);
  expect(screen.getByText("Deleting old.tsx")).toBeDefined();
});

test("shows 'Renaming' with filenames for rename command", () => {
  render(<ToolCallBadge tool={makeToolInvocation("file_manager", { command: "rename", path: "/src/old.tsx", new_path: "/src/new.tsx" })} />);
  expect(screen.getByText("Renaming old.tsx to new.tsx")).toBeDefined();
});

test("shows 'Renaming file' when rename command has no paths", () => {
  render(<ToolCallBadge tool={makeToolInvocation("file_manager", { command: "rename" })} />);
  expect(screen.getByText("Renaming file")).toBeDefined();
});

// Unknown tool fallback

test("falls back to tool name for unknown tools", () => {
  render(<ToolCallBadge tool={makeToolInvocation("some_unknown_tool", {})} />);
  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});

// State indicators

test("shows green dot when tool call is complete", () => {
  const { container } = render(
    <ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "create", path: "/App.jsx" }, "result", "Success")} />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("shows spinner when tool call is in progress", () => {
  const { container } = render(
    <ToolCallBadge tool={makeToolInvocation("str_replace_editor", { command: "create", path: "/App.jsx" }, "call", undefined)} />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});
