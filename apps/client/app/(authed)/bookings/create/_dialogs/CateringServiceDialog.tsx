import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Column, Row } from "@workspace/ui/components/flex";
import { ImageGroup } from "@workspace/ui/components/image-group";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { AlertTriangle, ChevronRight, XIcon } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useState } from "react";

import { calculateSubTotal } from "../../_helpers/cashier";
import { ZFabService } from "../../_schemas/z-fab-service";
import { PriceColumnTable as PriceColumnContext } from "../_tables/_priceColumnTable";

export function CateringServiceDialog({
  trigger,
  addedCateringServices,
  availableCateringServices,
  guestAmount,
  subTotalMinCatering,
  onAddServices,
}: {
  trigger: ReactNode;
  addedCateringServices: ZFabService[];
  availableCateringServices: ZFabService[];
  guestAmount: number;
  subTotalMinCatering: number;
  onAddServices: (
    services: ZFabService[],
    addedSubTotalCatering: number,
    addedTotalExtraFee?: number
  ) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<{
    [key: string]: { service: ZFabService; quantity: number };
  }>({});
  const [selectedMenuItems, setSelectedMenuItems] = useState<{
    [key: string]: { [itemId: string]: boolean };
  }>({});
  const [isSpendingValueValid, setIsSpendingValueValid] = useState(true);
  const [calculatedSubTotal, setCalculatedSubTotal] = useState(0);
  const [minimumRequirements, setMinimumRequirements] = useState<
    { name: string; errorMessage: string; isSubmitDisabled: boolean; additionalFeeValue: number }[]
  >([]);
  const allServices = availableCateringServices || [];

  // Group services by catering menu ID (documentId) and assign background colors
  const servicesByCateringMenuId = allServices.reduce((acc: { [key: string]: any[] }, service) => {
    const cateringMenuId = service.documentId || service.id.toString(); // Use documentId as primary key
    if (!acc[cateringMenuId]) {
      acc[cateringMenuId] = [];
    }
    acc[cateringMenuId].push(service);
    return acc;
  }, {});

  // Create array with background color info for each service
  const servicesWithBackgroundColor = allServices.map((service) => {
    const cateringMenuId = service.documentId || service.id.toString();
    const servicesInGroup = servicesByCateringMenuId[cateringMenuId];
    const isFirstInGroup = servicesInGroup[0] === service;

    // Find group index to determine background color
    const groupIndex = Object.keys(servicesByCateringMenuId).indexOf(cateringMenuId);
    const backgroundColor = groupIndex % 2 === 0 ? "bg-white" : "bg-red-50";

    return {
      ...service,
      isFirstInGroup,
      backgroundColor,
      groupIndex,
    };
  });

  const createServiceKey = (service: ZFabService) => {
    return `${service.id}_${service.menuItem?.id || "default"}`;
  };

  const handleServiceToggle = (service: ZFabService, checked: boolean) => {
    // Prevent deselecting required services
    if (!checked && (service as any).isRequired) {
      return;
    }

    if (checked) {
      const initialQuantity = getInitialQuantity(service);

      // Keep original deliveryFee - don't modify it here
      // The deliveryFee logic will be handled in buildTotalContext and calculatedSubTotal
      const serviceWithDeliveryFee = {
        ...service,
        deliveryFee: service.deliveryFee || 0,
      };

      setSelectedServices((prev) => ({
        ...prev,
        [createServiceKey(service)]: {
          service: serviceWithDeliveryFee,
          quantity: initialQuantity,
          guestAmount: initialQuantity,
        },
      }));

      // Update additionalFee when service is selected
      if (checked) {
        setTimeout(() => {
          updateAdditionalFeeForService(service, initialQuantity);
        }, 0);
      }
    } else {
      // When deselecting a parent service, remove itself and any selected children
      const parentCompositeId = createServiceKey(service);

      setSelectedServices((prev) => {
        const newSelected = { ...prev };
        // Remove the parent
        delete newSelected[parentCompositeId];
        // Remove children whose parentId matches this parent composite id
        Object.entries(prev).forEach(([key, value]) => {
          const childParentId = String((value?.service as any)?.parentId || "");
          if (childParentId === parentCompositeId) {
            delete newSelected[key];
          }
        });
        return newSelected;
      });

      // Remove menu selections for parent and its children
      setSelectedMenuItems((prev) => {
        const newSelected = { ...prev };
        // Remove the parent's selections
        delete newSelected[parentCompositeId];
        // Remove children selections whose parentId matches this parent composite id
        Object.entries(selectedServices).forEach(([key, value]) => {
          const childParentId = String((value?.service as any)?.parentId || "");
          if (childParentId === parentCompositeId) {
            delete newSelected[key];
          }
        });
        return newSelected;
      });
    }
  };

  // Check if all selected services meet minSubtotal requirement
  const checkSpendingValueValid = useCallback(() => {
    const allServicesValid = Object.values(selectedServices).every(({ service, quantity }) => {
      // Check minSubTotal requirement
      if (service.minSubTotal) {
        const totalPrice = calculateSelectedPrice(
          service,
          selectedMenuItems[createServiceKey(service)] || {},
          quantity
        );
        const totalValue = totalPrice * quantity;
        if (totalValue < service.minSubTotal) {
          return false;
        }
      }

      // Check minimumQtyValue requirement
      if (service.minQuantity) {
        if (quantity < service.minQuantity) {
          return false;
        }
      }

      return true;
    });

    setIsSpendingValueValid(allServicesValid);
  }, [selectedServices, selectedMenuItems, guestAmount]);

  const handleQuantityChange = (service: any, quantity: number) => {
    // Find the correct key in selectedServices that matches the serviceId AND menuItem.id
    if (!service) {
      return;
    }

    // const menuItemId = service.menuItem?.id || "default";
    const exactKey = createServiceKey(service);

    // Check if the exact key exists in selectedServices
    if (selectedServices[exactKey]) {
      // Update selectedServices state for backward compatibility
      setSelectedServices((prev) => ({
        ...prev,
        [exactKey]: {
          ...prev[exactKey],
          quantity: quantity,
          guestAmount: quantity,
        },
      }));

      // Also update quantity directly on the service object
      (service as any).quantity = quantity;
    } else {
      // Fallback: find any key that contains this serviceId
      const fallbackKey = Object.keys(selectedServices).find((key) => key.includes(service.id));
      if (fallbackKey) {
        setSelectedServices((prev) => ({
          ...prev,
          [fallbackKey]: {
            ...prev[fallbackKey],
            quantity: quantity,
            guestAmount: quantity,
          },
        }));

        (service as any).quantity = quantity;
      }
    }

    // Update additionalFee after quantity change
    setTimeout(() => {
      updateAdditionalFeeForService(service, quantity);
    }, 0);
  };

  const handleMenuItemToggle = (menuId: string, itemId: string, checked: boolean) => {
    // Tìm service để lấy menuItem.id
    const service = allServices.find((s) => s.id.toString() === menuId);

    // Nếu đang xử lý subMenu hoặc subMenuItem, lấy menuItemId từ itemId
    let menuItemId;
    if (itemId.startsWith("subMenu-") || itemId.startsWith("subMenuItem-")) {
      menuItemId = itemId.split("-")[1]; // Lấy menuItem ID từ itemId
    } else {
      menuItemId = service?.menuItem?.id || "default";
    }

    const selectedMenuKey = `${menuId}_${menuItemId}`;

    setSelectedMenuItems((prev) => {
      const newSelected = { ...prev };
      if (!newSelected[selectedMenuKey]) {
        newSelected[selectedMenuKey] = {};
      }

      // Nếu đang select/deselect subCateringMenu
      if (itemId.startsWith("subMenu-")) {
        if (checked) {
          newSelected[selectedMenuKey][itemId] = true;
        } else {
          // Khi deselect subCateringMenu, chỉ xóa subCateringMenu khỏi state
          delete newSelected[selectedMenuKey][itemId];
        }
      } else if (itemId.startsWith("subMenuItem-")) {
        // Nếu đang select/deselect subMenuItem cụ thể
        // Kiểm tra limit trước khi cho phép select
        const [menuItemId, subMenuId] = itemId.split("-").slice(1, 3);
        // const subMenuKey = `subMenu-${menuItemId}-${subMenuId}`;

        // Tìm subCateringMenu để lấy limitNoOfItems
        const service = availableCateringServices?.find((s: any) =>
          s.menuItem?.subItems?.some((si: any) => si.subCateringMenu?.id === parseInt(subMenuId))
        );
        const menuItem = service?.menuItem;
        const subItem = menuItem?.subItems?.find(
          (si: any) => si.subCateringMenu?.id === parseInt(subMenuId)
        );
        const limitNoOfItems = subItem?.limitNoOfItems; // Lấy từ subItem, không phải subCateringMenu

        // Đếm số subMenuItem đã được select
        const selectedSubMenuItems = Object.keys(newSelected[selectedMenuKey]).filter(
          (key) =>
            key.startsWith(`subMenuItem-${menuItemId}-${subMenuId}-`) &&
            newSelected[selectedMenuKey][key]
        ).length;

        // Kiểm tra limit chỉ khi additionalSelection = false hoặc không có limit
        if (
          limitNoOfItems !== null &&
          limitNoOfItems !== undefined &&
          limitNoOfItems > 0 &&
          checked
        ) {
          // Nếu additionalSelection = true, cho phép vượt quá limit
          if (!subItem?.additionalSelection && selectedSubMenuItems >= limitNoOfItems) {
            // Không cho phép select thêm nếu đã đạt limit và không có additionalSelection
            return prev;
          }
          // Nếu additionalSelection = true, luôn cho phép select (không return prev)
        }

        if (checked) {
          newSelected[selectedMenuKey][itemId] = true;
        } else {
          // Khi deselect, xóa item khỏi state thay vì set thành false
          delete newSelected[selectedMenuKey][itemId];

          // Chỉ xóa subMenuItem khỏi state
        }
      } else {
        // Nếu đang select/deselect menuItem
        if (checked) {
          newSelected[selectedMenuKey][itemId] = true;
        } else {
          // Khi deselect menuItem, chỉ xóa menuItem khỏi state
          delete newSelected[selectedMenuKey][itemId];
        }
      }

      return newSelected;
    });

    // Update additionalFee after menu selection changes
    if (service) {
      setTimeout(() => {
        const selectedService = selectedServices[createServiceKey(service)];
        if (selectedService) {
          updateAdditionalFeeForService(service, selectedService.quantity);
        }
      }, 0);
    }
  };

  // Helper function để check xem service có fixedNumberGuess không
  const isServiceFixedNumberGuess = (service: any) => {
    // Check service level
    if (service.fixedNumberGuess === true) {
      return true;
    }

    // Check menuItem level
    if (service.menuItem?.fixedNumberGuess === true) {
      return true;
    }

    // Check subItems level
    const hasFixedMenuItem = service.menuItem?.subItems?.some((subItem: any) => {
      if (subItem.fixedNumberGuess === true) {
        return true;
      }

      // Check subCateringMenu level
      if (subItem.subCateringMenu?.fixedNumberGuess === true) {
        return true;
      }

      return false;
    });

    return hasFixedMenuItem;
  };

  // Helper function để lấy quantity phù hợp dựa trên fixedNumberGuess
  const getInitialQuantity = (service: any) => {
    if (isServiceFixedNumberGuess(service)) {
      return guestAmount;
    }
    return service.quantity || service.minQuantity || 1;
  };

  // Helper function để tính tổng giá từ các items được select
  const calculateSelectedPrice = (
    service: any,
    selectedMenuItemsForService: any,
    quantity: number
  ) => {
    let totalPrice = 0;

    if (service.menuItem) {
      // Kiểm tra xem service có được select không bằng selectedServices state
      const serviceKey = createServiceKey(service);
      const isServiceSelected = !!selectedServices[serviceKey];

      // Kiểm tra xem có subCateringMenu nào được select không
      const hasSelectedSubMenus = service.menuItem.subItems?.some((subItem: any) => {
        const subMenuKey = `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`;
        return selectedMenuItemsForService[subMenuKey];
      });

      // Kiểm tra xem có subMenuItem nào được select không
      const hasSelectedSubMenuItems = service.menuItem.subItems?.some((subItem: any) => {
        return subItem.subCateringMenu?.menuItems?.some((subMenuItem: any) => {
          const subMenuItemKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
          return selectedMenuItemsForService[subMenuItemKey];
        });
      });

      // Kiểm tra xem có bất kỳ selection nào không
      const hasAnySelection = isServiceSelected || hasSelectedSubMenus || hasSelectedSubMenuItems;

      // Nếu có bất kỳ selection nào
      if (hasAnySelection) {
        // BƯỚC 1: Bắt đầu với giá tối thiểu của menuItem (KHÔNG bao gồm submenu limit excess)
        totalPrice = service.menuItem.price || 0;

        // BƯỚC 2: KHÔNG tính giá bổ sung từ subCateringMenu vượt quá limit ở đây
        // Submenu limit excess sẽ được tính trong additional fee
      }
    }

    // Handle additionalFee (only for regular additionalFee, not submenu limit excess)
    if (service.additionalFee) {
      if (
        quantity >= service.additionalFee.minQuantity &&
        quantity <= service.additionalFee.maxQuantity
      ) {
        // Calculate additional fee as percentage of subtotal (before additionalFee)
        const subtotal = totalPrice;
        const additionalFeeAmount = (service.additionalFee.percentage / 100) * subtotal;
        totalPrice += additionalFeeAmount;
      }
    }

    return totalPrice;
  };

  // Helper function to format totalPrice
  const formatTotalPrice = (price: number) => {
    return Number.isInteger(price) ? price.toString() : price.toFixed(1);
  };

  const buildTotalContext = (item: any, selectedMenuItems: any, quantity: number) => {
    // Calculate base price without additional fee first
    const selectedMenuItemsForService = selectedMenuItems[createServiceKey(item)] || {};
    const basePriceWithoutAdditionalFee = calculateBasePriceWithoutAdditionalFee(
      item,
      selectedMenuItemsForService
    );

    // Calculate delivery fee for this service
    let deliveryFee = 0;
    if (item.deliveryFee && item.deliveryFeeOffer) {
      // Calculate current total for this group to check delivery fee offer
      const currentGroupId = item.id;
      const selectedItemsInGroup = Object.values(selectedServices).filter(
        ({ service: s }) => s.id === currentGroupId
      );

      // Check if this is the first selected item in the group
      const isFirstSelectedInGroup =
        selectedItemsInGroup.length > 0 &&
        selectedItemsInGroup[0].service.id === item.id &&
        selectedItemsInGroup[0].service.menuItem?.id === item.menuItem?.id;

      if (isFirstSelectedInGroup) {
        // Calculate current total for this group only
        let currentTotal = 0;
        selectedItemsInGroup.forEach(({ service: s, quantity: q }) => {
          const selectedMenuItemsForService =
            selectedMenuItems[`${s.id}_${s.menuItem?.id || "default"}`] || {};
          const sBasePrice = calculateBasePriceWithoutAdditionalFee(s, selectedMenuItemsForService);
          let sServiceSubTotal: number;

          if (s.newPrice && s.newPriceType?.toLowerCase()?.includes("percentage")) {
            const percentageAmount = (s.newPrice * sBasePrice) / 100;
            const totalPrice = (sBasePrice + percentageAmount) * q;
            sServiceSubTotal = totalPrice;
          } else if (s.eventPrice && s.eventPriceType?.toLowerCase()?.includes("percentage")) {
            const percentageAmount = (s.eventPrice * sBasePrice) / 100;
            const totalPrice = (sBasePrice + percentageAmount) * q;
            sServiceSubTotal = totalPrice;
          } else if (s.newPrice && s.eventPrice) {
            const totalPrice = (sBasePrice + (s.newPrice || 0) + (s.eventPrice || 0)) * q;
            sServiceSubTotal = totalPrice;
          } else if (s.newPrice) {
            const totalPrice = (sBasePrice + (s.newPrice || 0)) * q;
            sServiceSubTotal = totalPrice;
          } else if (s.eventPrice) {
            const totalPrice = (sBasePrice + (s.eventPrice || 0)) * q;
            sServiceSubTotal = totalPrice;
          } else {
            sServiceSubTotal = sBasePrice * q;
          }

          currentTotal += sServiceSubTotal;
        });

        // Check if delivery fee should be free
        if (currentTotal >= item.deliveryFeeOffer) {
          deliveryFee = 0;
        } else {
          deliveryFee = item.deliveryFee;
        }
      }
    } else if (item.deliveryFee) {
      // If no deliveryFeeOffer, just use deliveryFee
      deliveryFee = item.deliveryFee;
    }

    // Calculate base total price (without additional fee)
    let totalPrice = 0;

    // Handle both newPrice and eventPrice with percentage
    if (
      item.newPrice &&
      item.newPriceType?.toLowerCase()?.includes("percentage") &&
      item.eventPrice &&
      item.eventPriceType?.toLowerCase()?.includes("percentage")
    ) {
      const newPriceAmount = (item.newPrice * basePriceWithoutAdditionalFee) / 100;
      const eventPriceAmount = (item.eventPrice * basePriceWithoutAdditionalFee) / 100;
      totalPrice = (basePriceWithoutAdditionalFee + newPriceAmount + eventPriceAmount) * quantity;
    }
    // Handle newPrice with percentage only
    else if (item.newPrice && item.newPriceType?.toLowerCase()?.includes("percentage")) {
      const percentageAmount = (item.newPrice * basePriceWithoutAdditionalFee) / 100;
      totalPrice = (basePriceWithoutAdditionalFee + percentageAmount) * quantity;
    }
    // Handle eventPrice with percentage only
    else if (item.eventPrice && item.eventPriceType?.toLowerCase()?.includes("percentage")) {
      const percentageAmount = (item.eventPrice * basePriceWithoutAdditionalFee) / 100;
      totalPrice = (basePriceWithoutAdditionalFee + percentageAmount) * quantity;
    }
    // Handle both newPrice and eventPrice with flat
    else if (item.newPrice && item.eventPrice) {
      totalPrice =
        (basePriceWithoutAdditionalFee + (item.newPrice || 0) + (item.eventPrice || 0)) * quantity;
    }
    // Handle newPrice with flat only
    else if (item.newPrice) {
      totalPrice = (basePriceWithoutAdditionalFee + (item.newPrice || 0)) * quantity;
    }
    // Handle eventPrice with flat only
    else if (item.eventPrice) {
      totalPrice = (basePriceWithoutAdditionalFee + (item.eventPrice || 0)) * quantity;
    }
    // Default case - no additional prices
    else {
      totalPrice = basePriceWithoutAdditionalFee * quantity;
    }

    // Calculate additional fee based on original base price (not affected by submenu selections)
    const additionalFee = calculateAdditionalFeeValue(item, quantity);

    // Add additional fee and delivery fee to total
    const finalTotal = totalPrice + additionalFee + deliveryFee;

    return <Text value={formatTotalPrice(finalTotal)} className="text-lg text-red-600" />;
  };

  const buildImageContext = (service: any) => {
    // Collect all images to display
    const allImages: any[] = [];

    // 1. Main service image - always show if exists
    if ((service as any).image?.url) {
      allImages.push({
        url: (service as any).image.url,
        alt: (service as any).name || service.menuName,
        type: "main",
      });
    }

    // 2. Menu item image - show if exists (this was missing!)
    if (service.menuItem?.image?.url) {
      allImages.push({
        url: service.menuItem.image.url,
        alt: service.menuItem.name,
        type: "menuItem",
      });
    }

    // 3. Menu items images - show selected ones
    if (service.menuItem?.subItems) {
      service.menuItem.subItems.forEach((subItem: any) => {
        // Check if subCateringMenu is selected
        const isSubMenuSelected =
          selectedMenuItems[`subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`];

        if (isSubMenuSelected && subItem.image?.url) {
          allImages.push({
            url: subItem.image.url,
            alt: subItem.name,
            type: "menu",
          });
        }

        // Check subMenuItems
        if (subItem.subCateringMenu?.menuItems) {
          subItem.subCateringMenu.menuItems.forEach((subMenuItem: any) => {
            const subMenuItemKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
            if (selectedMenuItems[subMenuItemKey] && subMenuItem.image?.url) {
              allImages.push({
                url: subMenuItem.image.url,
                alt: subMenuItem.name,
                type: "sub",
              });
            }
          });
        }
      });
    }

    // 4. If no images found, show blank image
    if (allImages.length === 0) {
      return (
        <div className="relative">
          <Row className="w-12 h-12 bg-gray-200 rounded-lg items-center justify-center overflow-hidden m-auto">
            <img
              src="/svg/blank_img.svg"
              alt="No image available"
              className="w-full h-full object-cover m-auto"
            />
          </Row>
          {/* Show "new" label if service has events */}
          {service.events && service.events.length > 0 && (
            <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-medium">
              Today Only
            </span>
          )}
        </div>
      );
    }

    // 5. Display images
    if (allImages.length === 1) {
      return (
        <div className="relative">
          <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden m-auto">
            <img
              src={allImages[0].url}
              alt={allImages[0].alt}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Show "new" label if service has events */}
          {service.events && service.events.length > 0 && (
            <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-medium">
              Today Only
            </span>
          )}
        </div>
      );
    }

    // 6. Multiple images - use ImageGroup
    return (
      <div className="relative">
        <ImageGroup
          images={allImages.map((img) => ({ url: img.url, alt: img.alt }))}
          maxDisplay={4}
          size="md"
          showCounter={true}
        />
        {/* Show "new" label if service has events */}
        {service.events && service.events.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full font-medium">
            NEW
          </span>
        )}
      </div>
    );
  };

  const buildMenuItemsContext = (service: any, isSelected: boolean) => {
    return (
      <div className="space-y-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Column>
                <Text className="font-medium" value={service.menuName} />
                <Text className="font-medium" value={service.menuItem?.name} />
              </Column>
              <Text
                className="text-sm text-gray-600 mt-1 break-words whitespace-normal"
                value={service.menuItem?.description}
              />
            </div>

            {/* Chỉ hiển thị expand icon khi service được select VÀ có subItems */}
            {isSelected && service.menuItem?.subItems && service.menuItem.subItems.length ? (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            ) : null}
          </div>
        </div>

        {/* Hiển thị menu items khi expanded */}
        {(() => {
          // Chỉ expand khi service được select (isSelected = true)
          return isSelected && service.menuItem;
        })() && (
          <div className="space-y-2 mt-3 border-l-2 border-gray-200">
            {service?.menuItem && (
              <div className="space-y-1">
                {/* Hiển thị sub-items nếu có */}
                {service.menuItem.subItems && service.menuItem.subItems.length > 0 && (
                  <div className="space-y-1">
                    {service.menuItem.subItems.map((subItem: any, subIndex: number) => {
                      return (
                        <div key={subIndex} className="border-l-2 border-gray-200 pl-3">
                          <div className="flex items-start gap-2">
                            <Checkbox
                              checked={
                                selectedMenuItems[
                                  `${service.id}_${service.menuItem?.id || "default"}`
                                ]?.[
                                  `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`
                                ] || false
                              }
                              onCheckedChange={(checked: boolean) =>
                                handleMenuItemToggle(
                                  service.id.toString(),
                                  `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`,
                                  checked as boolean
                                )
                              }
                              className="data-[state=checked]:bg-red data-[state=checked]:border-red mt-0.5"
                            />
                            <div className="flex-1">
                              <div className="text-xs font-medium text-gray-700 mb-1">
                                {subItem.subCateringMenu?.menuName}
                                {/* Hiển thị indicator cho additionalSelection */}
                                <span className="text-xs text-gray-500 ml-2">
                                  {(() => {
                                    const selectedKeys = Object.keys(
                                      selectedMenuItems[
                                        `${service.id}_${service.menuItem?.id || "default"}`
                                      ] || {}
                                    ).filter((key) =>
                                      key.startsWith(
                                        `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-`
                                      )
                                    );
                                    const selectedCount = selectedKeys.length;
                                    if (
                                      subItem.limitNoOfItems === null ||
                                      subItem.limitNoOfItems === undefined
                                    ) {
                                      return `(${selectedCount}/unlimited)`;
                                    } else {
                                      // Hiển thị thông tin về additionalSelection
                                      const limitText = subItem.additionalSelection
                                        ? `${subItem.limitNoOfItems}+` // Dấu + để chỉ có thể vượt quá
                                        : `${subItem.limitNoOfItems}`;
                                      return `(${selectedCount}/${limitText})`;
                                    }
                                  })()}
                                </span>
                                {subItem.additionalSelection && subItem.limitNoOfItems !== null && (
                                  <span className="text-xs text-red ml-1 font-medium">
                                    (can exceed limit)
                                  </span>
                                )}
                              </div>
                              {subItem.subCateringMenu?.menuItems && (
                                <div className="space-y-1">
                                  {subItem.subCateringMenu.menuItems.map(
                                    (subMenuItem: any, subMenuItemIndex: number) => {
                                      // Kiểm tra xem có đạt limit chưa
                                      const selectedKeys = Object.keys(
                                        selectedMenuItems[
                                          `${service.id}_${service.menuItem?.id || "default"}`
                                        ] || {}
                                      ).filter((key) =>
                                        key.startsWith(
                                          `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-`
                                        )
                                      );
                                      const selectedCount = selectedKeys.length;
                                      const limitNoOfItems = subItem.limitNoOfItems; // Lấy từ subItem, không phải subCateringMenu
                                      const isAtLimit =
                                        limitNoOfItems !== null &&
                                        limitNoOfItems !== undefined &&
                                        limitNoOfItems > 0 &&
                                        selectedCount >= limitNoOfItems;
                                      const checkboxKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
                                      const isSelected =
                                        selectedMenuItems[
                                          `${service.id}_${service.menuItem?.id || "default"}`
                                        ]?.[checkboxKey] || false;
                                      // Disable khi: 1) đạt limit và không có additionalSelection, HOẶC 2) subItem cha chưa được select
                                      const isSubItemSelected =
                                        selectedMenuItems[
                                          `${service.id}_${service.menuItem?.id || "default"}`
                                        ]?.[
                                          `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`
                                        ] || false;
                                      const isDisabled =
                                        (isAtLimit &&
                                          !isSelected &&
                                          !subItem.additionalSelection) ||
                                        !isSubItemSelected;
                                      return (
                                        <div
                                          key={subMenuItemIndex}
                                          className="flex items-start gap-2 pl-2"
                                        >
                                          <Checkbox
                                            checked={isSelected}
                                            disabled={isDisabled}
                                            onCheckedChange={(checked: boolean) => {
                                              const checkboxKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;

                                              // Tìm service ID thực sự dựa trên menuItem.id
                                              const actualService = availableCateringServices?.find(
                                                (s: any) =>
                                                  s.menuItem?.subItems?.some(
                                                    (si: any) =>
                                                      si.subCateringMenu?.id ===
                                                      parseInt(checkboxKey.split("-")[2])
                                                  )
                                              );
                                              handleMenuItemToggle(
                                                actualService?.id.toString() ||
                                                  service.id.toString(),
                                                checkboxKey,
                                                checked as boolean
                                              );
                                            }}
                                            className="data-[state=checked]:bg-red data-[state=checked]:border-red mt-0.5"
                                          />
                                          <div className="text-xs text-gray-600">
                                            <span className="font-medium">{subMenuItem.name}</span>
                                            {subMenuItem.description && (
                                              <span className="text-gray-500">
                                                : {subMenuItem.description}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    }
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Helper function để build minimum menu requirements text
  const buildMinimumMenuRequirements = () => {
    const requirements: {
      name: string;
      errorMessage: string;
      isSubmitDisabled: boolean;
      additionalFeeValue: number;
    }[] = [];
    const processedMenuNames = new Set<string>();
    const addedErrorMessages = new Set<string>(); // Track added error messages

    allServices.forEach((service) => {
      const serviceKey = `${service.id}_${service.menuItem?.id || "default"}`;
      const isSelected = !!selectedServices[serviceKey];
      const menuName = service.menuName || "Unknown Menu";

      // Chỉ xử lý nếu service được select và chưa được xử lý menu name này
      if (
        isSelected &&
        service.qtyOrSpendingRule &&
        Array.isArray(service.qtyOrSpendingRule) &&
        service.qtyOrSpendingRule.length > 0 &&
        !processedMenuNames.has(menuName)
      ) {
        processedMenuNames.add(menuName);

        const rules = service.qtyOrSpendingRule; // Now it's an array

        // Process each rule in the array
        rules.forEach((rule: any) => {
          let hasMetRequirement = false;

          if (rule.type === "MINIMUM_QTY" && rule.minimumQtyValue) {
            // Tính tổng quantity đã chọn cho menu này (tất cả services cùng menuName)
            const servicesForMenu = allServices.filter((s) => s.menuName === menuName);
            let totalQuantity = 0;
            servicesForMenu.forEach((s) => {
              const sKey = `${s.id}_${s.menuItem?.id || "default"}`;
              const sSelected = !!selectedServices[sKey];
              if (sSelected) {
                totalQuantity += selectedServices[sKey]?.quantity || 0;
              }
            });

            if (totalQuantity >= rule.minimumQtyValue) {
              hasMetRequirement = true;
            }
          } else if (rule.type === "SPENDING_RULE" && rule.spendingRuleValue) {
            // Tính tổng giá trị đã chọn cho menu này (tất cả services cùng menuName)
            const servicesForMenu = allServices.filter((s) => s.menuName === menuName);
            let totalValue = 0;
            servicesForMenu.forEach((s) => {
              const sKey = `${s.id}_${s.menuItem?.id || "default"}`;
              const sSelected = !!selectedServices[sKey];
              if (sSelected) {
                const selectedMenuItemsForService = selectedMenuItems[sKey] || {};
                const quantity = selectedServices[sKey]?.quantity || 0;
                const basePrice = calculateSelectedPrice(s, selectedMenuItemsForService, quantity);

                // Calculate subTotal considering newPrice and eventPrice
                let serviceSubTotal: number;
                if (s.newPrice && s.newPriceType?.toLowerCase()?.includes("percentage")) {
                  const percentageAmount = (s.newPrice * basePrice) / 100;
                  const totalPrice = (basePrice + percentageAmount) * quantity;
                  serviceSubTotal = totalPrice;
                } else if (
                  s.eventPrice &&
                  s.eventPriceType?.toLowerCase()?.includes("percentage")
                ) {
                  const percentageAmount = (s.eventPrice * basePrice) / 100;
                  const totalPrice = (basePrice + percentageAmount) * quantity;
                  serviceSubTotal = totalPrice;
                } else if (s.newPrice && s.eventPrice) {
                  const totalPrice =
                    (basePrice + (s.newPrice || 0) + (s.eventPrice || 0)) * quantity;
                  serviceSubTotal = totalPrice;
                } else if (s.newPrice) {
                  const totalPrice = (basePrice + (s.newPrice || 0)) * quantity;
                  serviceSubTotal = totalPrice;
                } else if (s.eventPrice) {
                  const totalPrice = (basePrice + (s.eventPrice || 0)) * quantity;
                  serviceSubTotal = totalPrice;
                } else {
                  serviceSubTotal = basePrice * quantity;
                }

                totalValue += serviceSubTotal;
              }
            });

            if (totalValue >= rule.spendingRuleValue) {
              hasMetRequirement = true;
            }
          }

          // Chỉ thêm errorMessage nếu chưa đạt requirement và chưa có errorMessage tương tự
          if (!hasMetRequirement) {
            let errorMessage = "";
            let isSubmitDisabled = false;
            let additionalFeeValue = 0;

            if (rule.type === "MINIMUM_QTY" && rule.minimumQtyValue) {
              errorMessage = `${menuName} requires minimum quantity of <strong>${rule.minimumQtyValue}</strong>`;
              if (service.isSpendingRuleAllowAdditionalSelection && service.extraFee) {
                errorMessage = `${menuName} has an extra fee is <strong>${service.extraFee}</strong> if quantity < <strong>${rule.minimumQtyValue}</strong>`;
                additionalFeeValue = service.extraFee || 0;
              }
              // Set isSubmitDisabled based on isSpendingRuleAllowAdditionalSelection
              isSubmitDisabled = !service.isSpendingRuleAllowAdditionalSelection;
            } else if (rule.type === "SPENDING_RULE" && rule.spendingRuleValue) {
              errorMessage = `${menuName} requires minimum spending of <strong>AUD ${rule.spendingRuleValue}</strong>`;

              // Add additional fee text if service allows additional selection
              if (service.isSpendingRuleAllowAdditionalSelection && service.extraFee) {
                errorMessage = `${menuName} has an extra fee is <strong>${service.extraFee}</strong> if spending of this menu is < <strong>AUD ${rule.spendingRuleValue}</strong>`;
                additionalFeeValue = service.extraFee || 0;
              }
              // Set isSubmitDisabled based on isSpendingRuleAllowAdditionalSelection
              isSubmitDisabled = !service.isSpendingRuleAllowAdditionalSelection;
            }

            // Only add if errorMessage is not empty and not already added
            if (errorMessage && !addedErrorMessages.has(errorMessage)) {
              addedErrorMessages.add(errorMessage);
              requirements.push({
                name: menuName,
                errorMessage: errorMessage,
                isSubmitDisabled: isSubmitDisabled,
                additionalFeeValue: additionalFeeValue,
              });
            }
          }
        });
      }
    });

    return requirements;
  };

  // Update minimum requirements when selectedServices or selectedMenuItems change
  const updateMinimumRequirements = useCallback(() => {
    const requirements = buildMinimumMenuRequirements();
    setMinimumRequirements(requirements);
  }, [selectedServices, selectedMenuItems, allServices]);

  const handleSubmit = () => {
    // Group services by catering ID to handle delivery fee logic
    const servicesByCatering = new Map<number, any[]>();

    // First, group all selected services by catering ID
    Object.values(selectedServices).forEach(({ service, quantity }) => {
      const cateringId = service.id; // Assuming service.id is the catering ID
      if (!servicesByCatering.has(cateringId)) {
        servicesByCatering.set(cateringId, []);
      }
      servicesByCatering.get(cateringId)!.push({ service, quantity });
    });

    const servicesToAdd = Object.values(selectedServices).map(({ service, quantity }) => {
      // Tính tổng giá dựa trên selectedMenuItems (không bao gồm additional fee)
      const selectedMenuItemsForService =
        selectedMenuItems[`${service.id}_${service.menuItem?.id || "default"}`] || {};
      const basePrice = calculateBasePriceWithoutAdditionalFee(
        service,
        selectedMenuItemsForService
      );

      // Check if this is the first service for this catering ID
      const cateringId = service.id;
      const servicesForThisCatering = servicesByCatering.get(cateringId) || [];

      // Calculate total for this catering group to check delivery fee offer
      let cateringGroupTotal = 0;
      servicesForThisCatering.forEach(({ service: s, quantity: q }) => {
        const selectedMenuItemsForService =
          selectedMenuItems[`${s.id}_${s.menuItem?.id || "default"}`] || {};
        const sBasePrice = calculateBasePriceWithoutAdditionalFee(s, selectedMenuItemsForService);
        let sServiceSubTotal: number;

        if (s.newPrice && s.newPriceType?.toLowerCase()?.includes("percentage")) {
          const percentageAmount = (s.newPrice * sBasePrice) / 100;
          const totalPrice = (sBasePrice + percentageAmount) * q;
          sServiceSubTotal = totalPrice;
        } else if (s.eventPrice && s.eventPriceType?.toLowerCase()?.includes("percentage")) {
          const percentageAmount = (s.eventPrice * sBasePrice) / 100;
          const totalPrice = (sBasePrice + percentageAmount) * q;
          sServiceSubTotal = totalPrice;
        } else if (s.newPrice && s.eventPrice) {
          const totalPrice = (sBasePrice + (s.newPrice || 0) + (s.eventPrice || 0)) * q;
          sServiceSubTotal = totalPrice;
        } else if (s.newPrice) {
          const totalPrice = (sBasePrice + (s.newPrice || 0)) * q;
          sServiceSubTotal = totalPrice;
        } else if (s.eventPrice) {
          const totalPrice = (sBasePrice + (s.eventPrice || 0)) * q;
          sServiceSubTotal = totalPrice;
        } else {
          sServiceSubTotal = sBasePrice * q;
        }

        cateringGroupTotal += sServiceSubTotal;
      });

      // Determine final delivery fee based on deliveryFeeOffer
      let finalDeliveryFee = 0;
      const deliveryFee = service.deliveryFee || 0;
      const deliveryFeeOffer = service.deliveryFeeOffer;

      // If total >= deliveryFeeOffer, delivery fee is free for all items in group
      if (deliveryFeeOffer && cateringGroupTotal >= deliveryFeeOffer) {
        finalDeliveryFee = 0;
      } else {
        finalDeliveryFee = deliveryFee;
      }

      // Create service object with calculated base price for calculateSubTotal
      const serviceForCalculation = {
        ...service,
        price: basePrice,
        priceType: "perGuest",
        quantity: quantity,
        guestAmount: quantity,
        // Set delivery fee based on deliveryFeeOffer logic
        deliveryFeeValue: finalDeliveryFee,
      };

      // Calculate subTotal considering newPrice and newPriceType
      let subTotal: number;

      if (service.newPrice && service.newPriceType?.toLowerCase()?.includes("percentage")) {
        // If newPrice is percentage, calculate with percentage logic
        const percentageAmount = (service.newPrice * basePrice) / 100;
        const totalPrice = (basePrice + percentageAmount) * quantity;
        subTotal = totalPrice;
      } else {
        // Use calculateSubTotal function for consistent calculation logic
        subTotal = calculateSubTotal(serviceForCalculation, quantity, quantity);
      }

      // Tạo description chi tiết từ selectedMenuItems
      const selectedItems: string[] = [];

      // Tạo deep copy của service với isSelected flags
      const serviceWithSelection = {
        ...service,
        quantity: quantity,
        guestAmount: quantity,
        price: basePrice, // Keep base price for display
        priceType: "perGuest",
        subTotal: subTotal, // Use calculated subTotal
        description: "",
        selectedMenuItems: selectedMenuItemsForService,
        // Set delivery fee based on deliveryFeeOffer logic
        deliveryFeeValue: finalDeliveryFee,
        additionalFeeValue: calculateAdditionalFeeValue(service, quantity),
        // Clone menuItem và thêm isSelected flags
        menuItem: service.menuItem
          ? (() => {
              const isMenuItemSelected =
                selectedMenuItemsForService[`menuItem-${service.menuItem.id}`] || false;

              return {
                ...service.menuItem,
                isSelected: isMenuItemSelected,
                // Clone subItems và thêm isSelected flags
                subItems: service.menuItem.subItems?.map((subItem: any) => {
                  const isSubItemSelected =
                    selectedMenuItemsForService[
                      `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`
                    ] || false;

                  return {
                    ...subItem,
                    isSelected: isSubItemSelected,
                    // Clone subCateringMenu và thêm isSelected flags cho menuItems
                    subCateringMenu: subItem.subCateringMenu
                      ? {
                          ...subItem.subCateringMenu,
                          menuItems: subItem.subCateringMenu.menuItems?.map((subMenuItem: any) => {
                            const subMenuItemKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
                            const isSubMenuItemSelected =
                              selectedMenuItemsForService[subMenuItemKey] || false;

                            return {
                              ...subMenuItem,
                              isSelected: isSubMenuItemSelected,
                            };
                          }),
                        }
                      : undefined,
                  };
                }),
              };
            })()
          : service.menuItem,
      } as any;

      // Tạo description từ selectedMenuItems
      if (serviceWithSelection.menuItem) {
        if (serviceWithSelection.menuItem.isSelected) {
          selectedItems.push(serviceWithSelection.menuItem.name);
        }

        serviceWithSelection.menuItem.subItems?.forEach((subItem: any) => {
          if (subItem.isSelected) {
            selectedItems.push(subItem.subCateringMenu?.menuName);
          }

          subItem.subCateringMenu?.menuItems?.forEach((subMenuItem: any) => {
            if (subMenuItem.isSelected) {
              selectedItems.push(`${subMenuItem.name}: ${subMenuItem.description}`);
            }
          });
        });
      }

      serviceWithSelection.description = selectedItems.join(", ");

      return serviceWithSelection;
    });

    const addedTotalExtraFee = minimumRequirements.reduce(
      (acc, service) => acc + service.additionalFeeValue,
      0
    );

    const subtotalWithoutExtraFee = calculatedSubTotal - addedTotalExtraFee;

    onAddServices(servicesToAdd, subtotalWithoutExtraFee, addedTotalExtraFee || 0);

    // Clear all isSelected flags after successful update
    clearAllIsSelectedFlags();

    setOpen(false);
  };

  // Function to clear all isSelected flags
  const clearAllIsSelectedFlags = () => {
    // Clear selectedServices and selectedMenuItems state
    setSelectedServices({});
    setSelectedMenuItems({});
  };

  // Helper function to calculate base price without additionalFee
  const calculateBasePriceWithoutAdditionalFee = (
    service: any,
    selectedMenuItemsForService: any
  ) => {
    let totalPrice = 0;

    if (service.menuItem) {
      // Kiểm tra xem service có được select không bằng selectedServices state
      const serviceKey = `${service.id}_${service.menuItem.id || "default"}`;
      const isServiceSelected = !!selectedServices[serviceKey];

      // Kiểm tra xem có subCateringMenu nào được select không
      const hasSelectedSubMenus = service.menuItem.subItems?.some((subItem: any) => {
        const subMenuKey = `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`;
        return selectedMenuItemsForService[subMenuKey];
      });

      // Kiểm tra xem có subMenuItem nào được select không
      const hasSelectedSubMenuItems = service.menuItem.subItems?.some((subItem: any) => {
        return subItem.subCateringMenu?.menuItems?.some((subMenuItem: any) => {
          const subMenuItemKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
          return selectedMenuItemsForService[subMenuItemKey];
        });
      });

      // Kiểm tra xem có bất kỳ selection nào không
      const hasAnySelection = isServiceSelected || hasSelectedSubMenus || hasSelectedSubMenuItems;

      // Nếu có bất kỳ selection nào
      if (hasAnySelection) {
        // BƯỚC 1: Bắt đầu với giá tối thiểu của menuItem (KHÔNG bao gồm submenu limit excess)
        totalPrice = service.menuItem.price || 0;

        // BƯỚC 2: KHÔNG tính giá bổ sung từ subCateringMenu vượt quá limit ở đây
        // Submenu limit excess sẽ được tính trong additional fee
      }
    }

    return totalPrice;
  };

  // Helper function to calculate original base price (without submenu limit excess) for additional fee calculation
  const calculateOriginalBasePrice = (service: any, selectedMenuItemsForService: any) => {
    let totalPrice = 0;

    if (service.menuItem) {
      // Kiểm tra xem service có được select không bằng selectedServices state
      const serviceKey = `${service.id}_${service.menuItem.id || "default"}`;
      const isServiceSelected = !!selectedServices[serviceKey];

      // Kiểm tra xem có subCateringMenu nào được select không
      const hasSelectedSubMenus = service.menuItem.subItems?.some((subItem: any) => {
        const subMenuKey = `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`;
        return selectedMenuItemsForService[subMenuKey];
      });

      // Kiểm tra xem có subMenuItem nào được select không
      const hasSelectedSubMenuItems = service.menuItem.subItems?.some((subItem: any) => {
        return subItem.subCateringMenu?.menuItems?.some((subMenuItem: any) => {
          const subMenuItemKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
          return selectedMenuItemsForService[subMenuItemKey];
        });
      });

      // Kiểm tra xem có bất kỳ selection nào không
      const hasAnySelection = isServiceSelected || hasSelectedSubMenus || hasSelectedSubMenuItems;

      // Nếu có bất kỳ selection nào
      if (hasAnySelection) {
        // BƯỚC 1: Bắt đầu với giá tối thiểu của menuItem (không bao gồm submenu limit excess)
        totalPrice = service.menuItem.price || 0;

        // BƯỚC 2: KHÔNG tính giá bổ sung từ subCateringMenu vượt quá limit cho additional fee
        // Chỉ sử dụng base price gốc
      }
    }

    return totalPrice;
  };

  // Helper function to calculate additionalFee value
  const calculateAdditionalFeeValue = (service: any, quantity: number) => {
    let additionalFee = 0;

    // Calculate regular additionalFee (only if service has additionalFee config)
    if (
      service.additionalFee &&
      service.additionalFee.minQuantity &&
      service.additionalFee.maxQuantity
    ) {
      const { minQuantity, maxQuantity, percentage } = service.additionalFee;

      // Check if quantity is within range
      if (quantity >= minQuantity && quantity <= maxQuantity) {
        // Use original base price (without submenu limit excess) for regular additional fee
        const selectedMenuItemsForService =
          selectedMenuItems[`${service.id}_${service.menuItem?.id || "default"}`] || {};
        const originalBasePrice = calculateOriginalBasePrice(service, selectedMenuItemsForService);

        // Calculate regular additional fee as percentage of original base price
        const regularAdditionalFee = originalBasePrice * quantity * (percentage / 100);
        additionalFee += regularAdditionalFee;
      }
    }

    // Calculate submenu limit excess additional fee
    if (service.menuItem) {
      const selectedMenuItemsForService =
        selectedMenuItems[`${service.id}_${service.menuItem?.id || "default"}`] || {};

      service.menuItem.subItems?.forEach((subItem: any) => {
        const subMenuKey = `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`;
        if (selectedMenuItemsForService[subMenuKey]) {
          const selectedCount =
            subItem.subCateringMenu?.menuItems?.filter((subMenuItem: any) => {
              const subMenuItemKey = `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`;
              return selectedMenuItemsForService[subMenuItemKey];
            }).length || 0;

          const limit = subItem.limitNoOfItems;

          if (selectedCount > limit) {
            // Calculate additional fee for submenu limit excess
            const extraItems = selectedCount - limit;
            const submenuExcessFee = (subItem.subCateringMenu?.price || 0) * extraItems;
            additionalFee += submenuExcessFee;
          }
        }
      });
    }

    return additionalFee;
  };

  // Helper function to update additionalFee for a service
  const updateAdditionalFeeForService = (service: any, quantity: number) => {
    const additionalFeeValue = calculateAdditionalFeeValue(service, quantity);
    return additionalFeeValue;
  };

  // Disable a service if it has a parent and the parent is not selected
  const isServiceDisabled = (service: any) => {
    if (!service || !service.parentId) return false;
    const [parentCateringIdStr, parentMenuItemIdStr] = String(service.parentId).split("_");
    const parentCateringId = parseInt(parentCateringIdStr || "", 10);
    const parentMenuItemId = parseInt(parentMenuItemIdStr || "", 10);

    if (!parentCateringId || !parentMenuItemId) return true;

    const parent = allServices.find(
      (s) => s.id === parentCateringId && (s.menuItem?.id || 0) === parentMenuItemId
    );
    if (!parent) return true;
    const parentKey = `${parent.id}_${parent.menuItem?.id || "default"}`;
    return !selectedServices[parentKey];
  };

  // Initialize selected services with existing added services
  useEffect(() => {
    const initialSelected: {
      [key: string]: { service: ZFabService; quantity: number; guestAmount: number };
    } = {};

    // Auto-select services from addedCateringServices
    addedCateringServices?.forEach((service) => {
      const key = createServiceKey(service);
      const initialQuantity = getInitialQuantity(service);
      initialSelected[key] = {
        service: service,
        // Use appropriate quantity based on fixedNumberGuess
        quantity: service.quantity || initialQuantity,
        guestAmount: service.quantity || initialQuantity,
      };

      // Initialize selectedMenuItems from existing selectedMenuItems
      if ((service as any).selectedMenuItems) {
        setSelectedMenuItems((prev) => ({
          ...prev,
          [key]: (service as any).selectedMenuItems,
        }));
      } else {
        // If no selectedMenuItems, build from service.menuItem structure
        const selectedMenuItemsForService: { [itemId: string]: boolean } = {};

        if (service.menuItem) {
          // Check if main menuItem is selected
          if (service.menuItem.isSelected) {
            selectedMenuItemsForService[`menuItem-${service.menuItem.id}`] = true;
          }

          // Check subItems
          if (service.menuItem.subItems) {
            service.menuItem.subItems.forEach((subItem: any) => {
              if (subItem.isSelected) {
                selectedMenuItemsForService[
                  `subMenu-${service.menuItem.id}-${subItem.subCateringMenu?.id}`
                ] = true;
              }

              // Check subCateringMenu menuItems
              if (subItem.subCateringMenu?.menuItems) {
                subItem.subCateringMenu.menuItems.forEach((subMenuItem: any) => {
                  if (subMenuItem.isSelected) {
                    selectedMenuItemsForService[
                      `subMenuItem-${service.menuItem.id}-${subItem.subCateringMenu?.id}-${subMenuItem.id}`
                    ] = true;
                  }
                });
              }
            });
          }
        }

        // Set selectedMenuItems if we found any selections
        if (Object.keys(selectedMenuItemsForService).length > 0) {
          setSelectedMenuItems((prev) => ({
            ...prev,
            [key]: selectedMenuItemsForService,
          }));
        }
      }
    });

    // Auto-select required services from available services
    availableCateringServices?.forEach((service) => {
      if ((service as any).isRequired && !initialSelected[createServiceKey(service)]) {
        const key = `${service.id}_${service.menuItem?.id || "default"}`;
        const initialQuantity = getInitialQuantity(service);
        initialSelected[key] = {
          service: service,
          quantity: initialQuantity,
          guestAmount: initialQuantity,
        };
      }
    });

    setSelectedServices(initialSelected);
  }, [addedCateringServices, availableCateringServices, open, guestAmount]);

  // Check spending value validity whenever selectedServices or selectedMenuItems change
  useEffect(() => {
    checkSpendingValueValid();
  }, [selectedServices, selectedMenuItems, checkSpendingValueValid]);

  // Update minimum requirements whenever selectedServices or selectedMenuItems change
  useEffect(() => {
    updateMinimumRequirements();
  }, [updateMinimumRequirements]);

  // Calculate calculatedSubTotal whenever selectedServices, selectedMenuItems, or minimumRequirements change
  useEffect(() => {
    let total = 0;
    Object.values(selectedServices).forEach(({ service, quantity }) => {
      const selectedMenuItemsForService = selectedMenuItems[createServiceKey(service)] || {};
      const basePriceWithoutAdditionalFee = calculateBasePriceWithoutAdditionalFee(
        service,
        selectedMenuItemsForService
      );

      // Calculate base total price (without additional fee)
      let totalPrice = 0;
      if (service.newPrice && service.newPriceType?.toLowerCase()?.includes("percentage")) {
        const percentageAmount = (service.newPrice * basePriceWithoutAdditionalFee) / 100;
        totalPrice = (basePriceWithoutAdditionalFee + percentageAmount) * quantity;
      } else if (
        service.eventPrice &&
        service.eventPriceType?.toLowerCase()?.includes("percentage")
      ) {
        const percentageAmount = (service.eventPrice * basePriceWithoutAdditionalFee) / 100;
        totalPrice = (basePriceWithoutAdditionalFee + percentageAmount) * quantity;
      } else if (service.newPrice && service.eventPrice) {
        totalPrice =
          (basePriceWithoutAdditionalFee + (service.newPrice || 0) + (service.eventPrice || 0)) *
          quantity;
      } else if (service.newPrice) {
        totalPrice = (basePriceWithoutAdditionalFee + (service.newPrice || 0)) * quantity;
      } else if (service.eventPrice) {
        totalPrice = (basePriceWithoutAdditionalFee + (service.eventPrice || 0)) * quantity;
      } else {
        totalPrice = basePriceWithoutAdditionalFee * quantity;
      }

      // Calculate additional fee based on totalPrice
      const additionalFee = calculateAdditionalFeeValue(service, quantity);

      // Calculate delivery fee (same logic as buildTotalContext)
      let deliveryFee = 0;
      let isFirstSelectedInGroup = false;
      let currentTotal = 0;

      if (service.deliveryFee && service.deliveryFeeOffer) {
        const currentGroupId = service.id;
        const selectedItemsInGroup = Object.values(selectedServices).filter(
          ({ service: s }) => s.id === currentGroupId
        );
        isFirstSelectedInGroup =
          selectedItemsInGroup.length > 0 &&
          selectedItemsInGroup[0].service.id === service.id &&
          selectedItemsInGroup[0].service.menuItem?.id === service.menuItem?.id;

        if (isFirstSelectedInGroup) {
          selectedItemsInGroup.forEach(({ service: s, quantity: q }) => {
            const selectedMenuItemsForService = selectedMenuItems[createServiceKey(s)] || {};
            const sBasePrice = calculateBasePriceWithoutAdditionalFee(
              s,
              selectedMenuItemsForService
            );
            let sServiceSubTotal = 0;

            if (s.newPrice && s.newPriceType?.toLowerCase()?.includes("percentage")) {
              const percentageAmount = (s.newPrice * sBasePrice) / 100;
              sServiceSubTotal = (sBasePrice + percentageAmount) * q;
            } else if (s.eventPrice && s.eventPriceType?.toLowerCase()?.includes("percentage")) {
              const percentageAmount = (s.eventPrice * sBasePrice) / 100;
              sServiceSubTotal = (sBasePrice + percentageAmount) * q;
            } else if (s.newPrice && s.eventPrice) {
              sServiceSubTotal = (sBasePrice + (s.newPrice || 0) + (s.eventPrice || 0)) * q;
            } else if (s.newPrice) {
              sServiceSubTotal = (sBasePrice + (s.newPrice || 0)) * q;
            } else if (s.eventPrice) {
              sServiceSubTotal = (sBasePrice + (s.eventPrice || 0)) * q;
            } else {
              sServiceSubTotal = sBasePrice * q;
            }

            const sAdditionalFee = calculateAdditionalFeeValue(s, q);
            sServiceSubTotal += sAdditionalFee;
            currentTotal += sServiceSubTotal;
          });

          if (currentTotal >= service.deliveryFeeOffer) {
            deliveryFee = 0;
          } else {
            deliveryFee = service.deliveryFee;
          }
        }
      } else if (service.deliveryFee) {
        deliveryFee = service.deliveryFee;
      }
      const serviceSubTotal = totalPrice + additionalFee + deliveryFee;
      total += serviceSubTotal;
    });

    // Add additional fees from minimum requirements
    minimumRequirements.forEach((requirement) => {
      if (requirement.additionalFeeValue && requirement.additionalFeeValue > 0) {
        total += requirement.additionalFeeValue;
      }
    });

    setCalculatedSubTotal(total);
  }, [selectedServices, selectedMenuItems, minimumRequirements]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col min-w-2/3 gap-2">
        <DialogHeader className="flex flex-row justify-between flex-shrink-0 pb-2">
          <DialogTitle>Add or Update Catering</DialogTitle>
          <DialogClose asChild>
            <Button
              className="max-h-5 w-5 p-0"
              variant="ghost"
              type="button"
              onClick={() => {
                // Clear all isSelected flags when closing dialog
                clearAllIsSelectedFlags();
              }}
            >
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>

        <Table className="flex-1 overflow-auto min-h-0">
          <TableHeader className="bg-off-white uppercase sticky top-0 z-10">
            <TableRow>
              <TableHead className="w-13"></TableHead>
              <TableHead className="w-[100px]">Image</TableHead>
              <TableHead>Menu & Sub Menu Items</TableHead>
              <TableHead className="w-[120px]">Price</TableHead>
              <TableHead className="w-[120px]">Delivery Fee</TableHead>
              <TableHead className="w-[120px]">Additional Fee</TableHead>
              <TableHead className="w-[120px] text-center">Quantity</TableHead>
              <TableHead className="w-[120px]">Total (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {servicesWithBackgroundColor.map((service, index) => {
              const serviceKey = createServiceKey(service);
              const isSelected = !!selectedServices[serviceKey];
              const quantity = selectedServices[serviceKey]?.quantity || 0;

              return (
                <TableRow
                  key={service.id + index.toString()}
                  className={`${service.backgroundColor} ${isServiceDisabled(service) ? "opacity-20" : ""}`}
                >
                  <TableCell className="w-12">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked: boolean) => handleServiceToggle(service, checked)}
                      className="data-[state=checked]:bg-red data-[state=checked]:border-red"
                      disabled={
                        ((service as any).isRequired && isSelected) || isServiceDisabled(service)
                      }
                    />
                  </TableCell>
                  {/* Image Column */}
                  <TableCell>{buildImageContext(service)}</TableCell>
                  {/* Menu Items Column */}
                  <TableCell
                    className={`max-w-[400px] overflow-hidden ${service.parentId ? "pl-12 relative" : ""}`}
                  >
                    {service.parentId ? (
                      <span className="absolute left-4 -top-3 w-4 h-10 border-l-4 border-b-4 border-gray-400 pointer-events-none" />
                    ) : null}
                    {buildMenuItemsContext(service, isSelected)}
                  </TableCell>
                  {/* Price Column */}
                  <TableCell>
                    <PriceColumnContext
                      defaultPrice={service.menuItem?.price || 0}
                      service={service}
                    />
                  </TableCell>
                  {/* Delivery Fee Column */}
                  <TableCell>
                    <Column className="space-y-1">
                      <Row className="items-baseline justify-center gap-1">
                        <Text
                          value={`${(() => {
                            if (!isSelected) return "0";

                            const deliveryFee = service.deliveryFee || 0;
                            const deliveryFeeOffer = service.deliveryFeeOffer;

                            // Find the first selected item in this group
                            const currentGroupId = service.id;
                            const selectedItemsInGroup = Object.values(selectedServices).filter(
                              ({ service: s }) => s.id === currentGroupId
                            );

                            // Check if this is the first selected item in the group
                            const isFirstSelectedInGroup =
                              selectedItemsInGroup.length > 0 &&
                              selectedItemsInGroup[0].service.id === service.id &&
                              selectedItemsInGroup[0].service.menuItem?.id === service.menuItem?.id;

                            if (!isFirstSelectedInGroup) return "0";

                            // Calculate current total for this group only
                            let currentTotal = 0;
                            selectedItemsInGroup.forEach(({ service: s, quantity: q }) => {
                              const selectedMenuItemsForService =
                                selectedMenuItems[createServiceKey(s)] || {};
                              const basePrice = calculateSelectedPrice(
                                s,
                                selectedMenuItemsForService,
                                q
                              );
                              let serviceSubTotal: number;

                              if (
                                s.newPrice &&
                                s.newPriceType?.toLowerCase()?.includes("percentage")
                              ) {
                                const percentageAmount = (s.newPrice * basePrice) / 100;
                                const totalPrice = (basePrice + percentageAmount) * q;
                                serviceSubTotal = totalPrice;
                              } else if (
                                s.eventPrice &&
                                s.eventPriceType?.toLowerCase()?.includes("percentage")
                              ) {
                                const percentageAmount = (s.eventPrice * basePrice) / 100;
                                const totalPrice = (basePrice + percentageAmount) * q;
                                serviceSubTotal = totalPrice;
                              } else if (s.newPrice && s.eventPrice) {
                                const totalPrice =
                                  (basePrice + (s.newPrice || 0) + (s.eventPrice || 0)) * q;
                                serviceSubTotal = totalPrice;
                              } else if (s.newPrice) {
                                const totalPrice = (basePrice + (s.newPrice || 0)) * q;
                                serviceSubTotal = totalPrice;
                              } else if (s.eventPrice) {
                                const totalPrice = (basePrice + (s.eventPrice || 0)) * q;
                                serviceSubTotal = totalPrice;
                              } else {
                                serviceSubTotal = basePrice * q;
                              }

                              currentTotal += serviceSubTotal;
                            });

                            // Check if this service's delivery fee should be free
                            if (deliveryFeeOffer && currentTotal >= deliveryFeeOffer) {
                              return "0";
                            }

                            return deliveryFee.toString();
                          })()}`}
                          className="text-lg"
                        />
                        {(() => {
                          if (!isSelected) return null;

                          const deliveryFeeOffer = service.deliveryFeeOffer;

                          // Find the first selected item in this group
                          const currentGroupId = service.id;
                          const selectedItemsInGroup = Object.values(selectedServices).filter(
                            ({ service: s }) => s.id === currentGroupId
                          );

                          // Check if this is the first selected item in the group
                          const isFirstSelectedInGroup =
                            selectedItemsInGroup.length > 0 &&
                            selectedItemsInGroup[0].service.id === service.id &&
                            selectedItemsInGroup[0].service.menuItem?.id === service.menuItem?.id;

                          if (!isFirstSelectedInGroup) return null;

                          // Calculate current total for this group only
                          let currentTotal = 0;
                          selectedItemsInGroup.forEach(({ service: s, quantity: q }) => {
                            const selectedMenuItemsForService =
                              selectedMenuItems[createServiceKey(s)] || {};
                            const basePrice = calculateSelectedPrice(
                              s,
                              selectedMenuItemsForService,
                              q
                            );
                            let serviceSubTotal: number;

                            if (
                              s.newPrice &&
                              s.newPriceType?.toLowerCase()?.includes("percentage")
                            ) {
                              const percentageAmount = (s.newPrice * basePrice) / 100;
                              const totalPrice = (basePrice + percentageAmount) * q;
                              serviceSubTotal = totalPrice;
                            } else if (
                              s.eventPrice &&
                              s.eventPriceType?.toLowerCase()?.includes("percentage")
                            ) {
                              const percentageAmount = (s.eventPrice * basePrice) / 100;
                              const totalPrice = (basePrice + percentageAmount) * q;
                              serviceSubTotal = totalPrice;
                            } else if (s.newPrice && s.eventPrice) {
                              const totalPrice =
                                (basePrice + (s.newPrice || 0) + (s.eventPrice || 0)) * q;
                              serviceSubTotal = totalPrice;
                            } else if (s.newPrice) {
                              const totalPrice = (basePrice + (s.newPrice || 0)) * q;
                              serviceSubTotal = totalPrice;
                            } else if (s.eventPrice) {
                              const totalPrice = (basePrice + (s.eventPrice || 0)) * q;
                              serviceSubTotal = totalPrice;
                            } else {
                              serviceSubTotal = basePrice * q;
                            }

                            currentTotal += serviceSubTotal;
                          });

                          // Show "(Free)" if delivery fee is 0 and there's a deliveryFeeOffer
                          if (deliveryFeeOffer && currentTotal >= deliveryFeeOffer) {
                            return <Text value="(Free)" className="text-[10px] text-gray-500" />;
                          }

                          return null;
                        })()}
                      </Row>
                      {(() => {
                        if (!isSelected) return null;

                        // Find the first selected item in this group
                        const currentGroupId = service.id;
                        const selectedItemsInGroup = Object.values(selectedServices).filter(
                          ({ service: s }) => s.id === currentGroupId
                        );

                        // Check if this is the first selected item in the group
                        const isFirstSelectedInGroup =
                          selectedItemsInGroup.length > 0 &&
                          selectedItemsInGroup[0].service.id === service.id &&
                          selectedItemsInGroup[0].service.menuItem?.id === service.menuItem?.id;

                        if (!isFirstSelectedInGroup) return null;

                        return service.deliveryFeeOffer ? (
                          <Text
                            value={`Free if total > ${service.deliveryFeeOffer}`}
                            className="text-[10px] text-gray-500"
                          />
                        ) : null;
                      })()}
                    </Column>
                  </TableCell>
                  {/* Additional Fee Column */}
                  <TableCell>
                    <Column className="space-y-1 relative">
                      <Text
                        key={`${serviceKey}-additional-fee`}
                        value={
                          isSelected
                            ? formatTotalPrice(calculateAdditionalFeeValue(service, quantity))
                            : "0"
                        }
                        className="text-lg"
                      />
                      {isSelected &&
                      service.additionalFee?.minQuantity &&
                      service.additionalFee?.maxQuantity ? (
                        <Column className="absolute -bottom-7 left-0 top-8">
                          <Text
                            value={`If ${service.additionalFee?.minQuantity} ≤ quantity ≤ ${service.additionalFee?.maxQuantity}`}
                            className="text-[10px] text-gray-500 break-words"
                          />
                          <Text
                            value={`fee is <strong class="text-red-500">${service.additionalFee?.percentage}%</strong> of base + submenu excess`}
                            className="text-[10px] text-gray-500 break-words whitespace-normal"
                            dangerouslySetInnerHTML={true}
                          />
                        </Column>
                      ) : null}
                    </Column>
                  </TableCell>
                  {/* Quantity Column */}
                  <TableCell>
                    <Column className="items-center justify-center gap-1">
                      <NumberBox
                        value={quantity}
                        onChange={(value: any) => {
                          if (typeof value === "number") {
                            handleQuantityChange(service, value);
                          }
                        }}
                        min={service.minQuantity || 1}
                        max={service.maxQuantity || 99}
                        readOnly={!isSelected || isServiceFixedNumberGuess(service)}
                      />
                      {isServiceFixedNumberGuess(service) && isSelected && (
                        <Text
                          value={`Fixed to Number of Guests`}
                          className="text-[10px] text-gray-500 font-medium"
                        />
                      )}
                      {isSelected && service.minQuantity && quantity < service.minQuantity ? (
                        <Text
                          value={`From <strong class="text-red-500">${service.minQuantity}</strong>`}
                          dangerouslySetInnerHTML={true}
                          className="text-[11px] text-gray-500 font-medium"
                        />
                      ) : null}
                    </Column>
                  </TableCell>
                  {/* Total Column */}
                  <TableCell>
                    <Column className="space-y-1">
                      {isSelected ? (
                        buildTotalContext(
                          service,
                          selectedMenuItems[`${service.id}_${service.menuItem?.id || "default"}`] ||
                            {},
                          quantity
                        )
                      ) : (
                        <Text value="0" className="text-lg text-gray-400" />
                      )}
                      {/* Show warning if total < minSubTotal */}
                      {isSelected &&
                      service.minSubTotal &&
                      calculateSelectedPrice(
                        service,
                        selectedMenuItems[`${service.id}_${service.menuItem?.id || "default"}`] ||
                          {},
                        quantity
                      ) *
                        quantity <
                        service.minSubTotal ? (
                        <Text
                          value={`from <strong class="text-red-500">${service.minSubTotal}</strong> AUD`}
                          dangerouslySetInnerHTML={true}
                          className="text-xs text-red-500 font-medium"
                        />
                      ) : null}
                    </Column>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <DialogFooter className="flex flex-col items-end justify-end gap-2 relative">
          <Row className="gap-2 items-center">
            <Text value={`Subtotal:`} />
            <Text
              value={`AUD ${formatTotalPrice(calculatedSubTotal)}`}
              className="text-xl font-bold text-red"
            />
          </Row>
          {subTotalMinCatering > calculatedSubTotal ? (
            <Row className="items-center gap-1 text-red-700 -mt-2">
              <AlertTriangle className="w-4 h-4" />
              <Text
                value={`From <strong class="text-red-500">${subTotalMinCatering}</strong>`}
                dangerouslySetInnerHTML={true}
                className="text-sm"
              />
            </Row>
          ) : null}
          <Row className="gap-2">
            <DialogClose asChild>
              <Button
                variant="secondary"
                onClick={() => {
                  // Clear all isSelected flags when canceling
                  clearAllIsSelectedFlags();
                }}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handleSubmit}
              className="bg-red text-white hover:bg-red/90"
              disabled={
                minimumRequirements.some((requirement) => requirement.isSubmitDisabled) ||
                !isSpendingValueValid ||
                calculatedSubTotal < subTotalMinCatering
              }
            >
              Update
            </Button>
          </Row>
          {/* List minimum menu with quantity */}
          {minimumRequirements.length > 0 && (
            <Row className="absolute left-0 top-0 w-2/3 bg-gray-100 p-2 rounded-md">
              <Column className="space-y-1">
                <Text value="Minimum Requirements:" className="text-sm font-medium text-gray-700" />
                {minimumRequirements.map((requirement, index) => (
                  <Text
                    key={index}
                    className="text-xs text-red"
                    dangerouslySetInnerHTML={true}
                    value={`• ${requirement.errorMessage}`}
                  />
                ))}
              </Column>
            </Row>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
