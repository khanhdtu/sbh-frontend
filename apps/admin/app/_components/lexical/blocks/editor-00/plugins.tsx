import { ContentEditable } from "@admin/app/_components/lexical/editor/editor-ui/content-editable";
import { AutoLinkPlugin } from "@admin/app/_components/lexical/editor/plugins/auto-link-plugin";
import { FloatingLinkEditorPlugin } from "@admin/app/_components/lexical/editor/plugins/floating-link-editor-plugin";
import { BlockFormatDropDown } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-format-toolbar-plugin";
import { FormatBulletedList } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-format/format-bulleted-list";
import { FormatHeading } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-format/format-heading";
import { FormatNumberedList } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-format/format-numbered-list";
import { FormatParagraph } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-format/format-paragraph";
import { FormatQuote } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-format/format-quote";
import { InsertHorizontalRule } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-insert/insert-horizontal-rule";
import { InsertImage } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-insert/insert-image";
import { InsertTable } from "@admin/app/_components/lexical/editor/plugins/toolbar/block-insert/insert-table";
import { ClearFormattingToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/clear-formatting-toolbar-plugin";
import { ElementFormatToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/element-format-toolbar-plugin";
import { FontBackgroundToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/font-background-toolbar-plugin";
import { FontColorToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/font-color-toolbar-plugin";
import { FontFamilyToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/font-family-toolbar-plugin";
import { FontFormatToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/font-format-toolbar-plugin";
import { FontSizeToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/font-size-toolbar-plugin";
import { HistoryToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/history-toolbar-plugin";
import { LinkToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/link-toolbar-plugin";
import { ToolbarPlugin } from "@admin/app/_components/lexical/editor/plugins/toolbar/toolbar-plugin";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { ClickableLinkPlugin } from "@lexical/react/LexicalClickableLinkPlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import { useState } from "react";

import { ImagesPlugin } from "../../editor/plugins/images-plugin";
import { TableActionMenuPlugin } from "../../editor/plugins/table-action-menu-plugin";
import { TableCellResizerPlugin } from "../../editor/plugins/table-cell-resizer-plugin";
import { TableHoverActionsPlugin } from "../../editor/plugins/table-hover-actions-plugin";

export function Plugins() {
  const [floatingAnchorElem, setFloatingAnchorElem] = useState<HTMLDivElement | null>(null);

  const onRef = (_floatingAnchorElem: HTMLDivElement) => {
    if (_floatingAnchorElem !== null) {
      setFloatingAnchorElem(_floatingAnchorElem);
    }
  };

  return (
    <div className="relative">
      <ToolbarPlugin>
        {() => (
          <div className="vertical-align-middle border-white-stroke sticky top-0 z-10 flex flex-wrap items-center gap-2.5 border-b px-2.5 py-2">
            <HistoryToolbarPlugin />

            <BlockFormatDropDown>
              <FormatParagraph />
              <FormatHeading levels={["h1", "h2", "h3"]} />
              <FormatNumberedList />
              <FormatBulletedList />
              <FormatQuote />
            </BlockFormatDropDown>

            <ElementFormatToolbarPlugin />

            <FontFamilyToolbarPlugin />
            <FontSizeToolbarPlugin />

            <div className="flex items-center gap-0.5">
              <FontFormatToolbarPlugin format="bold" />
              <FontFormatToolbarPlugin format="italic" />
              <FontFormatToolbarPlugin format="underline" />
              <FontFormatToolbarPlugin format="strikethrough" />
            </div>

            <FontColorToolbarPlugin />
            <FontBackgroundToolbarPlugin />

            <LinkToolbarPlugin />
            <InsertImage />
            <ClearFormattingToolbarPlugin />

            <InsertHorizontalRule />
            <InsertTable />
          </div>
        )}
      </ToolbarPlugin>

      <div className="relative">
        <RichTextPlugin
          contentEditable={
            <div className="h-full">
              <div ref={onRef}>
                <ContentEditable
                  placeholder=""
                  className="ContentEditable__root min-h-100 relative block overflow-auto px-6 py-3 focus:outline-none"
                />
              </div>
            </div>
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <ListPlugin />
        <CheckListPlugin />
        <TabIndentationPlugin />

        <ImagesPlugin captionsEnabled={false} />

        <ClickableLinkPlugin />
        <AutoLinkPlugin />
        <LinkPlugin />
        <FloatingLinkEditorPlugin anchorElem={floatingAnchorElem} />

        {/* table plugins */}
        <TablePlugin />
        <TableCellResizerPlugin />
        <TableHoverActionsPlugin anchorElem={floatingAnchorElem} />
        <TableActionMenuPlugin anchorElem={floatingAnchorElem} cellMerge={true} />

        <HorizontalRulePlugin />
      </div>
      {/* actions plugins */}
    </div>
  );
}
