"use client";

import { cn } from "@/lib/cn";
import CharacterCount from "@tiptap/extension-character-count";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Undo2,
} from "lucide-react";
import { useEffect, type ReactNode } from "react";

const MAX_TEXT_CHARS = 5000;

type Props = {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  onTextLengthChange?: (length: number) => void;
  placeholder?: string;
  invalid?: boolean;
};

function ToolbarButton({
  onClick,
  active,
  label,
  children,
  disabled,
}: {
  onClick: () => void;
  active?: boolean;
  label: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-lg transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
        "disabled:opacity-40",
        active
          ? "bg-violet-100 text-[var(--primary)]"
          : "text-slate-600 hover:bg-slate-100",
      )}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({
  id,
  value,
  onChange,
  onTextLengthChange,
  placeholder = "Texte de l'annonce",
  invalid,
}: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      CharacterCount.configure({ limit: MAX_TEXT_CHARS }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        class:
          "tiptap-editor min-h-[12rem] max-h-[50vh] overflow-y-auto px-3.5 py-3 text-base text-[var(--foreground)] focus:outline-none",
        "aria-label": placeholder,
        "data-placeholder": placeholder,
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
      onTextLengthChange?.(ed.storage.characterCount.characters());
    },
  });

  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const current = editor.getHTML();
    if (value !== current) {
      editor.commands.setContent(value || "", { emitUpdate: false });
      onTextLengthChange?.(editor.storage.characterCount.characters());
    }
  }, [editor, value, onTextLengthChange]);

  const textLength = editor?.storage.characterCount.characters() ?? 0;
  const atLimit = textLength >= MAX_TEXT_CHARS;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]",
        "focus-within:ring-2 focus-within:ring-[var(--primary)] focus-within:ring-offset-1",
        invalid && "border-red-400 focus-within:ring-red-500",
      )}
    >
      {editor && (
        <div
          className="flex flex-wrap gap-0.5 border-b border-[var(--border)] bg-[var(--surface-muted)] p-1.5"
          role="toolbar"
          aria-label="Mise en forme"
        >
          <ToolbarButton
            label="Gras"
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="size-4" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            label="Italique"
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="size-4" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            label="Liste à puces"
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List className="size-4" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            label="Liste numérotée"
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="size-4" aria-hidden />
          </ToolbarButton>
          <span className="mx-1 w-px self-stretch bg-[var(--border)]" aria-hidden />
          <ToolbarButton
            label="Annuler"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="size-4" aria-hidden />
          </ToolbarButton>
          <ToolbarButton
            label="Rétablir"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="size-4" aria-hidden />
          </ToolbarButton>
        </div>
      )}

      <EditorContent editor={editor} />

      <p
        className={cn(
          "border-t border-[var(--border)] px-3 py-1.5 text-right text-xs tabular-nums",
          atLimit ? "text-amber-700" : "text-slate-500",
        )}
        aria-live="polite"
      >
        {textLength}/{MAX_TEXT_CHARS} caractères
      </p>
    </div>
  );
}
