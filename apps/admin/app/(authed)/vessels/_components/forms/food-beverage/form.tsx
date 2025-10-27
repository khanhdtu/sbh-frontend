import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import {
  CreateFoodAndBeverage,
  UpdateFoodAndBeverage,
  foodAndBeverageFormSchema,
  updateFoodAndBeverageSchema,
} from "@admin/server/api/schemas/vessel/food-and-beverage";
import { zodResolver } from "@hookform/resolvers/zod";
import { PartialCateringMenu } from "@workspace/schemas/catering-menu";
import { FoodAndBeverage } from "@workspace/schemas/food-and-beverage";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { Plus, UtensilsCrossed } from "lucide-react";
import { useRouter } from "next/navigation";
import { ComponentType, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { useVesselForm } from "../../../_hooks/vessel-form";
import { BeverageAvailabilityDialog } from "./beverage/dialog-beverage-availability";
import { BeverageMenuDialog } from "./beverage/dialog-menu-item";
import { BeverageAvailabilityTable } from "./beverage/table-beverage-availability";
import { BeveragePriceTable } from "./beverage/table-beverage-price";
import { MenuItemBeverageTable } from "./beverage/table-menu-item";
import { CateringAvailabilityDialog } from "./catering/dialog-catering-availability";
import { CateringMenuDialog } from "./catering/dialog-menu-item";
import { CateringAvailabilityTable } from "./catering/table-catering-availability";
import { CateringPriceTable } from "./catering/table-catering-price";
import { MenuItemCateringTable } from "./catering/table-menu-item";

type Props = {
  isActivated: boolean;
};

function VesselFoodBeverageForm({ isActivated }: Props) {
  const router = useRouter();
  const { mode, vessel, patchVessel, submit } = useVesselForm();
  const foodAndBeverageDefault = vessel?.foodAndBeverages;
  const [shouldSubmit, setShouldSubmit] = useState(false);

  const readOnly = !isActivated;

  useEffect(() => {
    if (!foodAndBeverageDefault) return;

    setVesselFoodAndBeverageState({
      cateringServicesAvailable: foodAndBeverageDefault.cateringServicesAvailable || false,
      byoCateringAllowed: foodAndBeverageDefault.byoCateringAllowed || false,
      cateringMenus:
        Array.isArray((foodAndBeverageDefault as any)?.cateringMenus) &&
        foodAndBeverageDefault.cateringMenus.length > 0
          ? (foodAndBeverageDefault as any).cateringMenus.map((item: any) => {
              const menu = item.cateringMenu ?? item;
              return {
                id: item.id ?? menu.id,
                cateringMenu: {
                  id: menu.id,
                  documentId: menu.documentId,
                  menuName: menu.menuName,
                  menuStatus: menu.menuStatus,
                  pricingModel: menu.pricingModel,
                  chefRequired: menu.chefRequired,
                  requireOneChef: menu.requireOneChef,
                  requireTwoChef: menu.requireTwoChef,
                  menuItems: menu.menuItems ?? [],
                  chefPrice: menu.chefPrice ?? [],
                },
              };
            })
          : [],
      cateringRequiresPreLoad: foodAndBeverageDefault.cateringRequiresPreLoad || false,
      minimumSpendCatering: (vessel as any)?.minimumSpendCatering ?? 0,
      cateringAvailability: Array.isArray(foodAndBeverageDefault.cateringAvailability)
        ? (
            foodAndBeverageDefault.cateringAvailability as {
              id: number;
              days: string | string[];
              months: string | string[];
              min: number;
              max: number;
              price: number;
              description: string;
              priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
            }[]
          ).map((item) => ({
            ...item,
            days: typeof item.days === "string" ? item.days.split(",") : item.days,
            months: typeof item.months === "string" ? item.months.split(",") : item.months,
          }))
        : [],
      beveragePackagesAvailable: foodAndBeverageDefault.beveragePackagesAvailable || false,
      byoBeveragesAllowed: foodAndBeverageDefault.byoBeveragesAllowed || false,
      beverageMenus:
        Array.isArray((foodAndBeverageDefault as any)?.beverageMenus) &&
        foodAndBeverageDefault.beverageMenus.length > 0
          ? (foodAndBeverageDefault as any).beverageMenus.map((item: any) => ({
              id: item.beverageMenu ? item.beverageMenu.id : item.id,
              menuName: item.beverageMenu ? item.beverageMenu.menuName : item.menuName,
              menuItems: item.beverageMenu ? item.beverageMenu.menuItems : item.menuItems,
            }))
          : [],
      beverageRequiresPreLoad: foodAndBeverageDefault.beverageRequiresPreLoad || false,
      beverageAvailability: Array.isArray(foodAndBeverageDefault.beverageAvailability)
        ? (
            foodAndBeverageDefault.beverageAvailability as {
              id: number;
              days: string | string[];
              months: string | string[];
              min: number;
              max: number;
              price: number;
              description: string;
              priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
            }[]
          ).map((item) => ({
            ...item,
            days: typeof item.days === "string" ? item.days.split(",") : item.days,
            months: typeof item.months === "string" ? item.months.split(",") : item.months,
          }))
        : [],
    });
    setFoodAndBeverage({
      id: 0,
      documentId: "",
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: new Date(),
      cateringServicesAvailable: foodAndBeverageDefault.cateringServicesAvailable || false,
      byoCateringAllowed: foodAndBeverageDefault.byoCateringAllowed || false,
      minimumSpendCatering: (vessel as any)?.minimumSpendCatering ?? false,
      cateringMenus:
        Array.isArray((foodAndBeverageDefault as any)?.cateringMenus) &&
        foodAndBeverageDefault.cateringMenus.length > 0
          ? (foodAndBeverageDefault as any).cateringMenus.map((item: any) => {
              const menu = item.cateringMenu ?? item;

              return {
                id: item.id ?? menu.id,
                cateringMenu: {
                  id: menu.id,
                  documentId: menu.documentId,
                  menuName: menu.menuName,
                  menuStatus: menu.menuStatus,
                  pricingModel: menu.pricingModel,
                  chefRequired: menu.chefRequired,
                  requireOneChef: menu.requireOneChef,
                  requireTwoChef: menu.requireTwoChef,
                  menuItems: menu.menuItems ?? [],
                  chefPrice: menu.chefPrice ?? [],
                },
              };
            })
          : [],
      cateringRequiresPreLoad: foodAndBeverageDefault.cateringRequiresPreLoad || false,
      cateringAvailability: Array.isArray(foodAndBeverageDefault.cateringAvailability)
        ? (
            foodAndBeverageDefault.cateringAvailability as {
              id: number;
              days: string | string[];
              months: string | string[];
              min: number;
              max: number;
              price: number;
              description: string;
              priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
              startTime: number | undefined;
              endTime: number | undefined;
            }[]
          ).map((item) => ({
            ...item,
            days: typeof item.days === "string" ? item.days.split(",") : item.days,
            months: typeof item.months === "string" ? item.months.split(",") : item.months,
          }))
        : [],
      beveragePackagesAvailable: foodAndBeverageDefault.beveragePackagesAvailable || false,
      byoBeveragesAllowed: foodAndBeverageDefault.byoBeveragesAllowed || false,
      beverageMenus:
        Array.isArray((foodAndBeverageDefault as any)?.beverageMenus) &&
        foodAndBeverageDefault.beverageMenus.length > 0
          ? (foodAndBeverageDefault as any).beverageMenus.map((item: any) => ({
              id: item.beverageMenu ? item.beverageMenu.id : item.id,
              menuName: item.beverageMenu ? item.beverageMenu.menuName : item.menuName,
              menuItems: item.beverageMenu ? item.beverageMenu.menuItems : item.menuItems,
            }))
          : [],
      beverageRequiresPreLoad: foodAndBeverageDefault.beverageRequiresPreLoad || false,
      beverageAvailability: Array.isArray(foodAndBeverageDefault.beverageAvailability)
        ? (
            foodAndBeverageDefault.beverageAvailability as {
              id: number;
              days: string | string[];
              months: string | string[];
              min: number;
              max: number;
              price: number;
              description: string;
              priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
              startTime: number | undefined;
              endTime: number | undefined;
            }[]
          ).map((item) => ({
            ...item,
            days: typeof item.days === "string" ? item.days.split(",") : item.days,
            months: typeof item.months === "string" ? item.months.split(",") : item.months,
          }))
        : [],
    });

    //set default value
    if (
      Array.isArray((foodAndBeverageDefault as any)?.cateringMenus) &&
      foodAndBeverageDefault.cateringMenus.length > 0
    ) {
      const mappedMenus: CateringMenuItem[] = (foodAndBeverageDefault as any).cateringMenus.map(
        (item: any) => {
          const menu = item.cateringMenu ?? item;

          return {
            id: item.id ?? menu.id,
            cateringMenu: {
              id: menu.id,
              documentId: menu.documentId,
              menuName: menu.menuName,
              menuStatus: menu.menuStatus,
              pricingModel: menu.pricingModel,
              chefRequired: menu.chefRequired,
              requireOneChef: menu.requireOneChef,
              requireTwoChef: menu.requireTwoChef,
              menuItems: menu.menuItems ?? [],
              chefPrice: menu.chefPrice ?? [],
            },
          };
        }
      );

      setCateringMenus(mappedMenus);
    }

    const mappedCateringAvailability = Array.isArray(foodAndBeverageDefault.cateringAvailability)
      ? (
          foodAndBeverageDefault.cateringAvailability as {
            id: number;
            days: string | string[];
            months: string | string[];
            min: number;
            max: number;
            price: number;
            description: string;
            priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
            startTime: number | undefined;
            endTime: number | undefined;
          }[]
        ).map((item) => ({
          ...item,
          days: typeof item.days === "string" ? item.days.split(",") : item.days,
          months: typeof item.months === "string" ? item.months.split(",") : item.months,
        }))
      : [];
    setCateringAvailability(mappedCateringAvailability);

    if (
      Array.isArray((foodAndBeverageDefault as any)?.beverageMenus) &&
      foodAndBeverageDefault.beverageMenus.length > 0
    ) {
      const mappedMenus: BeverageMenu[] = (foodAndBeverageDefault as any).beverageMenus.map(
        (item: any) => {
          return {
            id: item.beverageMenu ? item.beverageMenu.id : item.id,
            menuName: item.beverageMenu ? item.beverageMenu.menuName : item.menuName,
            menuItems: item.beverageMenu ? item.beverageMenu.menuItems : item.menuItems,
          };
        }
      );

      setBeverageMenus(mappedMenus);
    }

    const mappedBeverageAvailability = Array.isArray(foodAndBeverageDefault.beverageAvailability)
      ? (
          foodAndBeverageDefault.beverageAvailability as {
            id: number;
            days: string | string[];
            months: string | string[];
            min: number;
            max: number;
            price: number;
            description: string;
            priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
            startTime: number | undefined;
            endTime: number | undefined;
          }[]
        ).map((item) => ({
          ...item,
          days: typeof item.days === "string" ? item.days.split(",") : item.days,
          months: typeof item.months === "string" ? item.months.split(",") : item.months,
        }))
      : [];
    setBeverageAvailability(mappedBeverageAvailability);
  }, []);

  // useEffect(() => {
  //   if (mode !== "update") return;
  //   if (!foodAndBeverageDefault?.beverageMenus) return;

  //   const normalizedBeverageMenus = foodAndBeverageDefault.beverageMenus.map((item: any) => {
  //     if (item.beverageMenu) {
  //       return {
  //         id: item.beverageMenu.id,
  //         menuName: item.beverageMenu.menuName,
  //       };
  //     }
  //     return item;
  //   });

  //   const vesselFoodAndBeverage = {
  //     ...foodAndBeverageDefault,
  //     beverageMenus: normalizedBeverageMenus,
  //   };

  //   patchVessel({ foodAndBeverages: vesselFoodAndBeverage });
  // }, [mode]);

  // catering menu
  const [openCreateDialogCatering, setOpenCreateDialogCatering] = useState(false);
  type CateringMenuItem = {
    id: number;
    cateringMenu: PartialCateringMenu;
  };
  const [cateringMenus, setCateringMenus] = useState<CateringMenuItem[]>([]);
  const handleDeleteCateringMenu = (indexToDelete: number) => {
    setFoodAndBeverage((prev) => {
      const updatedMenus = [...prev.cateringMenus];
      updatedMenus.splice(indexToDelete, 1);

      setCateringMenus(updatedMenus);

      const updated = { ...prev, cateringMenus: updatedMenus };
      patchVessel({
        foodAndBeverages: {
          ...updated,
          cateringMenus: updatedMenus.map((item: any) => item.cateringMenu?.id ?? item.id),
        },
      });
      return updated;
    });
  };

  //catering availability
  const [openCateringAvailability, setOpenCateringAvailability] = useState(false);
  const [editingIndexCateringAvailability, setEditingIndexCateringAvailability] = useState<
    number | null
  >(null);
  type CateringAvailability = {
    id: number;
    min: number;
    max: number;
    days: string[];
    months: string[];
    price: number;
    description: string;
    priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
    startTime?: number | undefined;
    endTime?: number | undefined;
  };
  const [cateringAvailability, setCateringAvailability] = useState<CateringAvailability[]>([]);
  const handleDeleteCateringAvailability = (index: number) => {
    setFoodAndBeverage((prev) => {
      const updatedCateringAvailability = prev.cateringAvailability.filter((_, i) => i !== index);
      setCateringAvailability(updatedCateringAvailability);

      const updated = { ...prev, cateringAvailability: updatedCateringAvailability };
      patchVessel({ foodAndBeverages: updated });
      return {
        ...prev,
        cateringAvailability: updatedCateringAvailability,
      };
    });
  };

  //Beverage menu
  const [openCreateDialogBeverage, setOpenCreateDialogBeverage] = useState(false);
  type BeverageItem = {
    id: number;
    name: string;
    description: string;
    price: number;
  };
  type BeverageMenu = {
    id: number;
    menuName: string;
    menuItems: BeverageItem[];
  };
  const [beverageMenus, setBeverageMenus] = useState<BeverageMenu[]>([]);
  const handleDeleteBeverageMenu = (indexToDelete: number) => {
    setFoodAndBeverage((prev) => {
      const updatedMenus = [...prev.beverageMenus];
      updatedMenus.splice(indexToDelete, 1);

      setBeverageMenus(
        updatedMenus.map((item: any) => ({
          id: item.beverageMenu?.id ?? item.id,
          menuName: item.beverageMenu?.menuName ?? item.menuName,
          menuItems: item.beverageMenu?.menuItems ?? item.menuItems,
        }))
      );

      const updated = { ...prev, beverageMenus: updatedMenus };
      patchVessel({
        foodAndBeverages: {
          ...updated,
          beverageMenus: updatedMenus.map((item: any) => item.beverageMenu?.id ?? item.id),
        },
      });

      patchVessel({ foodAndBeverages: updated });
      return updated;
    });
  };

  // beverage availability
  const [openBeverageAvailability, setOpenBeverageAvailability] = useState(false);
  const [editingIndexBeverageAvailability, setEditingIndexBeverageAvailability] = useState<
    number | null
  >(null);
  type BeverageAvailability = {
    id: number;
    min: number;
    max: number;
    days: string[];
    months: string[];
    price: number;
    description: string;
    priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
    startTime?: number | undefined;
    endTime?: number | undefined;
  };
  const [beverageAvailability, setBeverageAvailability] = useState<BeverageAvailability[]>([]);
  const handleDeleteBeverageAvailability = (index: number) => {
    setFoodAndBeverage((prev) => {
      const updatedBeverageAvailability = prev.beverageAvailability.filter((_, i) => i !== index);
      setBeverageAvailability(updatedBeverageAvailability);

      const updated = { ...prev, beverageAvailability: updatedBeverageAvailability };

      patchVessel({ foodAndBeverages: updated });
      return {
        ...prev,
        beverageAvailability: updatedBeverageAvailability,
      };
    });
  };

  const [foodAndBeverage, setFoodAndBeverage] = useState<FoodAndBeverage>({
    id: 0,
    documentId: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    publishedAt: new Date(),
    cateringServicesAvailable: false,
    byoCateringAllowed: false,
    minimumSpendCatering: 0,
    cateringMenus: [],
    cateringRequiresPreLoad: false,
    cateringAvailability: [] as CateringAvailability[],
    beveragePackagesAvailable: false,
    byoBeveragesAllowed: false,
    beverageMenus: [] as BeverageMenu[],
    beverageRequiresPreLoad: false,
    beverageAvailability: [] as BeverageAvailability[],
  });

  const form = useForm<CreateFoodAndBeverage | UpdateFoodAndBeverage>({
    resolver: zodResolver(
      mode === "create" ? foodAndBeverageFormSchema : updateFoodAndBeverageSchema
    ),
    defaultValues: {
      ...foodAndBeverageDefault,
      cateringServicesAvailable: foodAndBeverageDefault?.cateringServicesAvailable ?? false,
      byoCateringAllowed: foodAndBeverageDefault?.byoCateringAllowed ?? false,
      cateringRequiresPreLoad: foodAndBeverageDefault?.cateringRequiresPreLoad ?? false,
      beveragePackagesAvailable: foodAndBeverageDefault?.beveragePackagesAvailable ?? false,
      byoBeveragesAllowed: foodAndBeverageDefault?.byoBeveragesAllowed ?? false,
      beverageRequiresPreLoad: foodAndBeverageDefault?.beverageRequiresPreLoad ?? false,
      cateringMenus: foodAndBeverage.cateringMenus || cateringMenus,
      cateringAvailability: foodAndBeverage.cateringAvailability || cateringAvailability,
      beverageMenus: (foodAndBeverage.beverageMenus ?? beverageMenus).map((item: any) => {
        if ("beverageMenu" in item && item.beverageMenu) {
          return {
            id: item.beverageMenu.id,
            menuName: item.beverageMenu.menuName,
          };
        }
        return item;
      }),
      beverageAvailability: foodAndBeverage.beverageAvailability || beverageAvailability,
      minimumSpendCatering: (vessel as any)?.minimumSpendCatering ?? 0,
    },
  });

  const [vesselFoodAndBeverageState, setVesselFoodAndBeverageState] = useState({
    cateringServicesAvailable: false,
    byoCateringAllowed: false,
    cateringRequiresPreLoad: false,
    minimumSpendCatering: 0,
    cateringMenus: cateringMenus,
    cateringAvailability: cateringAvailability.map((item) => ({
      id: item.id,
      days: item.days,
      months: item.months,
      min: item.min,
      max: item.max,
      price: item.price,
      description: item.description,
      priceType: item.priceType,
    })),
    beveragePackagesAvailable: false,
    byoBeveragesAllowed: false,
    beverageMenus: beverageMenus.map((menu) => ({
      id: menu.id,
      menuName: menu.menuName,
      menuItems: menu.menuItems,
    })),
    beverageRequiresPreLoad: false,
    beverageAvailability: beverageAvailability.map((item) => ({
      id: item.id,
      days: item.days,
      months: item.months,
      min: item.min,
      max: item.max,
      price: item.price,
      description: item.description,
      priceType: item.priceType,
    })),
  });

  const submitTypeRef = useRef<"draft" | "vessel">("vessel");

  const [isLoading, setLoading] = useState(false);

  const onSubmit = (values: CreateFoodAndBeverage | UpdateFoodAndBeverage) => {
    const normalizeArray = (value: unknown): string[] => {
      if (Array.isArray(value)) return value;
      if (typeof value === "string") {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    };

    const vesselFoodAndBeverage = {
      cateringServicesAvailable: values.cateringServicesAvailable ?? false,
      byoCateringAllowed: values.byoCateringAllowed ?? false,
      cateringRequiresPreLoad: values.cateringRequiresPreLoad ?? false,
      minimumSpendCatering: values.minimumSpendCatering ?? 0,
      cateringMenus: cateringMenus,
      cateringAvailability: cateringAvailability.map((item) => ({
        id: item.id,
        days: normalizeArray(item.days),
        months: normalizeArray(item.months),
        min: item.min,
        max: item.max,
        price: item.price,
        description: item.description,
        priceType: item.priceType,
        startTime: item.startTime,
        endTime: item.endTime,
      })),

      beveragePackagesAvailable: values.beveragePackagesAvailable ?? false,
      byoBeveragesAllowed: values.byoBeveragesAllowed ?? false,

      beverageMenus: beverageMenus.map((menu) => ({
        id: menu.id,
        menuName: menu.menuName ?? "",
        menuItems: menu.menuItems ?? [],
      })),

      beverageRequiresPreLoad: values.beverageRequiresPreLoad ?? false,

      beverageAvailability: beverageAvailability.map((item) => ({
        id: item.id,
        days: normalizeArray(item.days),
        months: normalizeArray(item.months),
        min: item.min,
        max: item.max,
        price: item.price,
        description: item.description,
        priceType: item.priceType,
        startTime: item.startTime,
        endTime: item.endTime,
      })),
    };
    console.log("vesselFoodAndBeverage", vesselFoodAndBeverage);
    setVesselFoodAndBeverageState(vesselFoodAndBeverage);

    patchVessel({ foodAndBeverages: vesselFoodAndBeverage as any });

    setShouldSubmit(true);
  };

  console.log("error", form.formState.errors);

  useEffect(() => {
    if (shouldSubmit) {
      submit(submitTypeRef.current);
      setLoading(true);
      setShouldSubmit(false);
    }
  }, [shouldSubmit]);

  return (
    <>
      {isLoading && <LoadingOverlay fullScreen size="lg" />}
      {/* catering */}
      <CateringMenuDialog
        open={openCreateDialogCatering}
        onOpenChange={setOpenCreateDialogCatering}
        defaultSelected={
          foodAndBeverage.cateringMenus && foodAndBeverage.cateringMenus.length > 0
            ? foodAndBeverage.cateringMenus
            : (foodAndBeverageDefault?.cateringMenus ?? [])
        }
        onSubmit={(selectedMenus) => {
          const normalizedMenus = selectedMenus.map((menu: any) => ({
            ...menu,
            cateringMenu: {
              ...menu.cateringMenu,
              menuItems: (menu.cateringMenu.menuItems ?? []).map((mi: any) => ({
                ...mi,
                minimumQtyValue:
                  mi.minimumQtyValue !== undefined && mi.minimumQtyValue !== null
                    ? String(mi.minimumQtyValue)
                    : "",
                spendingRuleValue:
                  mi.spendingRuleValue !== undefined && mi.spendingRuleValue !== null
                    ? String(mi.minimumQtyValue)
                    : "",
                days: mi.days == null ? [] : mi.days.split(","),
                months: mi.months == null ? [] : mi.months.split(","),
                type: mi.type ?? "MINIMUM_QTY",
                applicableTime: mi.applicableTime ?? false,
                fixedNumberGuess: mi.fixedNumberGuess ?? false,
              })),
            },
          }));

          console.log("normalizedMenus", normalizedMenus);

          setVesselFoodAndBeverageState((prev) => ({
            ...prev,
            cateringMenus: normalizedMenus,
          }));

          setFoodAndBeverage((prev) => {
            const updated = {
              ...prev,
              cateringMenus: normalizedMenus as any,
            };

            const vesselFoodAndBeverage = {
              ...updated,
            };
            patchVessel({ foodAndBeverages: vesselFoodAndBeverage });
            return updated;
          });
          setCateringMenus(normalizedMenus);
        }}
      />
      <CateringAvailabilityDialog
        open={openCateringAvailability}
        onOpenChange={(open) => {
          if (!open) setEditingIndexCateringAvailability(null);
          setOpenCateringAvailability(open);
        }}
        defaultSelected={
          editingIndexCateringAvailability !== null
            ? [
                {
                  ...foodAndBeverage.cateringAvailability[editingIndexCateringAvailability],
                  startTime:
                    foodAndBeverage.cateringAvailability[editingIndexCateringAvailability]
                      ?.startTime,
                  endTime:
                    foodAndBeverage.cateringAvailability[editingIndexCateringAvailability]?.endTime,
                },
              ]
            : []
        }
        onSubmit={(selectedMenus) => {
          setFoodAndBeverage((prev) => {
            const currentAvailability = Array.isArray(prev.cateringAvailability)
              ? [...prev.cateringAvailability]
              : [];

            if (editingIndexCateringAvailability !== null && selectedMenus.length > 0) {
              currentAvailability[editingIndexCateringAvailability] = selectedMenus[0]; // replace row
            } else {
              currentAvailability.push(...selectedMenus); // new entries
            }

            setVesselFoodAndBeverageState((prevState) => ({
              ...prevState,
              cateringAvailability: currentAvailability,
            }));

            const updatedVessel = {
              ...prev,
              cateringAvailability: currentAvailability,
            };
            setCateringAvailability(currentAvailability);
            patchVessel({ foodAndBeverages: updatedVessel });

            return {
              ...prev,
              cateringAvailability: currentAvailability,
            };
          });
          setEditingIndexCateringAvailability(null);
          setOpenCateringAvailability(false);
        }}
      />

      {/* beverage */}
      <BeverageMenuDialog
        open={openCreateDialogBeverage}
        onOpenChange={setOpenCreateDialogBeverage}
        defaultSelected={
          foodAndBeverage.beverageMenus && foodAndBeverage.beverageMenus.length > 0
            ? foodAndBeverage.beverageMenus
            : (foodAndBeverageDefault?.beverageMenus ?? [])
        }
        onSubmit={(selectedMenus) => {
          setVesselFoodAndBeverageState((prev) => ({
            ...prev,
            beverageMenus: selectedMenus,
          }));
          setFoodAndBeverage((prev) => {
            const updated = {
              ...prev,
              beverageMenus: selectedMenus,
            };

            const vesselFoodAndBeverage = {
              ...updated,
            };

            patchVessel({ foodAndBeverages: vesselFoodAndBeverage });
            return updated;
          });
          setBeverageMenus(selectedMenus);
        }}
      />
      <BeverageAvailabilityDialog
        open={openBeverageAvailability}
        onOpenChange={(open) => {
          if (!open) setEditingIndexBeverageAvailability(null);
          setOpenBeverageAvailability(open);
        }}
        defaultSelected={
          editingIndexBeverageAvailability !== null
            ? [
                {
                  ...foodAndBeverage.beverageAvailability[editingIndexBeverageAvailability],
                  startTime:
                    foodAndBeverage.beverageAvailability[editingIndexBeverageAvailability]
                      ?.startTime,
                  endTime:
                    foodAndBeverage.beverageAvailability[editingIndexBeverageAvailability]?.endTime,
                },
              ]
            : []
        }
        onSubmit={(selectedMenus) => {
          setFoodAndBeverage((prev) => {
            const updated = [...prev.beverageAvailability];
            if (editingIndexBeverageAvailability !== null && selectedMenus.length > 0) {
              updated[editingIndexBeverageAvailability] = selectedMenus[0]; // replace row
            } else {
              updated.push(...selectedMenus); // new entries
            }

            const updatedVessel = {
              ...prev,
              beverageAvailability: updated,
            };

            setVesselFoodAndBeverageState((prevState) => ({
              ...prevState,
              beverageAvailability: updated,
            }));

            setBeverageAvailability(updated);
            patchVessel({ foodAndBeverages: updatedVessel });
            return {
              ...prev,
              beverageAvailability: updated,
            };
          });
          setEditingIndexBeverageAvailability(null);
          setOpenBeverageAvailability(false);
        }}
      />

      <Form {...form}>
        <form className="flex flex-col gap-10" onSubmit={form.handleSubmit(onSubmit)}>
          <FormHeader icon={<UtensilsCrossed />} title="Catering" />
          <div className="grid-form !grid-cols-1">
            <FormField
              control={form.control}
              name="cateringServicesAvailable"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      disabled={readOnly}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                        patchVessel({
                          foodAndBeverages: {
                            ...(vesselFoodAndBeverageState as any),
                            cateringServicesAvailable: value,
                          },
                        });
                        setVesselFoodAndBeverageState((prev) => ({
                          ...prev,
                          cateringServicesAvailable: value,
                        }));
                        setFoodAndBeverage((prev) => ({
                          ...prev,
                          cateringServicesAvailable: value,
                        }));
                      }}
                      className="h-5 w-5"
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    Catering Services Available?
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="byoCateringAllowed"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      disabled={readOnly}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                        patchVessel({
                          foodAndBeverages: {
                            ...(vesselFoodAndBeverageState as any),
                            byoCateringAllowed: value,
                          },
                        });
                        setVesselFoodAndBeverageState((prev) => ({
                          ...prev,
                          byoCateringAllowed: value,
                        }));
                        setFoodAndBeverage((prev) => ({
                          ...prev,
                          byoCateringAllowed: value,
                        }));
                      }}
                      className="h-5 w-5"
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    BYO Catering Allowed?
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="minimumSpendCatering"
              render={({ field }) => (
                <FormItem className="flex gap-12">
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    Minimum Spend Catering
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Minimum Spend Catering"
                      min={0}
                      step="any"
                      readOnly={readOnly}
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* table menu catering */}
          {foodAndBeverage.cateringServicesAvailable && (
            <>
              <div className="flex justify-between">
                <h5 className="text-xl text-black">Catering Menu(s)</h5>
                {!readOnly && (
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setOpenCreateDialogCatering(true);
                    }}
                  >
                    <Plus /> Add Menu
                  </Button>
                )}
              </div>
              {/* table items */}
              <MenuItemCateringTable
                menuItems={
                  foodAndBeverage.cateringMenus && foodAndBeverage.cateringMenus.length > 0
                    ? foodAndBeverage.cateringMenus
                    : (foodAndBeverageDefault?.cateringMenus ?? [])
                }
                onEdit={() => setOpenCreateDialogCatering(true)}
                onDelete={handleDeleteCateringMenu}
                readOnly={readOnly}
              />
            </>
          )}
          {/* BYO catering Rules */}

          {foodAndBeverage.byoCateringAllowed && (
            <>
              <div className="">
                <h5 className="text-xl text-black mb-6">BYO Catering Rules(s)</h5>
                <FormField
                  control={form.control}
                  name="cateringRequiresPreLoad"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(val) => {
                            const value = val === true;
                            field.onChange(value);
                            patchVessel({
                              foodAndBeverages: {
                                ...(vesselFoodAndBeverageState as any),
                                cateringRequiresPreLoad: value,
                              },
                            });
                            setVesselFoodAndBeverageState((prev) => ({
                              ...prev,
                              cateringRequiresPreLoad: value,
                            }));
                            setFoodAndBeverage((prev) => ({
                              ...prev,
                              cateringRequiresPreLoad: value,
                            }));
                          }}
                          className="h-5 w-5"
                          disabled={readOnly}
                        />
                      </FormControl>
                      <FormLabel className="text-input-text-filled text-base font-normal">
                        Requires Pre-load
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-between">
                <h5 className="text-xl text-black">Availability</h5>
                {!readOnly && (
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setEditingIndexCateringAvailability(null);
                      setOpenCateringAvailability(true);
                    }}
                  >
                    <Plus /> Add Availability
                  </Button>
                )}
              </div>
              {/* table catering */}
              <CateringAvailabilityTable
                cateringAvailability={
                  foodAndBeverage.cateringAvailability &&
                  foodAndBeverage.cateringAvailability.length > 0
                    ? foodAndBeverage.cateringAvailability
                    : []
                }
                onEdit={(index) => {
                  setEditingIndexCateringAvailability(index);
                  setOpenCateringAvailability(true);
                }}
                onDelete={handleDeleteCateringAvailability}
                readOnly={readOnly}
              />

              {/* Price */}
              <div className="">
                <div className="flex justify-between">
                  <h5 className="text-xl text-black">Price</h5>
                  {/* {!readOnly && (
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        setEditingIndexCateringAvailability(null);
                        setOpenCateringAvailability(true);
                      }}
                    >
                      <Plus /> Add price
                    </Button>
                  )} */}
                </div>
              </div>
              {/* table catering price */}
              <CateringPriceTable
                CateringPrice={
                  foodAndBeverage.cateringAvailability &&
                  foodAndBeverage.cateringAvailability.length > 0
                    ? foodAndBeverage.cateringAvailability
                    : []
                }
                onEdit={(index) => {
                  setEditingIndexCateringAvailability(index);
                  setOpenCateringAvailability(true);
                }}
                onDelete={handleDeleteCateringAvailability}
                readOnly={readOnly}
              />
            </>
          )}
          {/* beverage */}

          <FormHeader icon={<UtensilsCrossed />} title="Beverages" />
          <div className="grid-form !grid-cols-1">
            <FormField
              control={form.control}
              name="beveragePackagesAvailable"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                        patchVessel({
                          foodAndBeverages: {
                            ...(vesselFoodAndBeverageState as any),
                            beveragePackagesAvailable: value,
                          },
                        });
                        setVesselFoodAndBeverageState((prev) => ({
                          ...prev,
                          beveragePackagesAvailable: value,
                        }));
                        setFoodAndBeverage((prev) => ({
                          ...prev,
                          beveragePackagesAvailable: value,
                        }));
                      }}
                      className="h-5 w-5"
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    Beverage Package(s) Available?
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="byoBeveragesAllowed"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                        patchVessel({
                          foodAndBeverages: {
                            ...(vesselFoodAndBeverageState as any),
                            byoBeveragesAllowed: value,
                          },
                        });
                        setVesselFoodAndBeverageState((prev) => ({
                          ...prev,
                          byoBeveragesAllowed: value,
                        }));
                        setFoodAndBeverage((prev) => ({
                          ...prev,
                          byoBeveragesAllowed: value,
                        }));
                      }}
                      disabled={readOnly}
                      className="h-5 w-5"
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    BYO Beverages Allowed?
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* table menu beverage */}
          {foodAndBeverage.beveragePackagesAvailable && (
            <>
              <div className="flex justify-between">
                <h5 className="text-xl text-black">Beverage Package(s)</h5>
                {!readOnly && (
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setOpenCreateDialogBeverage(true);
                    }}
                  >
                    <Plus /> Add Menu
                  </Button>
                )}
              </div>
              {/* table items */}
              <MenuItemBeverageTable
                menuItems={
                  foodAndBeverage.beverageMenus && foodAndBeverage.beverageMenus.length > 0
                    ? foodAndBeverage.beverageMenus
                    : []
                }
                onEdit={() => setOpenCreateDialogBeverage(true)}
                onDelete={handleDeleteBeverageMenu}
                readOnly={readOnly}
              />
            </>
          )}
          {/* BYO beverage Rules */}
          {foodAndBeverage.byoBeveragesAllowed && (
            <>
              <div className="">
                <h5 className="text-xl text-black mb-6">BYO Beverage Rules(s)</h5>
                <FormField
                  control={form.control}
                  name="beverageRequiresPreLoad"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(val) => {
                            const value = val === true;
                            field.onChange(value);
                            patchVessel({
                              foodAndBeverages: {
                                ...(vesselFoodAndBeverageState as any),
                                beverageRequiresPreLoad: value,
                              },
                            });
                            setVesselFoodAndBeverageState((prev) => ({
                              ...prev,
                              beverageRequiresPreLoad: value,
                            }));
                            setFoodAndBeverage((prev) => ({
                              ...prev,
                              beverageRequiresPreLoad: value,
                            }));
                          }}
                          className="h-5 w-5"
                          disabled={readOnly}
                        />
                      </FormControl>
                      <FormLabel className="text-input-text-filled text-base font-normal">
                        Requires Pre-load
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-between">
                <h5 className="text-xl text-black">Availability</h5>
                {!readOnly && (
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setEditingIndexBeverageAvailability(null);
                      setOpenBeverageAvailability(true);
                    }}
                  >
                    <Plus /> Add Availability
                  </Button>
                )}
              </div>
              {/* table beverage availability */}
              <BeverageAvailabilityTable
                beverageAvailability={
                  foodAndBeverage.beverageAvailability &&
                  foodAndBeverage.beverageAvailability.length > 0
                    ? foodAndBeverage.beverageAvailability
                    : []
                }
                onEdit={(index) => {
                  setEditingIndexBeverageAvailability(index);
                  setOpenBeverageAvailability(true);
                }}
                onDelete={handleDeleteBeverageAvailability}
                readOnly={readOnly}
              />

              {/* beverage price */}
              <div className="">
                <div className="flex justify-between">
                  <h5 className="text-xl text-black">Price</h5>
                  {/* {!readOnly && (
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        setEditingIndexBeverageAvailability(null);
                        setOpenBeverageAvailability(true);
                      }}
                    >
                      <Plus /> Add price
                    </Button>
                  )} */}
                </div>
              </div>
              {/* table beverage price */}
              <BeveragePriceTable
                BeveragePrice={
                  foodAndBeverage.beverageAvailability &&
                  foodAndBeverage.beverageAvailability.length > 0
                    ? foodAndBeverage.beverageAvailability
                    : []
                }
                onEdit={(index) => {
                  setEditingIndexBeverageAvailability(index);
                  setOpenBeverageAvailability(true);
                }}
                onDelete={handleDeleteBeverageAvailability}
                readOnly={readOnly}
              />
            </>
          )}
          {/* button save */}
          {!readOnly && (
            <div className="flex items-center justify-between mt-8">
              <Button variant="secondary" type="button" onClick={() => router.push("/vessels")}>
                Cancel
              </Button>
              <div className="flex gap-4">
                <Button
                  variant="secondary"
                  type="submit"
                  onClick={() => {
                    submitTypeRef.current = "draft";
                  }}
                >
                  Save Draft
                </Button>
                <Button
                  type="submit"
                  onClick={() => {
                    submitTypeRef.current = "vessel";
                  }}
                >
                  Save Vessel
                </Button>
              </div>
            </div>
          )}
        </form>
      </Form>
    </>
  );
}

const WithActivatedVesselFoodBeverageForm = withActivatedForm(
  VesselFoodBeverageForm
) as ComponentType<Omit<Props, "isActivated">>;

export default WithActivatedVesselFoodBeverageForm;
