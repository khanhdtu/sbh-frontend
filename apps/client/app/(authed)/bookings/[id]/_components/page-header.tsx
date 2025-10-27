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
    <div className="border-gray-200 lg:px-6 py-4 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full gap-4">
        {/* Left side - Navigation and Title */}
        <Row className="items-center space-x-2 lg:space-x-4 flex-shrink-0">
          {backHref && (
            <Link href={backHref}>
              <ChevronLeft className="h-5 w-5 lg:h-6 lg:w-6" />
            </Link>
          )}

          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 flex-wrap">
            <Text value={title} className="text-xl lg:text-2xl font-semibold" />

            <div className="flex items-center gap-2 flex-wrap">
              {badge && (
                <Badge
                  variant={badge.variant || "secondary"}
                  className="px-2 lg:px-3 py-0.5 lg:py-1 bg-white border border-gray-200 rounded-sm text-gray-500 text-xs lg:text-sm"
                >
                  {badge.label}
                </Badge>
              )}

              {statusBadge && (
                <Badge
                  variant="success"
                  className={`px-2 lg:px-3 py-0.5 lg:py-1 flex items-center space-x-1 border rounded-sm text-xs lg:text-sm ${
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
            </div>
          </div>
        </Row>

        {/* Right side - Action Buttons */}
        {actions && (
          <Row className="hidden sm:flex items-center justify-start md:justify-end space-x-2 flex-wrap">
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
                  className="flex items-center space-x-1 lg:space-x-2 text-xs lg:text-sm"
                  onClick={actions.postpone.onClick}
                  disabled={actions.postpone.disabled}
                >
                  <Clock className="h-3 w-3 lg:h-4 lg:w-4" />
                  <span className="hidden sm:inline">Postpone</span>
                </Button>
              )}

            {actions.edit && (
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-1 lg:space-x-2 text-xs lg:text-sm"
                onClick={actions.edit.onClick}
                disabled={actions.edit.disabled}
              >
                <SquarePen className="h-3 w-3 lg:h-4 lg:w-4" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
            )}

            {actions.export && (
              <Button
                variant="secondary"
                size="sm"
                className="text-xs lg:text-sm"
                onClick={actions.export.onClick}
                disabled={actions.export.disabled}
              >
                <Download className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                <span className="hidden sm:inline">Export Quote PDF</span>
                <span className="sm:hidden">Export</span>
              </Button>
            )}
            {actions.postCharter &&
              !booking?.postCharterCheck &&
              booking?.bookingStatus === "PAID" && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="text-xs lg:text-sm"
                  onClick={actions.postCharter.onClick}
                >
                  <Check className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                  <span className="hidden sm:inline">Post-charter Check</span>
                  <span className="sm:hidden">Post-charter</span>
                </Button>
              )}
          </Row>
        )}
      </div>
    </div>
  );
}
