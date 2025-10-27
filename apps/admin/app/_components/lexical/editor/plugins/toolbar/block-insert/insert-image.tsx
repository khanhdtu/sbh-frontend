"use client";

import { useToolbarContext } from "@admin/app/_components/lexical/editor/context/toolbar-context";
import { InsertImageDialog } from "@admin/app/_components/lexical/editor/plugins/images-plugin";
import { Button } from "@workspace/ui/components/button";
import { ImageIcon } from "lucide-react";

export function InsertImage({ onUpload }: { onUpload?: (file: File) => Promise<string> }) {
  const { activeEditor, showModal } = useToolbarContext();

  return (
    <Button
      variant="editor"
      size="editor"
      type="button"
      onClick={() => {
        showModal("Insert Image", (onClose) => (
          <InsertImageDialog activeEditor={activeEditor} onClose={onClose} onUpload={onUpload} />
        ));
      }}
    >
      <ImageIcon className="size-5" />
    </Button>
  );
}
