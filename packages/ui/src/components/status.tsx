import { cva } from "class-variance-authority";
import {
  Ban,
  Check,
  CircleMinus,
  Clock,
  EyeOff,
  FileMinus,
  FilePen,
  FileX,
  SendHorizontal,
} from "lucide-react";
import { ComponentPropsWithRef } from "react";

interface BookingStatusProps extends ComponentPropsWithRef<"div"> {
  textClass?: string;
  status:
    | "REQUESTED"
    | "DRAFT"
    | "PENDING_PAYMENT"
    | "PENDING_ADDITIONAL_PAYMENT"
    | "DEPOSITED"
    | "PAID"
    | "EDIT_REQUESTED"
    | "DONE"
    | "CANCELLED"
    | "CANCELLATION_REQUESTED"
    | "OVERDUE_CANCELLATION"
    | "POSTPONED";
}
function BookingStatus({ status, className, textClass, ...props }: BookingStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          requested: "bg-status-booking-requested",
          draft: "bg-status-booking-draft",
          pendingPayment: "bg-status-booking-pending-payment",
          pendingAdditionalPayment: "bg-status-booking-pending-additional-payment",
          deposited: "bg-status-booking-deposited",
          paid: "bg-status-booking-paid",
          editRequested: "bg-status-booking-edit-requested",
          done: "bg-status-booking-done",
          cancelled: "bg-status-booking-cancelled",
          cancellationRequested: "bg-status-booking-cancellation-requested",
          overdueCancellation: "bg-status-booking-overdue-cancellation",
          postponed: "bg-status-booking-postponed",
        },
      },
    }
  );

  const statusLabel = {
    requested: "Requested",
    draft: "Draft",
    pendingPayment: "Pending Payment",
    pendingAdditionalPayment: "Pending Additional Payment",
    deposited: "Deposited",
    paid: "Paid",
    editRequested: "Edit Requested",
    done: "Done",
    cancelled: "Cancelled",
    cancellationRequested: "Cancellation Requested",
    overdueCancellation: "Overdue Cancellation",
    postponed: "Postponed",
  } as const;

  const statusIcon = {
    requested: <SendHorizontal className="size-4" />,
    draft: <FileMinus className="size-4" />,
    pendingPayment: <Clock className="size-4" />,
    pendingAdditionalPayment: <Clock className="size-4" />,
    deposited: <Check className="size-4" />,
    paid: <Check className="size-4" />,
    editRequested: <SendHorizontal className="size-4" />,
    done: <Check className="size-4" />,
    cancelled: <FileX className="size-4" />,
    cancellationRequested: <SendHorizontal className="size-4" />,
    overdueCancellation: <FileX className="size-4" />,
    postponed: <CircleMinus className="size-4" />,
  } as const;

  const toUiKey: Record<BookingStatusProps["status"], keyof typeof statusLabel> = {
    REQUESTED: "requested",
    DRAFT: "draft",
    PENDING_PAYMENT: "pendingPayment",
    PENDING_ADDITIONAL_PAYMENT: "pendingAdditionalPayment",
    DEPOSITED: "deposited",
    PAID: "paid",
    EDIT_REQUESTED: "editRequested",
    DONE: "done",
    CANCELLED: "cancelled",
    CANCELLATION_REQUESTED: "cancellationRequested",
    OVERDUE_CANCELLATION: "overdueCancellation",
    POSTPONED: "postponed",
  };

  const key = toUiKey[status];

  return (
    <div className={statusVariant({ status: key, className })} {...props}>
      {statusIcon[key]}
      <span className={textClass}>{statusLabel[key]}</span>
    </div>
  );
}

