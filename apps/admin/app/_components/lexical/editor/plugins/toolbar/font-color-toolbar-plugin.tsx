"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@admin/app/_components/lexical/editor/editor-hooks/use-update-toolbar";
import ColorPicker from "@admin/app/_components/lexical/editor/editor-ui/colorpicker";
import { $getSelectionStyleValueForProperty, $patchStyleText } from "@lexical/selection";
import { Button } from "@workspace/ui/components/button";
import { $getSelection, $isRangeSelection, BaseSelection } from "lexical";
import { BaselineIcon } from "lucide-react";
import { useCallback, useState } from "react";

export function FontColorToolbarPlugin() {
  const { activeEditor } = useToolbarContext();

  const [fontColor, setFontColor] = useState("#000");

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      setFontColor($getSelectionStyleValueForProperty(selection, "color", "#000"));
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

  const onFontColorSelect = useCallback(
    (value: string, skipHistoryStack: boolean) => {
      applyStyleText({ color: value }, skipHistoryStack);
    },
    [applyStyleText]
  );

  return (
    <ColorPicker
      trigger={
        fontColor !== "#000" ? (
          <div className="size-7 rounded-sm" style={{ backgroundColor: fontColor }} />
        ) : (
          <Button size="editor" variant="editor" type="button">
            <BaselineIcon className="size-5" />
          </Button>
        )
      }
      color={fontColor}
      onChange={onFontColorSelect}
      title="text color"
    />
  );
}
