import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getSelection, BaseSelection, COMMAND_PRIORITY_CRITICAL } from "lexical";
import { SELECTION_CHANGE_COMMAND } from "lexical";
import { useEffect } from "react";

export function useUpdateToolbarHandler(callback: (selection: BaseSelection) => void) {
  const [editor] = useLexicalComposerContext();
  const { activeEditor } = useToolbarContext();

  useEffect(() => {
    return activeEditor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        const selection = $getSelection();
        if (selection) {
          callback(selection);
        }
        return false;
      },
      COMMAND_PRIORITY_CRITICAL
    );
  }, [editor, callback, activeEditor]);

  useEffect(() => {
    activeEditor.getEditorState().read(() => {
      const selection = $getSelection();
      if (selection) {
        callback(selection);
      }
    });
  }, [activeEditor, callback]);
}
