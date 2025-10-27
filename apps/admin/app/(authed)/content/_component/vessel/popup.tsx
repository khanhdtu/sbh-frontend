import {
  FaqItemForm,
  FaqNameForm,
  faqItemFormSchema,
  faqNameFormSchema,
} from "@admin/server/api/schemas/content/vessel-post";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@workspace/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover";
import { Textarea } from "@workspace/ui/components/textarea";
import { CheckIcon } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

type FaqItemFormPopoverProps = {
  onValueChange: (value: FaqItemForm) => void;
  defaultValue?: FaqItemForm;
  trigger: ReactNode;
};

export const FaqItemFormPopover = ({
  onValueChange,
  defaultValue,
  trigger,
}: FaqItemFormPopoverProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<FaqItemForm>({
    resolver: zodResolver(faqItemFormSchema),
    defaultValues: defaultValue,
  });

  const onSubmit = (data: FaqItemForm) => {
    onValueChange(data);
    setOpen(false);
  };

  useEffect(() => {
    form.reset();
  }, [open, form]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-[400px]">
        <Form {...form}>
          <form>
            <FormField
              control={form.control}
              name="question"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Question</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter Question"
                      {...field}
                      value={field.value ?? ""}
                      style={{ overflowWrap: "anywhere" }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="answer"
              render={({ field }) => (
                <FormItem className="mt-4">
                  <FormLabel>Answer</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter Answer"
                      {...field}
                      value={field.value ?? ""}
                      style={{ overflowWrap: "anywhere" }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="mt-8 flex justify-between">
              <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={() => form.handleSubmit(onSubmit)()}>
                Save
              </Button>
            </div>
          </form>
        </Form>
      </PopoverContent>
    </Popover>
  );
};

type FaqNameFormPopoverProps = {
  onValueChange: (value: string) => void;
  value?: string;
  trigger: ReactNode;
};

export const FaqFormPopover = ({ value, onValueChange, trigger }: FaqNameFormPopoverProps) => {
  const [open, setOpen] = useState(false);
  const form = useForm<FaqNameForm>({
    resolver: zodResolver(faqNameFormSchema),
    defaultValues: { name: value },
  });

  const onSubmit = (data: FaqNameForm) => {
    onValueChange(data.name);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent>
        <Form {...form}>
          <form>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>FAQ Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="FAQ"
                      {...field}
                      value={field.value ?? ""}
                      end={
                        <Button
                          variant="secondary"
                          size="xs"
                          type="button"
                          onClick={() => {
                            form.handleSubmit(onSubmit)();
                          }}
                        >
                          <CheckIcon />
                        </Button>
                      }
                    />
                  </FormControl>
                  <FormMessage className="mt-4" />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </PopoverContent>
    </Popover>
  );
};
