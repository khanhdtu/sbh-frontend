import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { ArrowLeft, Clock, Download, SquarePen } from "lucide-react";
import Link from "next/link";

interface PageHeaderProps {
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
  };
}

export function PageHeader({ title, backHref, badge, statusBadge, actions }: PageHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <Row className="items-center justify-between">
        {/* Left side - Navigation and Title */}
        <Row className="items-center space-x-4">
          {backHref && (
            <Link href={backHref}>
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
          )}

          <Row className="items-center space-x-3">
            <Text value={title} className="text-2xl font-bold" />

            {badge && (
              <Badge variant={badge.variant || "secondary"} className="px-3 py-1">
                {badge.label}
              </Badge>
            )}

            {statusBadge && (
              <Badge variant="success" className="px-3 py-1 flex items-center space-x-1">
                {statusBadge.icon && <span className="text-xs">{statusBadge.icon}</span>}
                <span>{statusBadge.label}</span>
              </Badge>
            )}
          </Row>
        </Row>

        {/* Right side - Action Buttons */}
        {actions && (
          <Row className="items-center space-x-2">
            {actions.postpone && (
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
                variant="outline"
                size="sm"
                className={`flex items-center space-x-2 ${
                  actions.export.variant === "destructive"
                    ? "border-red-500 text-red-500 hover:bg-red-50"
                    : ""
                }`}
                onClick={actions.export.onClick}
                disabled={actions.export.disabled}
              >
                <Download className="h-4 w-4" />
                <Text value="Export Quote PDF" />
              </Button>
            )}
          </Row>
        )}
      </Row>
    </div>
  );
}
