"use client";

import { useFloatingLinkContext } from "@admin/app/_components/lexical/editor/context/floating-link-context";
import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@admin/app/_components/lexical/editor/editor-hooks/use-update-toolbar";
import { getSelectedNode } from "@admin/app/_components/lexical/editor/utils/get-selected-node";
import { sanitizeUrl } from "@admin/app/_components/lexical/editor/utils/url";
import { $isLinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import { Button } from "@workspace/ui/components/button";
import { $isRangeSelection, BaseSelection, COMMAND_PRIORITY_NORMAL } from "lexical";
import { KEY_MODIFIER_COMMAND } from "lexical";
import { LinkIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function LinkToolbarPlugin() {
  const { activeEditor } = useToolbarContext();
  const { setIsLinkEditMode } = useFloatingLinkContext();
  const [isLink, setIsLink] = useState(false);

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      const node = getSelectedNode(selection);
      const parent = node.getParent();
      if ($isLinkNode(parent) || $isLinkNode(node)) {
        setIsLink(true);
      } else {
        setIsLink(false);
      }
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  useEffect(() => {
    return activeEditor.registerCommand(
      KEY_MODIFIER_COMMAND,
      (payload) => {
        const event: KeyboardEvent = payload;
        const { code, ctrlKey, metaKey } = event;

        if (code === "KeyK" && (ctrlKey || metaKey)) {
          event.preventDefault();
          let url: string | null;
          if (!isLink) {
            setIsLinkEditMode(true);
            url = sanitizeUrl("https://");
          } else {
            setIsLinkEditMode(false);
            url = null;
          }
          return activeEditor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
        }
        return false;
      },
      COMMAND_PRIORITY_NORMAL
    );
  }, [activeEditor, isLink, setIsLinkEditMode]);

  const insertLink = useCallback(() => {
    if (!isLink) {
      setIsLinkEditMode(true);
      activeEditor.dispatchCommand(TOGGLE_LINK_COMMAND, sanitizeUrl("https://"));
    } else {
      setIsLinkEditMode(false);
      activeEditor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
    }
  }, [activeEditor, isLink, setIsLinkEditMode]);

  return (
    <Button size="editor" type="button" variant="editor" aria-label="Link" onClick={insertLink}>
      <LinkIcon className="size-5" />
    </Button>
  );
}
