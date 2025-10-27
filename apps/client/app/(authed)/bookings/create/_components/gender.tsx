"use client";

import { NumberBox } from "@workspace/ui/components/number";
import { useCallback, useEffect, useState } from "react";

interface GenderProps {
  guestAmount: number;
  onGenderChange?: (male: number, female: number) => void;
}

export function Gender({ guestAmount, onGenderChange }: GenderProps) {
  const [maleCount, setMaleCount] = useState(guestAmount);
  const [femaleCount, setFemaleCount] = useState(0);

  // Memoize the callback to prevent unnecessary re-renders
  const handleGenderChange = useCallback(
    (male: number, female: number) => {
      onGenderChange?.(male, female);
    },
    [onGenderChange]
  );

  // Handle male count change
  const handleMaleChange = useCallback(
    (value: number) => {
      // Ensure male count doesn't exceed guestAmount
      const validMaleCount = Math.min(value, guestAmount);
      const newFemaleCount = Math.max(0, guestAmount - validMaleCount);

      setMaleCount(validMaleCount);
      setFemaleCount(newFemaleCount);
      handleGenderChange(validMaleCount, newFemaleCount);
    },
    [guestAmount, handleGenderChange]
  );

  // Handle female count change
  const handleFemaleChange = useCallback(
    (value: number) => {
      // Ensure female count doesn't exceed guestAmount
      const validFemaleCount = Math.min(value, guestAmount);
      const newMaleCount = Math.max(0, guestAmount - validFemaleCount);

      setFemaleCount(validFemaleCount);
      setMaleCount(newMaleCount);
      handleGenderChange(newMaleCount, validFemaleCount);
    },
    [guestAmount, handleGenderChange]
  );

  // Reset counts when guestAmount changes
  useEffect(() => {
    setMaleCount(guestAmount);
    setFemaleCount(0);
  }, [guestAmount]);

  return (
    <div className="space-y-4">
      <div className="flex gap-12">
        {/* Male Count */}
        <div className="flex flex-col gap-1">
          <NumberBox
            value={maleCount}
            onChange={handleMaleChange as any}
            min={0}
            max={guestAmount}
            className="w-full"
          />
          <label className="text-sm text-gray-500">Male number</label>
        </div>

        {/* Female Count */}
        <div className="flex flex-col gap-1">
          <NumberBox
            value={femaleCount}
            onChange={handleFemaleChange as any}
            min={0}
            max={guestAmount}
            className="w-full"
          />
          <label className="text-sm text-gray-500">Female number</label>
        </div>
      </div>
    </div>
  );
}
