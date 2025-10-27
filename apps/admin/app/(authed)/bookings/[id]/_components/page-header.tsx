import { PostCharterCheck } from "@workspace/schemas/post-charter";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { Check, ChevronLeft, Clock, Download, SquarePen } from "lucide-react";
import Link from "next/link";

interface PageHeaderProps {
  booking?: {
    documentId: string;
    bookingStatus?: string;
    refId?: string;
    postCharterCheck?: PostCharterCheck;
  };
  title: string;
  backHref?: string;
  badge?: {
    label: string;
    variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info";
  };
  statusBadge?: {
    label: string;
    icon?: React.ReactNode;
  };
  actions?: {
    postpone?: {
      onClick?: () => void;
      disabled?: boolean;
    };
    edit?: {
      onClick?: () => void;
      disabled?: boolean;
    };
    export?: {
      onClick?: () => void;
      disabled?: boolean;
      variant?: "default" | "destructive";
    };
    postCharter?: {
      onClick?: () => void;
      disabled?: boolean;
      variant?: "default" | "destructive";
    };
  };
}

export function PageHeader({
  title,
  backHref,
  badge,
  statusBadge,
  actions,
  booking,
}: PageHeaderProps) {
  return (
    <Row className="border-gray-200 px-6 py-4">
      <Row className="items-center justify-between w-full">
        {/* Left side - Navigation and Title */}
        <Row className="items-center space-x-4 min-w-1/2">
          {backHref && (
            <Link href={backHref}>
              <ChevronLeft />
            </Link>
          )}

          <Row className="items-center space-x-3">
            <Text value={title} className="text-2xl font-semibold" />

            {badge && (
              <Badge
                variant={badge.variant || "secondary"}
                className="px-3 py-1 bg-white border border-gray-200 rounded-sm text-gray-500"
              >
                {badge.label}
              </Badge>
            )}

            {statusBadge && (
              <Badge
                variant="success"
                className={`px-3 py-1 flex items-center space-x-1 border rounded-sm ${
                  statusBadge.label.toLowerCase() === "requested"
                    ? "bg-[#24AB92] text-white border-[#24AB92]"
                    : statusBadge.label.toLowerCase() === "draft"
                      ? "bg-gray-500 text-black border-gray-500"
                      : "bg-white border-gray-200 text-gray-500"
                }`}
              >
                {statusBadge.icon && <span className="text-xs">{statusBadge.icon}</span>}
                <span>{statusBadge.label}</span>
              </Badge>
            )}
          </Row>
        </Row>

        {/* Right side - Action Buttons */}
        {actions && (
          <Row className="w-full items-center justify-end space-x-2">
            {actions.postpone &&
              booking?.bookingStatus !== "POSTPONED" &&
              booking?.bookingStatus !== "REQUESTED" &&
              booking?.bookingStatus !== "CANCELLATION_REQUESTED" &&
              booking?.bookingStatus !== "CANCELLED" &&
              booking?.bookingStatus !== "OVERDUE_CANCELLATION" &&
              booking?.bookingStatus !== "DONE" &&
              booking?.bookingStatus !== "DRAFT" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2"
                  onClick={actions.postpone.onClick}
                  disabled={actions.postpone.disabled}
                >
                  <Clock className="h-4 w-4" />
                  <Text value="Postpone" />
                </Button>
              )}

            {actions.edit && (
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
                onClick={actions.edit.onClick}
                disabled={actions.edit.disabled}
              >
                <SquarePen className="h-4 w-4" />
                <Text value="Edit" />
              </Button>
            )}

            {actions.export && (
              <Button
                variant="secondary"
                size="sm"
                onClick={actions.export.onClick}
                disabled={actions.export.disabled}
              >
                <Download className="h-4 w-4" />
                <Text value="Export Quote PDF" />
              </Button>
            )}
            {actions.postCharter &&
              !booking?.postCharterCheck &&
              booking?.bookingStatus === "PAID" && (
                <Button variant="secondary" size="sm" onClick={actions.postCharter.onClick}>
                  <Check className="h-4 w-4 mr-1" />
                  <Text value="Post-charter Check" />
                </Button>
              )}
          </Row>
        )}
      </Row>
    </Row>
  );
}
