"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@admin/app/_components/lexical/editor/editor-hooks/use-update-toolbar";
import ColorPicker from "@admin/app/_components/lexical/editor/editor-ui/colorpicker";
import { $getSelectionStyleValueForProperty, $patchStyleText } from "@lexical/selection";
import { Button } from "@workspace/ui/components/button";
import { $getSelection, $isRangeSelection, BaseSelection } from "lexical";
import { PaintBucketIcon } from "lucide-react";
import { useCallback, useState } from "react";

export function FontBackgroundToolbarPlugin() {
  const { activeEditor } = useToolbarContext();

  const [bgColor, setBgColor] = useState("#fff");

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      setBgColor($getSelectionStyleValueForProperty(selection, "background-color", "#fff"));
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  const applyStyleText = useCallback(
    (styles: Record<string, string>, skipHistoryStack?: boolean) => {
      activeEditor.update(
        () => {
          const selection = $getSelection();
          if (selection !== null) {
            $patchStyleText(selection, styles);
          }
        },
        skipHistoryStack ? { tag: "historic" } : {}
      );
    },
    [activeEditor]
  );

  const onBgColorSelect = useCallback(
    (value: string, skipHistoryStack: boolean) => {
      applyStyleText({ "background-color": value }, skipHistoryStack);
    },
    [applyStyleText]
  );

  return (
    <ColorPicker
      trigger={
        bgColor !== "#fff" ? (
          <div className="size-7 rounded-sm" style={{ backgroundColor: bgColor }} />
        ) : (
          <Button size="editor" variant="editor" type="button">
            <PaintBucketIcon className="size-5" />
          </Button>
        )
      }
      color={bgColor}
      onChange={onBgColorSelect}
    />
  );
}
