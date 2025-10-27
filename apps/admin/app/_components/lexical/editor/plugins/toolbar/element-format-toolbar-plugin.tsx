"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@admin/app/_components/lexical/editor/editor-hooks/use-update-toolbar";
import { getSelectedNode } from "@admin/app/_components/lexical/editor/utils/get-selected-node";
import { $isLinkNode } from "@lexical/link";
import { $findMatchingParent } from "@lexical/utils";
import { Button } from "@workspace/ui/components/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@workspace/ui/components/select";
import {
  $isElementNode,
  $isRangeSelection,
  BaseSelection,
  ElementFormatType,
  FORMAT_ELEMENT_COMMAND,
  INDENT_CONTENT_COMMAND,
  OUTDENT_CONTENT_COMMAND,
} from "lexical";
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  IndentDecreaseIcon,
  IndentIncreaseIcon,
} from "lucide-react";
import { useState } from "react";

const ELEMENT_FORMAT_OPTIONS: {
  [key in Exclude<ElementFormatType, "start" | "end" | "">]: {
    icon: React.ReactNode;
    iconRTL: string;
    name: string;
  };
} = {
  left: {
    icon: <AlignLeftIcon className="size-4" />,
    iconRTL: "left-align",
    name: "Left",
  },
  center: {
    icon: <AlignCenterIcon className="size-5" />,
    iconRTL: "center-align",
    name: "Center",
  },
  right: {
    icon: <AlignRightIcon className="size-5" />,
    iconRTL: "right-align",
    name: "Right",
  },
  justify: {
    icon: <AlignJustifyIcon className="size-5" />,
    iconRTL: "justify-align",
    name: "Justify",
  },
} as const;

const INDENT_OPTIONS = {
  outdent: {
    icon: <IndentDecreaseIcon className="size-5" />,
    name: "Outdent",
  },
  indent: {
    icon: <IndentIncreaseIcon className="size-5" />,
    name: "Indent",
  },
} as const;

export function ElementFormatToolbarPlugin() {
  const { activeEditor } = useToolbarContext();
  const [elementFormat, setElementFormat] = useState<ElementFormatType>("left");

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      const node = getSelectedNode(selection);
      const parent = node.getParent();

      let matchingParent;
      if ($isLinkNode(parent)) {
        // If node is a link, we need to fetch the parent paragraph node to set format
        matchingParent = $findMatchingParent(
          node,
          (parentNode) => $isElementNode(parentNode) && !parentNode.isInline()
        );
      }
      setElementFormat(
        $isElementNode(matchingParent)
          ? matchingParent.getFormatType()
          : $isElementNode(node)
            ? node.getFormatType()
            : parent?.getFormatType() || "left"
      );
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  const handleValueChange = (value: string) => {
    if (!value) return; // Prevent unselecting current value

    setElementFormat(value as ElementFormatType);
    activeEditor.dispatchCommand(FORMAT_ELEMENT_COMMAND, value as ElementFormatType);
  };

  return (
    <div className="flex items-center gap-1">
      <Select value={elementFormat} onValueChange={handleValueChange}>
        <SelectTrigger className="!h-7 w-min gap-1 rounded-sm border-none py-0 pl-2 pr-1 !text-sm text-[rgba(33,37,41,1)] hover:bg-[rgba(222,226,230,1)]">
          {elementFormat &&
            ELEMENT_FORMAT_OPTIONS[elementFormat as keyof typeof ELEMENT_FORMAT_OPTIONS]?.icon}
          <span>
            {elementFormat &&
              ELEMENT_FORMAT_OPTIONS[elementFormat as keyof typeof ELEMENT_FORMAT_OPTIONS]?.name}
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {Object.entries(ELEMENT_FORMAT_OPTIONS).map(([value, option]) => (
              <SelectItem key={value} value={value}>
                <div className="flex items-center gap-1 font-normal">
                  {option.icon}
                  {option.name}
                </div>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button
        variant="editor"
        size="editor"
        onClick={() => activeEditor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined)}
        type="button"
      >
        <div className="flex items-center gap-1 font-normal">{INDENT_OPTIONS.outdent.icon}</div>
      </Button>
      <Button
        variant="editor"
        size="editor"
        onClick={() => activeEditor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined)}
        type="button"
      >
        <div className="flex items-center gap-1 font-normal">{INDENT_OPTIONS.indent.icon}</div>
      </Button>
    </div>
  );
}
