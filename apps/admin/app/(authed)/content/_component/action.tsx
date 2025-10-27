import { withActivated } from "@admin/app/_hoc/withActivated";
import { getEventName } from "@admin/app/utils/event";
import { Content, ContentState, ContentType } from "@workspace/schemas/content";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import {
  EllipsisVerticalIcon,
  Eye,
  EyeOff,
  FileX,
  SendHorizonal,
  SquarePenIcon,
} from "lucide-react";
import Link from "next/link";
import { ReactNode, useMemo, useState } from "react";

import { useContentType } from "../_hooks/content-type";
import {
  DiscardContentDialog,
  HideContentDialog,
  PublishContentDialog,
  ShowContentDialog,
} from "./dialog";

type DropdownItemType = "hide" | "edit" | "publish" | "discard";

type Props = {
  content: Content;
  type: ContentType;
};

const AllowedActions: Record<ContentState, DropdownItemType[]> = {
  draft: ["edit", "discard", "publish"],
  pending: ["edit", "hide", "publish"],
  published: ["edit", "hide"],
  modified: ["edit", "hide", "publish"],
};

function ContentAction({ content }: Props) {
  const [publish, setPublish] = useState(false);
  const [hide, setHide] = useState(false);
  const [show, setShow] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [type] = useContentType();

  const documentId = useMemo(() => {
    if (type === "blog") {
      return content.blogPost?.documentId;
    }
    if (type === "service") {
      return content.servicePost?.documentId;
    }
    if (type === "event") {
      return content.eventPost?.documentId;
    }
    if (type === "other") {
      return content.otherPost?.documentId;
    }
    if (type === "vessel") {
      return content.vesselPost?.documentId;
    }
    return content.documentId;
  }, [content, type]);

  const name = useMemo(() => {
    if (type === "blog") {
      return content.blogPost?.title ?? "";
    }
    if (type === "service") {
      return content.servicePost?.extra?.extra_name ?? "";
    }
    if (type === "event") {
      const event = content.eventPost?.event;
      if (event?.type === "other" && event.name) {
        return `Other - ${event.name}`;
      }
      return getEventName(event?.type ?? "");
    }
    if (type === "vessel") {
      return content.vesselPost?.vessel?.vesselName ?? "";
    }
    return "";
  }, [content, type]);

  const isPublishDisabled = useMemo(() => {
    if (type === "service") {
      return content.servicePost?.extra?.extra_status === "deactivated";
    }
    return false;
  }, [content, type]);

  const isPublishDisabledReason = useMemo(() => {
    if (type === "service") {
      return "Current service is deactivated";
    }
    return "";
  }, [type]);

  const actionItems = useMemo(() => {
    const items: ReactNode[] = [];

    if (content.isHidden) {
      return [
        <DropdownMenuItem onSelect={() => setShow(true)} key="show">
          <Eye className="size-4" />
          Show
        </DropdownMenuItem>,
      ];
    }
    AllowedActions[content.state]?.forEach((action, index) => {
      let dropdownItem;
      switch (action) {
        case "hide":
          dropdownItem = (
            <DropdownMenuItem onSelect={() => setHide(true)} key="hide">
              <EyeOff className="size-4" />
              Hide
            </DropdownMenuItem>
          );
          break;
        case "edit":
          dropdownItem = (
            <Link href={`/content/${documentId}/edit?type=${type}`} key="edit">
              <DropdownMenuItem>
                <SquarePenIcon className="size-4" />
                Edit
              </DropdownMenuItem>
            </Link>
          );
          break;
        case "publish":
          dropdownItem = (
            <DropdownMenuItem onSelect={() => setPublish(true)} key="publish">
              <SendHorizonal className="size-4" />
              Publish
            </DropdownMenuItem>
          );
          break;
        case "discard":
          dropdownItem = (
            <DropdownMenuItem onSelect={() => setDiscard(true)} key="discard">
              <FileX className="size-4" />
              Discard
            </DropdownMenuItem>
          );
          break;
      }
      items.push(dropdownItem);
      if (index < AllowedActions[content.state].length - 1) {
        items.push(<DropdownMenuSeparator key={`separator-${index}`} />);
      }
    });

    return items;
  }, [content, documentId, type]);

  return (
    <>
      <PublishContentDialog
        mode="api"
        content={content}
        open={publish}
        onOpenChange={setPublish}
        disabled={isPublishDisabled}
        disabledReason={isPublishDisabledReason}
      />
      <HideContentDialog
        name={name}
        content={content}
        open={hide}
        onOpenChange={(value) => {
          setHide(value);
        }}
      />
      <ShowContentDialog name={name} content={content} open={show} onOpenChange={setShow} />
      <DiscardContentDialog
        name={name}
        content={content}
        open={discard}
        onOpenChange={setDiscard}
      />

      <DropdownMenu>
        <DropdownMenuTrigger>
          <EllipsisVerticalIcon className="h-4 w-4 cursor-pointer" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end">
          {actionItems}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

const WithActivatedContentAction = withActivated(ContentAction);

export default WithActivatedContentAction;
