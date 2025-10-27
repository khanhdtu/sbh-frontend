"use client";

import { $generateHtmlFromNodes } from "@lexical/html";
import { AutoLinkNode, LinkNode } from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { TableCellNode, TableNode, TableRowNode } from "@lexical/table";
import { cn } from "@workspace/ui/lib/utils";
import { DecoratorNode, ParagraphNode, TextNode, createEditor } from "lexical";
import * as React from "react";
import { JSX } from "react";

// Simple ImageNode for viewing only
class ImageNode extends DecoratorNode<JSX.Element> {
  __src: string;
  __altText: string;
  __width: "inherit" | number;
  __height: "inherit" | number;
  __maxWidth: number;

  static getType(): string {
    return "image";
  }

  static clone(node: ImageNode): ImageNode {
    return new ImageNode(
      node.__src,
      node.__altText,
      node.__maxWidth,
      node.__width,
      node.__height,
      node.getKey()
    );
  }

  static importJSON(serializedNode: any): ImageNode {
    const { altText, height, width, maxWidth, src } = serializedNode;
    return new ImageNode(src, altText, maxWidth || 500, width, height);
  }

  exportJSON(): any {
    return {
      altText: this.__altText,
      height: this.__height === "inherit" ? 0 : this.__height,
      maxWidth: this.__maxWidth,
      src: this.__src,
      type: "image",
      version: 1,
      width: this.__width === "inherit" ? 0 : this.__width,
    };
  }

  constructor(
    src: string,
    altText: string,
    maxWidth: number,
    width?: "inherit" | number,
    height?: "inherit" | number,
    key?: string
  ) {
    super(key);
    this.__src = src;
    this.__altText = altText;
    this.__maxWidth = maxWidth;
    this.__width = width || "inherit";
    this.__height = height || "inherit";
  }

  createDOM(): HTMLElement {
    return document.createElement("span");
  }

  updateDOM(): false {
    return false;
  }

  decorate(): JSX.Element {
    return (
      <img
        src={this.__src}
        alt={this.__altText}
        width={this.__width === "inherit" ? undefined : this.__width}
        height={this.__height === "inherit" ? undefined : this.__height}
        style={{
          maxWidth: this.__maxWidth,
          width: this.__width === "inherit" ? "100%" : this.__width,
          height: this.__height === "inherit" ? "auto" : this.__height,
        }}
        className="max-w-full h-auto"
      />
    );
  }
}

interface LexicalContentViewerProps {
  content: string;
  className?: string;
}

export function LexicalContentViewer({ content, className }: LexicalContentViewerProps) {
  const [htmlContent, setHtmlContent] = React.useState<string>("");

  React.useEffect(() => {
    const generateHtml = () => {
      try {
        // Create a temporary editor instance with all required nodes
        const editor = createEditor({
          namespace: "HelpSupportContentViewer",
          nodes: [
            AutoLinkNode,
            HeadingNode,
            HorizontalRuleNode,
            ImageNode,
            LinkNode,
            ListItemNode,
            ListNode,
            ParagraphNode,
            QuoteNode,
            TableCellNode,
            TableNode,
            TableRowNode,
            TextNode,
          ],
          onError: (error: Error) => {
            console.error("Lexical error:", error);
          },
        });

        // Parse the content and set editor state
        const editorState = editor.parseEditorState(content);
        editor.setEditorState(editorState);

        // Use the official $generateHtmlFromNodes function as per Lexical documentation
        // Pass null as selection to convert the whole editor content
        const html = editor.getEditorState().read(() => {
          return $generateHtmlFromNodes(editor, null);
        });

        setHtmlContent(html);
      } catch (error) {
        console.error("Failed to generate HTML from Lexical content:", error);
        // Fallback to empty content
        setHtmlContent("");
      }
    };

    if (content) {
      generateHtml();
    }
  }, [content]);

  return (
    <div
      className={cn("lexical-content-viewer leading-relaxed", className)}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
}
