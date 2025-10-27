import {
  PublishContentForm,
  publishContentFormSchema,
} from "@admin/server/api/schemas/content/content";
import { CONTENT_ERROR_MESSAGE } from "@admin/server/message/error/content";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Content } from "@workspace/schemas/content";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Label } from "@workspace/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import { Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useContentType } from "../_hooks/content-type";
import { useInvalidateContent } from "../_hooks/invalidate-content";

type Props = {
  name: string;
  content: Content;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};

export function HideContentDialog({ name, content, open, onOpenChange }: Props) {
  const [type] = useContentType();
  const invalidateContent = useInvalidateContent();

  const { mutate: hideContentMutation, isPending } = api.content.updateVisible.useMutation({
    onSuccess: () => {
      toast.success("Content hidden successfully");
      invalidateContent(type, content);
    },
    onError: (error) => {
      if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
        toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to hide content");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleHide = () => {
    hideContentMutation({
      documentId: content.documentId,
      isHidden: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hide Content</DialogTitle>
          <DialogDescription>
            You are about to hide Content <span className="font-medium">{name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>
        <div className="bg-off-white text-neutral-gray flex gap-2 rounded-lg px-4 py-3">
          <div className="shrink-0">
            <Info className="size-5" />
          </div>
          You will be able to perform the actions associated with that Content (Publish, View
          Details, Edit, Hide)
        </div>
        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleHide}>
            Hide
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ShowContentDialog({ name, content, open, onOpenChange }: Props) {
  const utils = api.useUtils();
  const [type] = useContentType();
  const invalidateContent = useInvalidateContent();

  const { mutate: showContentMutation, isPending } = api.content.updateVisible.useMutation({
    onSuccess: () => {
      toast.success("Content shown successfully");
      utils.content.list.invalidate(
        {
          filters: {
            type: content.type,
          },
        },
        { refetchType: "all" }
      );
      invalidateContent(type, content);
    },
    onError: (error) => {
      if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
        toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to show content");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleShow = () => {
    showContentMutation({
      documentId: content.documentId,
      isHidden: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Show Content</DialogTitle>
          <DialogDescription>
            You are about to show Content <span className="font-medium">{name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
          <div className="bg-off-white text-neutral-gray flex gap-2 rounded-lg px-4 py-3">
            <div className="shrink-0">
              <Info className="size-5" />
            </div>
            You will be able to perform the actions associated with that Content (Publish, View
            Details, Edit, Hide)
          </div>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleShow}>
            Show
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type PublishContentDialogProps = {
  mode: "callback" | "api";
  content?: Content;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (value: PublishContentForm) => void;
  disabled?: boolean;
  disabledReason?: string;
};

export function PublishContentDialog({
  content,
  open,
  onOpenChange,
  mode = "api",
  onSuccess,
  disabled,
  disabledReason,
}: PublishContentDialogProps) {
  const utils = api.useUtils();
  const [type] = useContentType();
  const invalidateContent = useInvalidateContent();

  const form = useForm<PublishContentForm>({
    resolver: zodResolver(publishContentFormSchema),
    defaultValues: {
      type: "now",
    },
  });

  const watchPublishType = form.watch("type");

  const { mutate: publishMutation, isPending } = api.content.publish.useMutation({
    onSuccess: () => {
      toast.success("Content published successfully");
      utils.content.list.invalidate(
        {
          filters: {
            type: content?.type,
          },
        },
        { refetchType: "all" }
      );
      invalidateContent(type, content);
    },
    onError: (error) => {
      if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
        toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to publish content");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const onSubmit = (value: PublishContentForm) => {
    if (mode === "api" && content) {
      publishMutation({
        documentId: content.documentId,
        type: value.type,
        date: value.date,
      });
    } else {
      onSuccess?.(value);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Publish Content</DialogTitle>
        </DialogHeader>
        {disabled ? (
          <div className="bg-off-white text-neutral-gray flex gap-2 rounded-lg px-4 py-3">
            <div className="shrink-0">
              <Info className="size-5" />
            </div>
            Can&apos;t publish content because {disabledReason}
          </div>
        ) : (
          <Form {...form}>
            <div className="grid-form">
              <HorizontalFormField
                label="Publish Schedule"
                control={form.control}
                className="md:col-span-2"
                name="type"
                render={({ field }) => (
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="now" id="r1" />
                      <Label htmlFor="r1" className="cursor-pointer text-base font-normal">
                        Publish Now
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="schedule" id="r2" />
                      <Label htmlFor="r2" className="cursor-pointer text-base font-normal">
                        Schedule Publishment
                      </Label>
                    </div>
                  </RadioGroup>
                )}
              />

              {watchPublishType === "schedule" && (
                <HorizontalFormField
                  control={form.control}
                  name="date"
                  className="md:col-span-2"
                  label="Schedule"
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onSelect={field.onChange}
                      includeTime
                      dateFormat="MMM d yyyy - h:mm a"
                    />
                  )}
                />
              )}
            </div>
          </Form>
        )}

        {!disabled && (
          <DialogFooter>
            <LoadingButton
              type="button"
              isLoading={isPending}
              onClick={form.handleSubmit(onSubmit)}
            >
              {watchPublishType === "now" ? "Publish Now" : "Schedule"}
            </LoadingButton>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function DiscardContentDialog({ name, content, open, onOpenChange, onSuccess }: Props) {
  const utils = api.useUtils();
  const [type] = useContentType();
  const invalidateContent = useInvalidateContent();

  const { mutate: deleteContent, isPending } = api.content.delete.useMutation({
    onSuccess: () => {
      toast.success("Content discarded successfully");
      utils.content.list.invalidate(
        {
          filters: {
            type: content.type,
          },
        },
        { refetchType: "all" }
      );
      invalidateContent(type, content);
      onSuccess?.();
    },
    onError: (error) => {
      if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
        toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to discard content");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDiscard = () => {
    deleteContent({
      documentId: content.documentId,
      type: content.type,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Discard Content</DialogTitle>
          <DialogDescription>
            You are about to discard Content <span className="font-medium">{name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleDiscard}>
            Discard
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
