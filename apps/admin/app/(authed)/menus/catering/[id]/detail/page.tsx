"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { formatRanges } from "@admin/app/utils/time";
import { api } from "@admin/trpc/react";
import { Button } from "@workspace/ui/components/button";
import { Detail } from "@workspace/ui/components/detail";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Ban, Check, ChevronLeft, Grid2x2Plus, NotepadText, PenLine, Settings } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { ActivateCateringMenuDialog, DeactivateCateringMenuDialog } from "../../_components/dialog";
import { CateringMenuItemTable } from "../../_components/menu-item/menu-item";
import { ReadOnlyMultiSelect } from "../../_components/select";
import { detailPermission, updatePermission } from "../../permission";

const ActionButton = withActivated(
  ({ className, documentId }: { className: string; documentId: string }) => {
    const router = useRouter();

    const { data: cateringMenuDetailData } = api.cateringMenu.getById.useQuery({
      documentId: documentId,
    });

    const [isActivatedDialogOpen, setIsActivatedDialogOpen] = useState(false);
    const [isDeactivatedDialogOpen, setIsDeactivatedDialogOpen] = useState(false);

    function handleEdit() {
      router.push(`/menus/catering/${documentId}/edit`);
    }

    function handleDeactivate() {
      setIsDeactivatedDialogOpen(true);
    }

    function handleActivate() {
      setIsActivatedDialogOpen(true);
    }

    if (!cateringMenuDetailData) return null;

    return (
      <>
        <ActivateCateringMenuDialog
          cateringMenu={cateringMenuDetailData! || {}}
          open={isActivatedDialogOpen}
          onOpenChange={setIsActivatedDialogOpen}
        />
        <DeactivateCateringMenuDialog
          cateringMenu={cateringMenuDetailData! || {}}
          open={isDeactivatedDialogOpen}
          onOpenChange={setIsDeactivatedDialogOpen}
        />
        <div className={cn(className)}>
          {cateringMenuDetailData?.menuStatus === "ACTIVATED" && (
            <Button className="pl-5" variant="secondary" onClick={handleDeactivate}>
              <Ban className="size-5" /> Deactivate
            </Button>
          )}
          {cateringMenuDetailData?.menuStatus === "DEACTIVATED" && (
            <Button className="pl-5" variant="secondary" onClick={handleActivate}>
              <Check className="size-5" /> Activate
            </Button>
          )}
          <Button
            className="pl-5"
            variant="outline"
            onClick={handleEdit}
            disabled={cateringMenuDetailData?.menuStatus !== "ACTIVATED"}
          >
            <PenLine className="size-5" /> Edit
          </Button>
        </div>
      </>
    );
  }
);

function Status({ id }: { id: string }) {
  const { data: cateringMenuDetailData } = api.cateringMenu.getById.useQuery({
    documentId: id,
  });

  return (
    <>
      {cateringMenuDetailData?.menuStatus === "ACTIVATED" && (
        <div className="bg-status-admin-user-activated flex items-center gap-1 rounded-sm px-2 py-1 text-sm font-medium text-white">
          <Check className="size-4" />
          Activated
        </div>
      )}
      {cateringMenuDetailData?.menuStatus === "DEACTIVATED" && (
        <div className="bg-status-admin-user-deactivated flex items-center gap-1 rounded-sm px-2 py-1 text-sm font-medium text-white">
          <Ban className="size-4" />
          Deactivated
        </div>
      )}
    </>
  );
}

