import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { useDebounce } from "@workspace/ui/hooks/use-debounce";
import { cn } from "@workspace/ui/lib/utils";
import { Search, XIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type InputProps = React.ComponentProps<"input"> & {
  debounceTime?: number;
};

function SearchInput({
  className,
  type,
  onChange,
  defaultValue,
  debounceTime = 300,
  ...props
}: InputProps) {
  const [value, setValue] = useState<string>(defaultValue?.toString() ?? "");
  const debouncedValue = useDebounce(value, debounceTime);
  const previousDebouncedValue = useRef<string>(debouncedValue);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  }, []);

  const handleClear = useCallback(() => {
    setValue("");
    onChange?.({ target: { value: "" } } as React.ChangeEvent<HTMLInputElement>);
  }, [onChange]);

  useEffect(() => {
    if (debouncedValue !== previousDebouncedValue.current) {
      previousDebouncedValue.current = debouncedValue;
      onChange?.({ target: { value: debouncedValue } } as React.ChangeEvent<HTMLInputElement>);
    }
  }, [debouncedValue, onChange]);

  return (
    <div className={cn("relative", className)}>
      <Input
        type={type}
        value={value ?? ""}
        onChange={handleChange}
        start={<Search className="size-4" />}
        end={
          value && (
            <Button
              variant="icon"
              size="icon"
              onClick={handleClear}
              className="flex items-center justify-center"
            >
              <XIcon height={16} width={16} />
            </Button>
          )
        }
        {...props}
      />
    </div>
  );
}

export { SearchInput };