interface UserStatusProps extends ComponentPropsWithRef<"div"> {
  status: "activated" | "deactivated" | "pendingActivation" | "invitationExpired";
}
function UserStatus({ status, className, ...props }: UserStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          activated: "bg-status-admin-user-activated",
          deactivated: "bg-status-admin-user-deactivated",
          pendingActivation: "bg-status-admin-user-pending-activation",
          invitationExpired: "bg-status-admin-user-invitation-expired",
        },
      },
    }
  );

  const statusLabel = {
    activated: "Activated",
    deactivated: "Deactivated",
    pendingActivation: "Pending Activation",
    invitationExpired: "Invitation Expired",
  };

  const statusIcon = {
    activated: <Check className="size-4" />,
    deactivated: <Ban className="size-4" />,
    pendingActivation: <Clock className="size-4" />,
    invitationExpired: <CircleMinus className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

interface ContentStatusProps extends ComponentPropsWithRef<"div"> {
  status: "published" | "draft" | "hidden" | "pending" | "modified";
}
function ContentStatus({ status, className, ...props }: ContentStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          published: "bg-status-content-published",
          draft: "bg-status-content-draft",
          hidden: "bg-status-content-hidden",
          pending: "bg-status-content-pending",
          modified: "bg-status-content-modified",
        },
      },
    }
  );

  const statusLabel = {
    published: "Published",
    draft: "Draft",
    hidden: "Hidden",
    pending: "Pending",
    modified: "Modified",
  };

  const statusIcon = {
    published: <Check className="size-4" />,
    draft: <FileMinus className="size-4" />,
    hidden: <EyeOff className="size-4" />,
    pending: <Clock className="size-4" />,
    modified: <FilePen className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

// promotion status

interface PromotionStatusProps extends ComponentPropsWithRef<"div"> {
  status: "pending" | "activated" | "deactivated" | "expired";
}

export default function PromotionStatus({ status, className, ...props }: PromotionStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          activated: "bg-status-admin-user-activated",
          deactivated: "bg-status-admin-user-deactivated",
          pending: "bg-status-admin-user-pending-activation",
          expired: "bg-status-admin-user-invitation-expired",
        },
      },
    }
  );

  const statusLabel = {
    activated: "Activated",
    deactivated: "Deactivated",
    pending: "Pending",
    expired: "Expired",
  };

  const statusIcon = {
    activated: <Check className="size-4" />,
    deactivated: <Ban className="size-4" />,
    pending: <Clock className="size-4" />,
    expired: <CircleMinus className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

interface ExtraStatusProps extends ComponentPropsWithRef<"div"> {
  status: "activated" | "deactivated";
}

function ExtraStatus({ status, className, ...props }: ExtraStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          activated: "bg-status-admin-user-activated",
          deactivated: "bg-status-admin-user-deactivated",
        },
      },
    }
  );

  const statusLabel = {
    activated: "Activated",
    deactivated: "Deactivated",
    pending: "Pending",
    expired: "Expired",
  };

  const statusIcon = {
    activated: <Check className="size-4" />,
    deactivated: <Ban className="size-4" />,
    pending: <Clock className="size-4" />,
    expired: <CircleMinus className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

interface MenuListStatusProps extends ComponentPropsWithRef<"div"> {
  status: "ACTIVATED" | "DEACTIVATED";
}

function MenuListStatus({ status, className, ...props }: MenuListStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          ACTIVATED: "bg-status-admin-user-activated",
          DEACTIVATED: "bg-status-admin-user-deactivated",
        },
      },
    }
  );

  const statusLabel = {
    ACTIVATED: "Activated",
    DEACTIVATED: "Deactivated",
  };

  const statusIcon = {
    ACTIVATED: <Check className="size-4" />,
    DEACTIVATED: <Ban className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

interface VesselStatusProps extends ComponentPropsWithRef<"div"> {
  status: "DRAFT" | "ACTIVATED" | "DEACTIVATED";
}

function VesselStatus({ status, className, ...props }: VesselStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          DRAFT: "bg-status-admin-user-deactivated",
          ACTIVATED: "bg-status-admin-user-activated",
          DEACTIVATED: "bg-status-admin-user-deactivated",
        },
      },
    }
  );

  const statusLabel = {
    DRAFT: "Draft",
    ACTIVATED: "Activated",
    DEACTIVATED: "Deactivated",
  };

  const statusIcon = {
    DRAFT: <FileMinus className="size-4" />,
    ACTIVATED: <Check className="size-4" />,
    DEACTIVATED: <Ban className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

interface StaffStatusProps extends ComponentPropsWithRef<"div"> {
  status: "ACTIVATED" | "DEACTIVATED";
}

function StaffStatus({ status, className, ...props }: StaffStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          ACTIVATED: "bg-status-admin-user-activated",
          DEACTIVATED: "bg-status-admin-user-deactivated",
        },
      },
    }
  );

  const statusLabel = {
    ACTIVATED: "Activated",
    DEACTIVATED: "Deactivated",
  };

  const statusIcon = {
    ACTIVATED: <Check className="size-4" />,
    DEACTIVATED: <Ban className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

interface BookingTransactionStatusProps extends ComponentPropsWithRef<"div"> {
  status: "PENDING_PAYMENT" | "PENDING_ADDITIONAL_PAYMENT" | "DEPOSITED" | "DONE" | "REFUND";
}

function BookingTransactionStatus({ status, className, ...props }: BookingTransactionStatusProps) {
  const statusVariant = cva(
    "inline-flex rounded-sm px-2.5 py-1 text-sm font-medium text-white gap-1 items-center w-fit",
    {
      variants: {
        status: {
          PENDING_PAYMENT: "bg-status-booking-pending-payment",
          PENDING_ADDITIONAL_PAYMENT: "bg-status-booking-pending-additional-payment",
          DEPOSITED: "bg-status-booking-deposited",
          DONE: "bg-status-booking-done",
          REFUND: "bg-status-booking-cancelled",
        },
      },
    }
  );

  const statusLabel = {
    PENDING_PAYMENT: "Pending Payment",
    PENDING_ADDITIONAL_PAYMENT: "Pending Additional Payment",
    DEPOSITED: "Deposited",
    DONE: "Done",
    REFUND: "Refund",
  };

  const statusIcon = {
    PENDING_PAYMENT: <Clock className="size-4" />,
    PENDING_ADDITIONAL_PAYMENT: <Clock className="size-4" />,
    DEPOSITED: <Check className="size-4" />,
    DONE: <Check className="size-4" />,
    REFUND: <Ban className="size-4" />,
  };

  return (
    <div className={statusVariant({ status, className })} {...props}>
      {statusIcon[status]}
      <span>{statusLabel[status]}</span>
    </div>
  );
}

export {
  BookingStatus,
  UserStatus,
  ContentStatus,
  PromotionStatus,
  ExtraStatus,
  MenuListStatus,
  VesselStatus,
  StaffStatus,
  BookingTransactionStatus,
};