function CateringMenuDetailPageContent({ documentId }: { documentId: string }) {
  const router = useRouter();

  function handleBack() {
    router.back();
  }

  const { data: cateringMenuDetailData, isLoading } = api.cateringMenu.getById.useQuery({
    documentId: documentId,
  });

  if (!cateringMenuDetailData) return null;

  return (
    <>
      <div className="border-white-stroke mt-6 rounded-2xl border bg-white px-10 py-12">
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <div data-slot="catering-menu">
            {/* 1. General Information */}
            <section data-slot="general-information">
              <div className="space-y-4">
                <h3 className="flex items-center space-x-4">
                  <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                    <NotepadText className="text-input-icon-default h-5 w-5" />
                  </div>
                  <p className="text-xl">General Information</p>
                </h3>
                {/* Menu Type */}
                <div className="space-x-30 flex">
                  <p className="text-neutral-gray">Menu Type</p>
                  <p className="font-medium">Catering Menu</p>
                </div>
                {/* Menu Name */}
                <div className="flex space-x-28">
                  <p className="text-neutral-gray">Menu Name</p>
                  <p className="font-medium">{cateringMenuDetailData?.menuName}</p>
                </div>
              </div>
            </section>

            {/* 2. Menu Configuration */}
            <section data-slot="menu-configuration">
              <div className="mt-20 space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                    <Settings className="text-input-icon-default h-5 w-5" />
                  </div>
                  <h3 className="text-xl">Menu Configuration</h3>
                </div>
                <div className="flex space-x-80">
                  {/* Pricing Model */}
                  <div className="space-x-26 flex">
                    <p className="text-neutral-gray">Pricing Model</p>
                    <p className="font-medium">
                      {cateringMenuDetailData?.pricingModel === "FLAT_PRICING"
                        ? "Flat Pricing"
                        : "Per-Person Pricing"}
                    </p>
                  </div>
                  {/* Chef Required */}
                  <div className="space-x-26 flex">
                    <p className="text-neutral-gray">Chef Required?</p>
                    <p className="font-medium">
                      {cateringMenuDetailData?.chefRequired ? "True" : "False"}
                    </p>
                  </div>
                  <div className="space-x-26 flex">
                    <p className="text-neutral-gray">Staff Required?</p>
                    <p className="font-medium">
                      {cateringMenuDetailData?.staffRequired ? "True" : "False"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu Availability */}
              <div data-slot="menu-availability" className="mt-8 space-y-4">
                <h3 className="mr-1 text-xl">Menu Availability</h3>
                <Table>
                  <TableHeader className="bg-table-head-background-default">
                    <TableRow className="uppercase">
                      <TableHead className="w-1/2 px-4">Day</TableHead>
                      <TableHead className="w-1/2 px-4">Month</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-table-text-primary">
                    {cateringMenuDetailData?.menuAvailability?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="w-1/2 px-4">{formatRanges(item.days)}</TableCell>
                        <TableCell className="w-1/2 px-4">{formatRanges(item.months)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="grid grid-cols-[300px_1fr] gap-4 items-center mt-5">
                  <span className="text-input-label text-base font-medium">
                    Special Events/Holidays Only
                  </span>
                  <ReadOnlyMultiSelect
                    options={
                      cateringMenuDetailData?.events?.map((v) => ({
                        label: v.name ?? "",
                        value: v.id,
                      })) || []
                    }
                    value={
                      cateringMenuDetailData?.events?.map((v) => ({
                        id: v.id,
                        name: v.name,
                      })) ?? []
                    }
                    placeholder="Select events..."
                  />
                </div>
              </div>

              {/* Menu Related */}
              <div data-slot="menu-related" className="mt-8 space-y-4">
                <h3 className="mr-1 text-xl">Menu Related</h3>
                <Table>
                  <TableHeader className="bg-table-head-background-default">
                    <TableRow className="uppercase">
                      <TableHead className="w-1/2 px-4">Name</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-table-text-primary">
                    {cateringMenuDetailData?.related &&
                    cateringMenuDetailData.related.length > 0 ? (
                      cateringMenuDetailData.related.flatMap((menu) => (
                        <TableRow key={`${menu.id}-${menu.id}`}>
                          <TableCell className="w-1/3 px-4">{menu.menuName}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="px-4 text-center text-gray-500">
                          No related menus
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Minimum Qty / Spending Rules */}
              <div data-slot="minimum-qty-spending-rules" className="mt-8 space-y-4">
                <h3 className="mr-1 text-xl">Minimum Qty / Spending Rule(s)</h3>
                <Table>
                  <TableHeader className="bg-table-head-background-default">
                    <TableRow className="uppercase">
                      <TableHead className="w-1/2 px-4">
                        Minimum Qty Per Item / Minimum Spending (AUD){" "}
                      </TableHead>
                      <TableHead className="w-1/2 px-4">Applicable Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-table-text-primary">
                    {cateringMenuDetailData?.qtyOrSpendingRule?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="w-1/2 px-4">
                          {item.minimumQtyValue !== null
                            ? `${item.minimumQtyValue} items`
                            : `AUD ${item.spendingRuleValue}`}
                        </TableCell>
                        <TableCell className="w-1/2 space-y-1 px-4">
                          <p>{formatRanges(item.days)}</p>
                          <p>{formatRanges(item.months)}</p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="grid grid-cols-[300px_1fr] gap-4 mt-8">
                  <p className="text-neutral-gray">Minimum Spend Regulation</p>
                  <p className="font-medium">
                    {cateringMenuDetailData?.minimumSpendRegulation === "NOT_ALLOW_SELECTION"
                      ? "Not Allow Selection"
                      : "Extra Fee"}
                  </p>
                </div>

                {cateringMenuDetailData?.minimumSpendRegulation === "EXTRA_FEE" && (
                  <div className="grid grid-cols-[300px_1fr] gap-4 mt-8">
                    <p className="text-neutral-gray">Extra Fee</p>
                    <p className="font-medium">{cateringMenuDetailData?.extraFee ?? 0} AUD</p>
                  </div>
                )}
              </div>
            </section>

            {/* 3. Menu Items */}
            <section data-slot="menu-items">
              <div className="mt-20 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                    <Settings className="text-input-icon-default h-5 w-5" />
                  </div>
                  <h3 className="text-xl">Menu Items</h3>
                </div>
                {cateringMenuDetailData?.menuItems &&
                cateringMenuDetailData?.menuItems.length > 0 ? (
                  cateringMenuDetailData?.menuItems.map((item) => (
                    <CateringMenuItemTable
                      key={item.id}
                      value={{
                        ...item,
                        subItems:
                          item.subItems?.map((subItem: any) => ({
                            limitNoOfItems: subItem.limitNoOfItems,
                            additionalSelection: subItem.additionalSelection,
                            subCateringMenu: {
                              id: subItem.subCateringMenu?.id || 0,
                              menuName: subItem.subCateringMenu?.menuName || "",
                            },
                          })) ?? [],
                      }}
                      onValueChange={() => {}}
                      onRemove={() => {}}
                      readonly={true}
                    />
                  ))
                ) : (
                  <Table>
                    <TableHeader className="bg-table-head-background-default">
                      <TableRow className="uppercase">
                        <TableHead className="w-1/6 px-4">Image</TableHead>
                        <TableHead className="w-1/6 px-4">Name</TableHead>
                        {/* <TableHead className="w-1/6 px-4">Description</TableHead> */}
                        <TableHead className="w-1/6 px-4">Price Per Unit</TableHead>
                        <TableHead className="w-1/6 px-4">Day</TableHead>
                        <TableHead className="w-1/6 px-4">Month</TableHead>
                        <TableHead className="w-28">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                  </Table>
                )}
              </div>
            </section>

            {cateringMenuDetailData?.staffRequired && (
              <section data-slot="staff-required-configuration">
                <div className="mt-20 space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                      <Settings className="text-input-icon-default h-5 w-5" />
                    </div>
                    <h3 className="text-xl">Staff Required Configuration</h3>
                  </div>
                  <div className="grid grid-cols-[300px_1fr] gap-4 mt-8">
                    <p className="text-neutral-gray">Staff</p>
                    <p className="font-medium">{cateringMenuDetailData?.staff?.name ?? ""}</p>
                  </div>
                  <div className="grid grid-cols-[300px_1fr] gap-4 mt-8">
                    <p className="text-neutral-gray">Price Per Hour</p>
                    <p className="font-medium">{cateringMenuDetailData?.pricePerHour ?? 0} AUD</p>
                  </div>
                </div>
              </section>
            )}

            {/* 4. Chef Price Configuration */}
            {/* If Chef Required is checked, The Chef Price Configuration section will appear */}
            {cateringMenuDetailData?.chefRequired && (
              <section data-slot="chef-price-configuration">
                <div className="mt-20 space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                      <Settings className="text-input-icon-default h-5 w-5" />
                    </div>
                    <h3 className="text-xl">Chef Price Configuration</h3>
                  </div>

                  {/* Minimum Required Charter Hour Rules */}
                  <div data-slot="minimum-required-charter-hour-rules" className="mt-8 space-y-4">
                    <h3 className="mr-1 text-xl">Minimum Required Charter Hour Rule(s)</h3>
                    <Table>
                      <TableHeader className="bg-table-head-background-default">
                        <TableRow className="uppercase">
                          <TableHead className="w-1/2 px-4">Minimum Hour(s)</TableHead>
                          <TableHead className="w-1/2 px-4">Applicable Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-table-text-primary">
                        {cateringMenuDetailData?.minimumRequiredCharterHourRule?.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="w-1/2 px-4">{item.minimumHour}</TableCell>
                            <TableCell className="w-1/2 space-y-1 px-4">
                              <p>{formatRanges(item.days)}</p>
                              <p>{formatRanges(item.months)}</p>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Chef Prices */}
                  <div data-slot="chef-price" className="mt-8 space-y-4">
                    <h3 className="mr-1 text-xl">Chef Price(s) (AUD/hour)</h3>
                    <Table>
                      <TableHeader className="bg-table-head-background-default">
                        <TableRow className="uppercase">
                          <TableHead className="w-1/2 px-4">Price (AUD/Hour)</TableHead>
                          <TableHead className="w-1/2 px-4">Applicable Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-table-text-primary">
                        {cateringMenuDetailData?.chefPrice?.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="w-1/2 px-4">{item.price}</TableCell>
                            <TableCell className="w-1/2 space-y-1 px-4">
                              <p>{formatRanges(item.days)}</p>
                              <p>{formatRanges(item.months)}</p>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Chef Requirement Rules */}
                  <div data-slot="chef-requirement-rules" className="mt-8 space-y-4">
                    <h3 className="mr-1 text-xl">Chef Requirement Rule(s)</h3>
                    <div className="flex flex-col justify-between space-y-4 lg:flex-row lg:space-y-0">
                      {/* Chef Requirement Require One Chef */}
                      <div className="flex items-center space-x-6">
                        <p className="text-neutral-gray">
                          Requires 1 chef if the no. of guests exceeds
                        </p>
                        <p className="font-bold">{cateringMenuDetailData?.requireOneChef}</p>
                      </div>
                      {/* Chef Requirement Require Two Chef */}
                      <div className="mr-24 flex items-center space-x-6">
                        <p className="text-neutral-gray">
                          Requires 2 chefs if the no. of guests exceeds
                        </p>
                        <p className="font-bold">{cateringMenuDetailData?.requireTwoChef}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
            <section data-slot="delivery-fee">
              <div className="mt-20 space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                    <Settings className="text-input-icon-default h-5 w-5" />
                  </div>
                  <h3 className="text-xl">Delivery Fee</h3>
                </div>
                <Detail
                  label="Delivery Fee"
                  value={`AUD ${cateringMenuDetailData?.deliveryFee || 0}`}
                />
                <Detail
                  label="Delivery Fee Offer"
                  value={`AUD ${cateringMenuDetailData?.deliveryFeeOffer || 0}`}
                />
              </div>
            </section>
            <section data-slot="additional-charge">
              <div className="mt-20 space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                    <Grid2x2Plus className="text-input-icon-default h-5 w-5" />
                  </div>
                  <h3 className="text-xl">Additional Charge</h3>
                </div>
                <Detail
                  label="Maximum Quantity"
                  value={`AUD ${cateringMenuDetailData?.maximumQuantity || 0}`}
                />
                <Detail
                  label="Minimum Quantity"
                  value={`AUD ${cateringMenuDetailData?.minimumQuantity || 0}`}
                />
                <Detail
                  label="Percentage Charge"
                  value={`${cateringMenuDetailData?.percentageCharge || 0}`}
                />
              </div>
            </section>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button className="mt-6 pl-5" variant="outline" onClick={handleBack}>
          <ChevronLeft className="size-4" />
          Back to List
        </Button>
      </div>
    </>
  );
}

export default function CateringMenuDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  function handleBack() {
    router.back();
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Menu Details" onBack={handleBack} />
          <PermissionGuard requirement={detailPermission}>
            <Status id={id} />
          </PermissionGuard>
        </div>
        <PermissionGuard requirement={updatePermission}>
          <ActionButton className="flex items-center gap-2" documentId={id} />
        </PermissionGuard>
      </div>
      <PermissionGuard requirement={detailPermission}>
        <CateringMenuDetailPageContent documentId={id} />
      </PermissionGuard>
    </>
  );
}
