"use client";

import { Column } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { Star } from "lucide-react";

interface RatingTableProps {
  rating?: number;
  feedback?: string;
  bookingId: string;
}

export function RatingTable({ rating, feedback }: RatingTableProps) {
  const renderStars = (ratingValue: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`size-4 ${
            i <= ratingValue ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <Column className="gap-4 rounded-xl border-table-divider">
      <IconHeading icon={<Star className="size-5 text-neutral-gray" />} text="Rating & Feedback" />
      <Table>
        <TableHeader className="bg-off-white uppercase">
          <TableRow>
            <TableHead className="w-[200px]">Overall</TableHead>
            <TableHead className="w-[400px]">Feedback</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {rating ? renderStars(rating) : renderStars(0)}
                </div>
                <Text
                  value={rating ? `${rating} / 5` : "No rating"}
                  className="text-sm text-gray-600"
                />
              </div>
            </TableCell>
            <TableCell>
              <Text value={feedback || "No feedback provided"} className="text-sm text-gray-600" />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Column>
  );
}
