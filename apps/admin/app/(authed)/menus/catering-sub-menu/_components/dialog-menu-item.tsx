import { zodResolver } from "@hookform/resolvers/zod";
import { LoadingButton } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const menuItemSchema = z.object({
  name: z
    .string({
      message: "Item Name is required",
    })
    .nonempty({
      message: "Item Name cannot be empty",
    })
    .max(100, { message: "Item name must be less than 100 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Item name cannot be empty or only spaces",
    }),
  description: z
    .string({
      message: "Description is required",
    })
    .nonempty({
      message: "Description cannot be empty",
    })
    .max(9999, { message: "Description must be less than 9999 characters" })
    .refine((val) => val.trim().length > 0, {
      message: "Description cannot be empty or only spaces",
    }),
  uuid: z.string().optional(),
});
type MenuItem = z.infer<typeof menuItemSchema>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MenuItem) => void;
  defaultValues?: MenuItem | null;
};

export function CreateMenuItemDialog({ open, onOpenChange, onSubmit, defaultValues }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<MenuItem>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: defaultValues || {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    form.reset(defaultValues || { name: "", description: "" });
  }, [defaultValues, form]);

  const handleSubmit = async (data: MenuItem) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onOpenChange(false);
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[800px] !max-w-none">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>{defaultValues ? "Edit Menu Item" : "New Menu Item"}</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <HorizontalFormField
              label="Name"
              required={true}
              className="mb-[26px]"
              control={form.control}
              name="name"
              render={({ field }) => (
                <Input type="text" placeholder="Item name" {...field} value={field.value} />
              )}
            />
            <HorizontalFormField
              label="Description"
              required={true}
              className="mb-[26px]"
              control={form.control}
              name="description"
              render={({ field }) => (
                <Textarea
                  maxLength={9999}
                  rows={5}
                  minLength={10}
                  style={{ overflowWrap: "anywhere" }}
                  className="min-h-40 break-words whitespace-pre-line"
                  placeholder="Description"
                  {...field}
                  value={field.value}
                />
              )}
            />
            <DialogFooter className="flex justify-end">
              <LoadingButton isLoading={isSubmitting} type="submit">
                {defaultValues ? "Update" : "Add Menu Item"}{" "}
                {/* Change button text based on mode */}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
