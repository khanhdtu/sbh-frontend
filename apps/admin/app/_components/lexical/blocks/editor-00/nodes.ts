import { ImageNode } from "@admin/app/_components/lexical/editor/nodes/image-node";
import { AutoLinkNode, LinkNode } from "@lexical/link";
import { ListNode } from "@lexical/list";
import { ListItemNode } from "@lexical/list";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { TableCellNode, TableNode, TableRowNode } from "@lexical/table";
import { Klass, LexicalNode, LexicalNodeReplacement, ParagraphNode, TextNode } from "lexical";

export const nodes: ReadonlyArray<Klass<LexicalNode> | LexicalNodeReplacement> = [
  HeadingNode,
  ParagraphNode,
  TextNode,
  QuoteNode,
  ListNode,
  ListItemNode,

  ImageNode,

  TableNode,
  TableCellNode,
  TableRowNode,

  //link
  LinkNode,
  AutoLinkNode,

  HorizontalRuleNode,
];
