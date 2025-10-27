"use client";

import { editorTheme } from "@admin/app/_components/lexical/editor/themes/editor-theme";
import { InitialConfigType, LexicalComposer } from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { TooltipProvider } from "@workspace/ui/components/tooltip";
import { cn } from "@workspace/ui/lib/utils";
import { EditorState, SerializedEditorState } from "lexical";
import debounce from "lodash/debounce";
import { useCallback, useEffect, useMemo } from "react";

import { nodes } from "./nodes";
import { Plugins } from "./plugins";

const editorConfig: InitialConfigType = {
  namespace: "Content-Editor",
  theme: editorTheme,
  nodes,
  onError: (error: Error) => {
    console.error(error);
  },
};

function EditableStatePlugin({ disabled }: { disabled: boolean }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  return null;
}

export function Editor({
  editorState,
  editorSerializedState,
  onChange,
  onSerializedChange,
  disabled = false,
}: {
  editorState?: EditorState;
  editorSerializedState?: SerializedEditorState;
  onChange?: (editorState: EditorState) => void;
  onSerializedChange?: (editorSerializedState: SerializedEditorState) => void;
  disabled?: boolean;
}) {
  const debouncedOnChange = useMemo(
    () =>
      debounce((editorState: EditorState) => {
        onChange?.(editorState);
        onSerializedChange?.(editorState.toJSON());
      }, 300),
    [onChange, onSerializedChange]
  );

  // Cleanup debounce on unmount
  const cleanup = useCallback(() => {
    debouncedOnChange.cancel();
  }, [debouncedOnChange]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return (
    <div
      className={cn(
        "border-1 border-white-stroke overflow-hidden rounded-xl",
        disabled
          ? "bg-input-background-disabled border-input-border-disabled text-input-text-disabled pointer-events-none cursor-not-allowed"
          : ""
      )}
    >
      <LexicalComposer
        initialConfig={{
          ...editorConfig,
          ...(editorState ? { editorState } : {}),
          ...(editorSerializedState ? { editorState: JSON.stringify(editorSerializedState) } : {}),
        }}
      >
        <TooltipProvider>
          <EditableStatePlugin disabled={disabled} />
          <Plugins />
          <OnChangePlugin
            ignoreSelectionChange={true}
            onChange={(editorState: EditorState) => {
              debouncedOnChange(editorState);
            }}
          />
        </TooltipProvider>
      </LexicalComposer>
    </div>
  );
}
