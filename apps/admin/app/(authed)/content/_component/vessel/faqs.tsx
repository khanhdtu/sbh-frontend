import { FaqForm, FaqItemForm } from "@admin/server/api/schemas/content/vessel-post";
import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Pencil, PlusIcon, Trash2Icon } from "lucide-react";

import { FaqFormPopover, FaqItemFormPopover } from "./popup";

type TableProps = {
  items: FaqItemForm[];
  onValueChange: (items: FaqItemForm[]) => void;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
};

const FaqItemTable = ({ items, onValueChange, className, disabled, readOnly }: TableProps) => {
  const addItem = (item: FaqItemForm) => {
    onValueChange([...items, item]);
  };

  const removeItem = (index: number) => {
    onValueChange(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, item: FaqItemForm) => {
    const updatedItems = [...items];
    updatedItems[index] = item;
    onValueChange(updatedItems);
  };

  return (
    <Table className={cn("w-full", className)}>
      <TableHeader>
        <TableRow>
          <TableHead>Question</TableHead>
          <TableHead>Answer</TableHead>
          <TableHead className="w-25">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items?.map((item, index) => (
          <TableRow key={`${item.question}-${index}`}>
            <TableCell>{item.question}</TableCell>
            <TableCell>{item.answer}</TableCell>
            <TableCell>
              {!readOnly && (
                <div className="flex items-center gap-2">
                  <FaqItemFormPopover
                    onValueChange={(value) => {
                      updateItem(index, value);
                    }}
                    defaultValue={item}
                    trigger={
                      <Button variant="icon" size="icon" type="button" disabled={disabled}>
                        <Pencil className="h-6 w-6" />
                      </Button>
                    }
                  />
                  <Button
                    variant="icon"
                    size="icon"
                    onClick={() => removeItem(index)}
                    type="button"
                    disabled={disabled}
                  >
                    <Trash2Icon className="h-6 w-6" />
                  </Button>
                </div>
              )}
            </TableCell>
          </TableRow>
        ))}
        <TableRow ignoreHover>
          {!readOnly && (
            <TableCell colSpan={3}>
              <FaqItemFormPopover
                onValueChange={(value) => {
                  addItem(value);
                }}
                trigger={
                  <Button variant="icon" size="icon" type="button" className="w-full">
                    <PlusIcon className="h-6 w-6" />
                  </Button>
                }
              />
            </TableCell>
          )}
        </TableRow>
      </TableBody>
    </Table>
  );
};

export type FaqsFormProps = {
  value: FaqForm[];
  onValueChange: (faqs: FaqForm[]) => void;
  disabled?: boolean;
  readOnly?: boolean;
};

export const FaqsForm = ({ value, onValueChange, disabled, readOnly }: FaqsFormProps) => {
  const removeFaq = (index: number) => {
    onValueChange(value.filter((_, i) => i !== index));
  };

  const updateFaqName = (index: number, newName: string) => {
    const updatedFaqs = [...value];
    updatedFaqs[index] = { ...updatedFaqs[index], name: newName };
    onValueChange(updatedFaqs);
  };

  const updateFaqItems = (index: number, items: FaqItemForm[]) => {
    const updatedFaqs = [...value];
    updatedFaqs[index] = { ...updatedFaqs[index], items };
    onValueChange(updatedFaqs);
  };

  return (
    <div className="flex flex-col gap-4">
      {value?.map((faq, index) => (
        <div key={`${faq.name}-${index}`} className="flex flex-col gap-4">
          <div className="flex justify-between">
            <div className="text-base font-medium text-black">{faq.name}</div>
            {!readOnly && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="xs"
                  type="button"
                  onClick={() => removeFaq(index)}
                  disabled={disabled}
                >
                  <Trash2Icon />
                  Remove
                </Button>
                <FaqFormPopover
                  value={faq.name}
                  onValueChange={(newName: string) => {
                    updateFaqName(index, newName);
                  }}
                  trigger={
                    <Button variant="outline" size="xs" type="button" disabled={disabled}>
                      <Pencil className="h-6 w-6" />
                      Edit
                    </Button>
                  }
                />
              </div>
            )}
          </div>
          <FaqItemTable
            items={faq.items}
            onValueChange={(items) => {
              updateFaqItems(index, items);
            }}
            disabled={disabled}
            readOnly={readOnly}
          />
        </div>
      ))}
    </div>
  );
};
