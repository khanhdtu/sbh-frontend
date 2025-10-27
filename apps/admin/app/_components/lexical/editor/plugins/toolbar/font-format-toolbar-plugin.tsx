"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@admin/app/_components/lexical/editor/editor-hooks/use-update-toolbar";
import { $isTableSelection } from "@lexical/table";
import { Toggle } from "@workspace/ui/components/toggle";
import { $isRangeSelection, BaseSelection, FORMAT_TEXT_COMMAND, TextFormatType } from "lexical";
import { BoldIcon, CodeIcon, ItalicIcon, StrikethroughIcon, UnderlineIcon } from "lucide-react";
import { useState } from "react";

const Icons: Partial<Record<TextFormatType, React.ElementType>> = {
  bold: BoldIcon,
  italic: ItalicIcon,
  underline: UnderlineIcon,
  strikethrough: StrikethroughIcon,
  code: CodeIcon,
} as const;

export function FontFormatToolbarPlugin({
  format,
}: {
  format: Omit<TextFormatType, "highlight" | "subscript" | "superscript">;
}) {
  const { activeEditor } = useToolbarContext();
  const [isSelected, setIsSelected] = useState<boolean>(false);

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection) || $isTableSelection(selection)) {
      setIsSelected(selection.hasFormat(format as TextFormatType));
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  const Icon = Icons[format as TextFormatType] as React.ElementType;

  return (
    <Toggle
      aria-label="Toggle bold"
      variant="editor"
      size="sm"
      defaultPressed={isSelected}
      pressed={isSelected}
      onPressedChange={setIsSelected}
      onClick={() => {
        activeEditor.dispatchCommand(FORMAT_TEXT_COMMAND, format as TextFormatType);
      }}
    >
      <Icon className="h-4 w-4" />
    </Toggle>
  );
}
