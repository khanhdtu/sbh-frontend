"use client";

import type { VesselPostForm } from "@admin/server/api/schemas/content/vessel-post";
import { api } from "@admin/trpc/react";
import type { Amenity } from "@workspace/schemas/amenity";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover";
import { cva } from "class-variance-authority";
import {
  Anchor,
  Check,
  Clock,
  Coffee,
  Headphones,
  Heart,
  type LucideIcon,
  Mail,
  Moon,
  Pencil,
  Pin,
  Pizza,
  Plus,
  Sun,
  Trash,
  Users,
} from "lucide-react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { useCallback, useState } from "react";
import { type UseFormReturn, useFieldArray } from "react-hook-form";

type MutationSideEffectFn = (
  data:
    | {
        mode: "CREATE" | "UPDATE";
        id: number;
        documentId?: string;
        amenity_name: string;
        amenity_icon: string;
      }
    | { mode: "DELETE" }
) => void;

interface Props {
  form: UseFormReturn<VesselPostForm>;
}
export function AmenitiesSelector({ form }: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const { data, refetch } = api.amenity.list.useQuery({
    pagination: {
      pageIndex: 0,
      pageSize: 1000,
    },
    filters: {},
  });
  const { append } = useFieldArray({
    control: form.control,
    name: "amenities",
  });

  const onMutationSideEffect: MutationSideEffectFn = useCallback(
    (opts) => {
      refetch();
      setCreateOpen(false);
      // newly created amenity is automatically selected
      if (opts.mode === "CREATE") {
        append({
          ...opts,
          _meta: { selected: true },
        });
      }
    },
    [refetch, append]
  );

  return (
    <div className="mt-4 grid grid-cols-3 gap-x-6 gap-y-4">
      {data?.data.map((item) => (
        <ItemToggle
          key={item.documentId}
          data={item}
          form={form}
          onMutationSideEffect={onMutationSideEffect}
        />
      ))}

      <Popover open={createOpen} onOpenChange={setCreateOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="h-10 border-red text-red" type="button" size="sm">
            <Plus />
            Add Amenity
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <AmenityMiniForm onMutationSideEffect={onMutationSideEffect} mode="CREATE" />
        </PopoverContent>
      </Popover>
    </div>
  );
}

const ICONS = [
  { value: "Pin", icon: Pin },
  { value: "Heart", icon: Heart },
  { value: "Anchor", icon: Anchor },
  { value: "Users", icon: Users },
  { value: "Clock", icon: Clock },
  { value: "Sun", icon: Sun },
  { value: "Moon", icon: Moon },
  { value: "Coffee", icon: Coffee },
  { value: "Pizza", icon: Pizza },
  { value: "Mail", icon: Mail },
  { value: "Headphones", icon: Headphones },
];
type MiniFormItem = NonNullable<VesselPostForm["amenities"]>[number];
interface AmenityMiniFormProps {
  defaultValue?: MiniFormItem;
  onMutationSideEffect: MutationSideEffectFn;
  mode: "CREATE" | "UPDATE";
}
function AmenityMiniForm({ defaultValue, mode, onMutationSideEffect }: AmenityMiniFormProps) {
  const [name, setName] = useState(defaultValue?.amenity_name ?? "");
  const [iconValue, setIconValue] = useState(defaultValue?.amenity_icon ?? ICONS[0].value);
  const CurrentIcon = ICONS.find((e) => e.value === iconValue)?.icon;

  const createMutation = api.amenity.create.useMutation({
    onSuccess: (data) => {
      onMutationSideEffect({ ...data, mode: "CREATE" });
    },
  });
  const updateMutation = api.amenity.update.useMutation({
    onSuccess: (data) => {
      onMutationSideEffect({ ...data, mode: "UPDATE" });
    },
  });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex">
        <div className="flex aspect-square items-center justify-center rounded-l-md border border-red">
          {CurrentIcon !== undefined ? <CurrentIcon className="size-5 text-red" /> : null}
        </div>
        <Input
          className="rounded-l-none border-l-0 focus:border-red"
          defaultValue={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          end={
            <Button
              type="button"
              size="xs"
              className="px-2.5"
              onClick={() => {
                // TODO: switch case by mode
                switch (mode) {
                  case "CREATE": {
                    createMutation.mutate({
                      amenity_name: name,
                      amenity_icon: iconValue,
                    });
                    break;
                  }
                  case "UPDATE": {
                    if (defaultValue !== undefined)
                      updateMutation.mutate({
                        documentId: defaultValue.documentId,
                        amenity_name: name,
                        amenity_icon: iconValue,
                      });
                    break;
                  }
                }
              }}
            >
              <Check />
            </Button>
          }
        />
      </div>

      <div className="grid flex-2 grid-cols-6">
        {ICONS.map(({ value, icon: Icon }) => (
          <Button
            key={value}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setIconValue(value);
            }}
          >
            <Icon />
          </Button>
        ))}
      </div>
    </div>
  );
}

