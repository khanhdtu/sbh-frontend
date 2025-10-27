"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@admin/app/_components/lexical/editor/editor-hooks/use-update-toolbar";
import { $getSelectionStyleValueForProperty, $patchStyleText } from "@lexical/selection";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { $getSelection, $isRangeSelection, BaseSelection } from "lexical";
import { Minus, Plus } from "lucide-react";
import { useCallback, useState } from "react";

const DEFAULT_FONT_SIZE = 16;
const MIN_FONT_SIZE = 1;
const MAX_FONT_SIZE = 72;

export function FontSizeToolbarPlugin() {
  const style = "font-size";
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);

  const { activeEditor } = useToolbarContext();

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      const value = $getSelectionStyleValueForProperty(
        selection,
        "font-size",
        `${DEFAULT_FONT_SIZE}px`
      );
      setFontSize(parseInt(value) || DEFAULT_FONT_SIZE);
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  const updateFontSize = useCallback(
    (newSize: number) => {
      const size = Math.min(Math.max(newSize, MIN_FONT_SIZE), MAX_FONT_SIZE);
      activeEditor.update(() => {
        const selection = $getSelection();
        if (selection !== null) {
          $patchStyleText(selection, {
            [style]: `${size}px`,
          });
        }
      });
      setFontSize(size);
    },
    [activeEditor, style]
  );

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-1">
        <Button
          variant="editor"
          size="editor"
          type="button"
          onClick={() => updateFontSize(fontSize - 1)}
          disabled={fontSize <= MIN_FONT_SIZE}
        >
          <Minus className="size-4" />
        </Button>
        <Input
          value={fontSize}
          onChange={(e) => updateFontSize(parseInt(e.target.value) || DEFAULT_FONT_SIZE)}
          className="!h-7 w-10 p-1 text-center"
          min={MIN_FONT_SIZE}
          max={MAX_FONT_SIZE}
        />
        <Button
          variant="editor"
          size="editor"
          type="button"
          onClick={() => updateFontSize(fontSize + 1)}
          disabled={fontSize >= MAX_FONT_SIZE}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}
