"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { INSERT_HORIZONTAL_RULE_COMMAND } from "@lexical/react/LexicalHorizontalRuleNode";
import { Button } from "@workspace/ui/components/button";
import { Minus } from "lucide-react";

export function InsertHorizontalRule() {
  const { activeEditor } = useToolbarContext();

  return (
    <Button
      variant="editor"
      size="editor"
      type="button"
      onClick={() => activeEditor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined)}
    >
      <Minus className="size-5" />
    </Button>
  );
}