function ItemToggle({
  data,
  form,
  onMutationSideEffect,
}: {
  data: Amenity;
  form: UseFormReturn<VesselPostForm>;
  onMutationSideEffect: MutationSideEffectFn;
}) {
  const [updateOpen, setUpdateOpen] = useState(false);
  const variants = cva("group flex items-center gap-4 rounded-md border p-2 cursor-pointer", {
    variants: {
      checked: {
        true: "border-red text-red bg-red/10",
        false: "border-gray-300 [&_svg]:text-neutral-gray",
      },
    },
  });

  const { append, remove } = useFieldArray({
    control: form.control,
    name: "amenities",
  });
  const formValues = form.watch("amenities");
  const checked =
    formValues?.find((e) => e.documentId === data.documentId)?._meta?.selected ?? false;

  function onToggle() {
    const findInForm = formValues?.findIndex((e) => e.documentId === data.documentId);
    if (findInForm === -1) {
      append({
        ...data,
        _meta: { selected: true },
      });
    } else {
      remove(findInForm);
    }
  }

  // deletes assigned amenities in form as well
  function onDelete() {
    const findIndex = formValues?.findIndex((e) => e.documentId === data.documentId);
    if (findIndex !== -1) {
      remove(findIndex);
      onMutationSideEffect({ mode: "DELETE" });
    }
  }

  return (
    <Popover open={updateOpen} onOpenChange={setUpdateOpen}>
      <div id="anchor-container" className="flex flex-col">
        <div
          className={variants({ checked })}
          onClick={onToggle}
          onKeyUp={() => {}}
          onKeyDown={() => {}}
        >
          <IconByValue icon={data.amenity_icon} />
          {data.amenity_name}
          <div className="ml-auto hidden items-center group-hover:flex group-hover:gap-2">
            <DeleteDialog documentId={data.documentId!} onDelete={onDelete}>
              <Trash className="size-4" />
            </DeleteDialog>
            <PopoverTrigger onClick={(e) => e.stopPropagation()}>
              <Pencil className="size-4" />
            </PopoverTrigger>
          </div>
        </div>

        <PopoverAnchor />
      </div>
      <PopoverContent>
        <AmenityMiniForm
          defaultValue={data}
          onMutationSideEffect={(data) => {
            onMutationSideEffect(data);
            setUpdateOpen(false);
          }}
          mode="UPDATE"
        />
      </PopoverContent>
    </Popover>
  );
}

function DeleteDialog({
  documentId,
  children,
  asChild,
  onDelete,
}: {
  documentId: string;
  children: ReactNode;
  asChild?: boolean;
  onDelete: () => void;
}) {
  const { mutate } = api.amenity.delete.useMutation({
    onSuccess() {
      onDelete();
    },
  });

  return (
    <Dialog>
      <DialogTrigger asChild={asChild} onClick={(e) => e.stopPropagation()}>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Amenity</DialogTitle>
          <DialogDescription aria-describedby={undefined} />
        </DialogHeader>
        <p>
          You are about to remove this amenity from all Vessels amenity list. Are you sure you want
          to continue?
        </p>
        <div className="flex items-center justify-end gap-2">
          <DialogClose asChild>
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={() => mutate({ documentId })}>
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface IconByValueProps extends ComponentPropsWithRef<LucideIcon> {
  icon: string;
}
function IconByValue({ icon, ...props }: IconByValueProps) {
  const Icon = ICONS.find((e) => e.value === icon)?.icon;
  if (!Icon) return null;
  return <Icon {...props} />;
}
