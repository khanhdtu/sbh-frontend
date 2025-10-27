"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { InsertTableDialog } from "@admin/app/_components/lexical/editor/plugins/table-plugin";
import { Button } from "@workspace/ui/components/button";
import { Sheet } from "lucide-react";

export function InsertTable() {
  const { activeEditor, showModal } = useToolbarContext();

  return (
    <Button
      variant="editor"
      type="button"
      size="editor"
      onClick={() =>
        showModal("Insert Table", (onClose) => (
          <InsertTableDialog activeEditor={activeEditor} onClose={onClose} />
        ))
      }
    >
      <Sheet className="size-5" />
    </Button>
  );
}
