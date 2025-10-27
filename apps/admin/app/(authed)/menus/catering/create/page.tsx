"use client";

import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { formatDayRanges, formatMonthRanges, getRandomNumberFromUUID } from "@admin/app/utils/time";
import { CreateMenuCatering } from "@admin/server/api/schemas/catering-menu";
import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import {
  ChevronLeft,
  Grid2x2Plus,
  NotepadText,
  PencilLine,
  Plus,
  Settings,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ComponentType } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

import { DialogConfirmCancel } from "../_components/dialog-confirm-cancel";
import { CateringMenuRelatedDialog } from "../_components/dialog-menu-related";
import { DialogsChefPriceRule } from "../_components/dialogs-chef-price-rule";
import { DialogsMenuAvailability } from "../_components/dialogs-menu-availability";
import { DialogsMinimumQtySpendingRule } from "../_components/dialogs-minimum-qty-spending-rule";
import { DialogsMinimumRequiredCharterHourRule } from "../_components/dialogs-minimum-required-charter-hour-rule";
import { CateringMenuItemTable, DialogsCateringMenuItem } from "../_components/menu-item/menu-item";
import { MultiSelect, StaffTypeSelect } from "../_components/select";
import { MenuCateringRelatedTable } from "../_components/table-menu-related";
import { createPermission } from "../permission";
import {
  MenuItemForm,
  SubMenuIncludedForm,
  cateringMenuClientSchema,
  chefPriceRuleClientSchema,
  menuAvailabilityClientSchema,
  minimumRequiredCharterHourRuleClientSchema,
  qtyOrSpendingRuleClientSchema,
} from "../schemas-client";

/**
 * Overview
 *
 * 0. Add Catering Menu Form (Main form)
 *
 * 1. General Information
 *
 * 2. Menu Configuration
 *
 * 2.1.a. Menu Configuration - Add New Menu Availability Dialog
 *
 * 2.1.b. Menu Configuration - Edit Menu Availability Dialog
 *
 * 2.2.a. Menu Configuration - Add New Minimum Qty/Spending Rules Dialog
 *
 * 2.2.b. Menu Configuration - Edit Minimum Qty/Spending Rules Dialog
 *
 * 3. Menu Items
 *
 * 3.1.a. Menu Items - Add New Menu Item Dialog
 *
 * 3.1.b. Menu Items - Edit Menu Item Dialog
 *
 * 4. Chef Price Configuration
 *
 * 4.1.a. Chef Price Configuration - Add New Minimum Required Charter Hour Rule Dialog
 *
 * 4.1.b. Chef Price Configuration - Edit Minimum Required Charter Hour Rule Dialog
 *
 * 4.2.a. Chef Price Configuration - Add New Chef Price Rule Dialog
 *
 * 4.2.b. Chef Price Configuration - Edit Chef Price Rule Dialog
 */

type Props = {
  isActivated: boolean;
};

function AddCateringMenuComponent({ isActivated }: Props) {
  const router = useRouter();
  const utils = api.useUtils();

  const readonly = !isActivated;

  const addCateringMenuForm = useForm<z.infer<typeof cateringMenuClientSchema>>({
    resolver: zodResolver(cateringMenuClientSchema),
    defaultValues: {
      menuName: "",
      menuStatus: "ACTIVATED",
      pricingModel: "FLAT_PRICING",
      chefRequired: true,
      staffRequired: true,
      menuAvailability: [],
      qtyOrSpendingRule: [],
      menuItems: [],
      minimumRequiredCharterHourRule: [],
      chefPrice: [],
      requireOneChef: 0,
      requireTwoChef: 0,
      deliveryFee: undefined,
      deliveryFeeOffer: undefined,
      chargeAmount: undefined,
      pricePerHour: undefined,
      percentageCharge: undefined,
      minimumQuantity: undefined,
      maximumQuantity: undefined,
      events: [],
      minimumSpendRegulation: "NOT_ALLOW_SELECTION",
      extraFee: undefined,
      related: [],
      staff: undefined,
    },
  });

  const watchIsChefRequired = useWatch({
    control: addCateringMenuForm.control,
    name: "chefRequired",
  });

  const watchIsStaffRequired = useWatch({
    control: addCateringMenuForm.control,
    name: "staffRequired",
  });

  const watchMenuItems = useWatch({
    control: addCateringMenuForm.control,
    name: "menuItems",
  });

  // 0. Add Catering Menu Form (Main form)
  async function addCateringMenuFormOnSubmit(data: z.infer<typeof cateringMenuClientSchema>) {
    const payloadBodyPassToBackend = {
      events: data.events,
      staff: data.staff,
      deliveryFee: data.deliveryFee,
      deliveryFeeOffer: data.deliveryFeeOffer,
      pricePerHour: data.pricePerHour,
      percentageCharge: data.percentageCharge,
      chargeAmount: data.chargeAmount,
      minimumQuantity: data.minimumQuantity,
      maximumQuantity: data.maximumQuantity,
      minimumSpendRegulation: data.minimumSpendRegulation,
      extraFee: data.extraFee,
      menuName: data.menuName,
      menuStatus: data.menuStatus,
      pricingModel: data.pricingModel,
      chefRequired: data.chefRequired,
      staffRequired: data.staffRequired,
      menuAvailability: data.menuAvailability!.map((item) => ({
        days: item.days.join(","),
        months: item.months.join(","),
      })),
      qtyOrSpendingRule: data.qtyOrSpendingRule!.map((item) => ({
        type: item.type,
        minimumQtyValue: item.type === "MINIMUM_QTY" ? Number(item.minimumQtyValue) : undefined,
        spendingRuleValue:
          item.type === "SPENDING_RULE" ? Number(item.spendingRuleValue) : undefined,
        applicableTime: item.applicableTime!,
        days: item.days.join(","),
        months: item.months.join(","),
      })),
      // TODO: Add Menu Items
      menuItems: data.menuItems!.map((item: MenuItemForm) => ({
        // id: getRandomNumberFromUUID(uuidv4()),
        name: item.name,
        description: item.description,
        price: Number(item.price),
        subItems: item.subItems?.map((subItem: SubMenuIncludedForm) => ({
          // id: getRandomNumberFromUUID(uuidv4()),
          limitNoOfItems: subItem.limitNoOfItems,
          additionalSelection: subItem.additionalSelection,
          subCateringMenu: subItem.subCateringMenu,
          uuid: uuidv4(),
        })),
        image: item.image,
        uuid: uuidv4(),
        fixedNumberGuess: item.fixedNumberGuess,
        type: item.type ?? "MINIMUM_QTY",
        minimumQtyValue: String(item.minimumQtyValue) ?? "",
        spendingRuleValue: String(item.spendingRuleValue) ?? "",
        applicableTime: item.applicableTime ?? false,
        days:
          item.days == null
            ? []
            : typeof item.days === "string"
              ? (item.days as string).split(",")
              : item.days,
        months:
          item.months == null
            ? []
            : typeof item.months === "string"
              ? (item.months as string).split(",")
              : item.months,
      })),
      minimumRequiredCharterHourRule: data.minimumRequiredCharterHourRule!.map((item) => ({
        // id: getRandomNumberFromUUID(uuidv4()),
        minimumHour: Number(item.minimumHour),
        applicableTime: item.applicableTime,
        days: item.days ? item.days!.join(",") : "",
        months: item.months ? item.months!.join(",") : "",
      })),
      chefPrice: data.chefPrice!.map((item) => ({
        price: Number(item.price),
        applicableTime: item.applicableTime,
        days: item.days!.join(","),
        months: item.months!.join(","),
      })),
      requireOneChef: watchIsChefRequired ? data.requireOneChef : null,
      requireTwoChef: watchIsChefRequired ? data.requireTwoChef : null,
      related: relatedMenus || [],
    };
    createCateringMenu(payloadBodyPassToBackend as CreateMenuCatering);
  }

  const { mutate: createCateringMenu, isPending } = api.cateringMenu.create.useMutation({
    onSuccess: () => {
      toast.success("Catering Menu has been created.");
      utils.cateringMenu.getList.invalidate(undefined, { refetchType: "all" });
      router.push("/menus/catering");
    },
    onError: (error) => {
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while creating the catering menu.");
      }
    },
  });

  // 2. Menu Configuration
  // 2.1.a. Menu Configuration - Add New Menu Availability Dialog
  const watchMenuAvailability = useWatch({
    control: addCateringMenuForm.control,
    name: "menuAvailability",
  });

  const [isAddMenuAvailabilityDialogOpen, setIsAddMenuAvailabilityDialogOpen] = useState(false);

  function handleOpenAddMenuAvailabilityDialog() {
    setIsAddMenuAvailabilityDialogOpen(true);
  }

  const addMenuAvailabilityForm = useForm<z.infer<typeof menuAvailabilityClientSchema>>({
    resolver: zodResolver(menuAvailabilityClientSchema),
    defaultValues: {
      id: 0,
      days: [],
      months: [],
    },
  });

  function addMenuAvailabilityFormOnSubmit(data: z.infer<typeof menuAvailabilityClientSchema>) {
    const currentList = addCateringMenuForm.getValues("menuAvailability");
    const newItem: z.infer<typeof menuAvailabilityClientSchema> = {
      id: getRandomNumberFromUUID(uuidv4()),
      days: data.days,
      months: data.months,
    };
    const newList = currentList.concat(newItem);

    addCateringMenuForm.setValue("menuAvailability", newList);
    addMenuAvailabilityForm.reset();
    setIsAddMenuAvailabilityDialogOpen(false);
  }

  function handleCloseAddMenuAvailabilityDialog() {
    setIsAddMenuAvailabilityDialogOpen(false);
  }

  // 2.1.b. Menu Configuration - Edit Menu Availability Dialog
  const [isEditMenuAvailabilityDialogOpen, setIsEditMenuAvailabilityDialogOpen] = useState(false);

  // Keep track of the id of the menu availability item to be edited
  const [editingMenuAvailabilityId, setEditingMenuAvailabilityId] = useState(0);

  const editMenuAvailabilityForm = useForm<z.infer<typeof menuAvailabilityClientSchema>>({
    resolver: zodResolver(menuAvailabilityClientSchema),
    defaultValues: {
      id: 0,
      days: [],
      months: [],
    },
  });

  function handleOpenEditMenuAvailabilityDialog(selectedId: number) {
    setEditingMenuAvailabilityId(selectedId);
    setIsEditMenuAvailabilityDialogOpen(true);

    const currentList = addCateringMenuForm.getValues("menuAvailability");
    const editingItem = currentList.find((item) => item.id === selectedId);

    // Set form values based on the found item
    if (editingItem) {
      editMenuAvailabilityForm.setValue("days", editingItem.days);
      editMenuAvailabilityForm.setValue("months", editingItem.months);
    }
  }

  function handleDeleteMenuAvailability(selectedId: number) {
    const currentList = addCateringMenuForm.getValues("menuAvailability");
    const newList = currentList.filter((item) => item.id !== selectedId);
    addCateringMenuForm.setValue("menuAvailability", newList, { shouldDirty: true });
  }

  async function editMenuAvailabilityFormOnSubmit(
    data: z.infer<typeof menuAvailabilityClientSchema>
  ) {
    const currentList = addCateringMenuForm.getValues("menuAvailability");
    const currentItem = currentList.find((item) => item.id === editingMenuAvailabilityId);
    if (currentItem) {
      currentItem.days = data.days;
      currentItem.months = data.months;
    }
    addCateringMenuForm.setValue("menuAvailability", currentList);

    editMenuAvailabilityForm.reset();
    setIsEditMenuAvailabilityDialogOpen(false);
    setEditingMenuAvailabilityId(0);
  }

  function handleCloseEditMenuAvailabilityDialog() {
    setIsEditMenuAvailabilityDialogOpen(false);
    setEditingMenuAvailabilityId(0);
  }

  // 2.2.a. Menu Configuration - Add New Minimum Qty/Spending Rules Dialog
  const watchQtyOrSpendingRule = useWatch({
    control: addCateringMenuForm.control,
    name: "qtyOrSpendingRule",
  });

  const [isAddMinimumQtySpendingRuleDialogOpen, setIsAddMinimumQtySpendingRuleDialogOpen] =
    useState(false);

  function handleOpenAddMinimumQtySpendingRuleDialog() {
    setIsAddMinimumQtySpendingRuleDialogOpen(true);
  }

  const addMinimumQtySpendingRuleForm = useForm<z.infer<typeof qtyOrSpendingRuleClientSchema>>({
    resolver: zodResolver(qtyOrSpendingRuleClientSchema),
    defaultValues: {
      id: 0,
      type: "MINIMUM_QTY",
      minimumQtyValue: "",
      spendingRuleValue: "",
      applicableTime: false,
      days: [],
      months: [],
    },
  });

  function addMinimumQtySpendingRuleFormOnSubmit(
    data: z.infer<typeof qtyOrSpendingRuleClientSchema>
  ) {
    const currentList = addCateringMenuForm.getValues("qtyOrSpendingRule");
    const newItem: z.infer<typeof qtyOrSpendingRuleClientSchema> = {
      id: getRandomNumberFromUUID(uuidv4()),
      type: data.type,
      minimumQtyValue: data.minimumQtyValue,
      spendingRuleValue: data.spendingRuleValue,
      applicableTime: data.applicableTime,
      // Only pass days and months if Applicable Time checkbox is checked
      days: data.applicableTime === false ? [] : data.days,
      months: data.applicableTime === false ? [] : data.months,
    };
    const newList = currentList.concat(newItem);

    addCateringMenuForm.setValue("qtyOrSpendingRule", newList);
    addMinimumQtySpendingRuleForm.reset();
    setIsAddMinimumQtySpendingRuleDialogOpen(false);
  }

  function handleCloseAddMinimumQtySpendingRuleDialog() {
    setIsAddMinimumQtySpendingRuleDialogOpen(false);
  }

  // Menu Related
  const [openCreateDialogMenuRelated, setOpenCreateDialogMenuRelated] = useState(false);

  type RelatedItem = {
    id: number;
    name: string;
    description?: string;
  };

  type RelatedMenu = {
    id: number;
    menuName: string;
    menuItems: RelatedItem[];
  };

  const [relatedMenus, setRelatedMenus] = useState<RelatedMenu[]>([]);
  const handleDeleteRelatedMenu = (index: number) => {
    setRelatedMenus((prev) => prev.filter((_, i) => i !== index));
  };

  //2.2.b. Menu Configuration - Edit Minimum Qty/Spending Rules Dialog
  const [isEditMinimumQtySpendingRuleDialogOpen, setIsEditMinimumQtySpendingRuleDialogOpen] =
    useState(false);

  // Keep track of the id of the minimum qty/spending rule item to be edited
  const [editingMinimumQtySpendingRuleId, setEditingMinimumQtySpendingRuleId] = useState(0);

  const editMinimumQtySpendingRuleForm = useForm<z.infer<typeof qtyOrSpendingRuleClientSchema>>({
    resolver: zodResolver(qtyOrSpendingRuleClientSchema),
    defaultValues: {
      id: 0,
      type: "MINIMUM_QTY",
      minimumQtyValue: "",
      spendingRuleValue: "",
      applicableTime: false,
      days: [],
      months: [],
    },
  });

  function handleOpenEditMinimumQtySpendingRuleDialog(selectedId: number) {
    setIsEditMinimumQtySpendingRuleDialogOpen(true);
    setEditingMinimumQtySpendingRuleId(selectedId);

    const currentList = addCateringMenuForm.getValues("qtyOrSpendingRule");
    const editingItem = currentList.find((item) => item.id === selectedId);

    // Set form values based on the found item
    if (editingItem) {
      editMinimumQtySpendingRuleForm.setValue("type", editingItem.type);
      editMinimumQtySpendingRuleForm.setValue("minimumQtyValue", editingItem.minimumQtyValue);
      editMinimumQtySpendingRuleForm.setValue("spendingRuleValue", editingItem.spendingRuleValue);
      editMinimumQtySpendingRuleForm.setValue("applicableTime", editingItem.applicableTime);
      editMinimumQtySpendingRuleForm.setValue("days", editingItem.days);
      editMinimumQtySpendingRuleForm.setValue("months", editingItem.months);
    }
  }

  function editMinimumQtySpendingRuleFormOnSubmit(
    data: z.infer<typeof qtyOrSpendingRuleClientSchema>
  ) {
    const currentList = addCateringMenuForm.getValues("qtyOrSpendingRule");
    const newList = currentList.map((item) => {
      if (item.id === editingMinimumQtySpendingRuleId) {
        return {
          ...item,
          type: data.type,
          minimumQtyValue: data.minimumQtyValue,
          spendingRuleValue: data.spendingRuleValue,
          applicableTime: data.applicableTime,
          // Only pass days and months if Applicable Time checkbox is checked
          days: data.applicableTime === false ? [] : data.days,
          months: data.applicableTime === false ? [] : data.months,
        };
      }
      return item;
    });
    addCateringMenuForm.setValue("qtyOrSpendingRule", newList);
    editMinimumQtySpendingRuleForm.reset();
    setIsEditMinimumQtySpendingRuleDialogOpen(false);
    setEditingMinimumQtySpendingRuleId(0);
  }

  function handleDeleteMinimumQtySpendingRule(selectedId: number) {
    const currentList = addCateringMenuForm.getValues("qtyOrSpendingRule");
    const newList = currentList.filter((item) => item.id !== selectedId);
    addCateringMenuForm.setValue("qtyOrSpendingRule", newList);
  }

  function handleCloseEditMinimumQtySpendingRuleDialog() {
    setIsEditMinimumQtySpendingRuleDialogOpen(false);
    setEditingMinimumQtySpendingRuleId(0);
  }

  // 4. Chef Price Configuration
  // 4.1.a. Chef Price Configuration - Add New Minimum Required Charter Hour Rule Dialog
  const watchMinimumRequiredCharterHourRule = useWatch({
    control: addCateringMenuForm.control,
    name: "minimumRequiredCharterHourRule",
  });

  const [
    isAddMinimumRequiredCharterHourRuleDialogOpen,
    setIsAddMinimumRequiredCharterHourRuleDialogOpen,
  ] = useState(false);

  function handleOpenAddMinimumRequiredCharterHourRuleDialog() {
    setIsAddMinimumRequiredCharterHourRuleDialogOpen(true);
  }

  const addMinimumRequiredCharterHourRuleForm = useForm<
    z.infer<typeof minimumRequiredCharterHourRuleClientSchema>
  >({
    resolver: zodResolver(minimumRequiredCharterHourRuleClientSchema),
    defaultValues: {
      id: 0,
      minimumHour: "",
      applicableTime: false,
      days: [],
      months: [],
    },
  });

  function addMinimumRequiredCharterHourRuleFormOnSubmit(
    data: z.infer<typeof minimumRequiredCharterHourRuleClientSchema>
  ) {
    const currentList = addCateringMenuForm.getValues("minimumRequiredCharterHourRule");
    const newItem: z.infer<typeof minimumRequiredCharterHourRuleClientSchema> = {
      id: getRandomNumberFromUUID(uuidv4()),
      minimumHour: data.minimumHour,
      applicableTime: data.applicableTime,
      // Only pass days and months if Applicable Time checkbox is checked
      days: data.applicableTime === false ? [] : data.days,
      months: data.applicableTime === false ? [] : data.months,
    };
    const newList = currentList.concat(newItem);

    addCateringMenuForm.setValue("minimumRequiredCharterHourRule", newList);
    addMinimumRequiredCharterHourRuleForm.reset();
    setIsAddMinimumRequiredCharterHourRuleDialogOpen(false);
  }

  function handleCloseAddMinimumRequiredCharterHourRuleDialog() {
    setIsAddMinimumRequiredCharterHourRuleDialogOpen(false);
  }

  // 4.1.b. Chef Price Configuration - Edit Minimum Required Charter Hour Rule Dialog
  const [
    isEditMinimumRequiredCharterHourRuleDialogOpen,
    setIsEditMinimumRequiredCharterHourRuleDialogOpen,
  ] = useState(false);

  // Keep track of the id of the minimum required charter hour rule item to be edited
  const [editingMinimumRequiredCharterHourRuleId, setEditingMinimumRequiredCharterHourRuleId] =
    useState(0);

  const editMinimumRequiredCharterHourRuleForm = useForm<
    z.infer<typeof minimumRequiredCharterHourRuleClientSchema>
  >({
    resolver: zodResolver(minimumRequiredCharterHourRuleClientSchema),
    defaultValues: {
      id: 0,
      minimumHour: "",
      applicableTime: false,
      days: [],
      months: [],
    },
  });

  function handleOpenEditMinimumRequiredCharterHourRuleDialog(selectedId: number) {
    setIsEditMinimumRequiredCharterHourRuleDialogOpen(true);
    setEditingMinimumRequiredCharterHourRuleId(selectedId);

    const currentList = addCateringMenuForm.getValues("minimumRequiredCharterHourRule");
    const editingItem = currentList.find((item) => item.id === selectedId);

    // Set form values based on the found item
    if (editingItem) {
      editMinimumRequiredCharterHourRuleForm.setValue("minimumHour", editingItem.minimumHour);
      editMinimumRequiredCharterHourRuleForm.setValue("applicableTime", editingItem.applicableTime);
      editMinimumRequiredCharterHourRuleForm.setValue("days", editingItem.days);
      editMinimumRequiredCharterHourRuleForm.setValue("months", editingItem.months);
    }
  }

  function editMinimumRequiredCharterHourRuleFormOnSubmit(
    data: z.infer<typeof minimumRequiredCharterHourRuleClientSchema>
  ) {
    const newMinimumRequiredCharterHourRuleList = addCateringMenuForm
      .getValues("minimumRequiredCharterHourRule")
      .map((item) => {
        if (item.id === editingMinimumRequiredCharterHourRuleId) {
          return {
            ...item,
            minimumHour: data.minimumHour,
            applicableTime: data.applicableTime,
            // Only pass days and months if Applicable Time checkbox is checked
            days: data.applicableTime === false ? [] : data.days,
            months: data.applicableTime === false ? [] : data.months,
          };
        }
        return item;
      });
    addCateringMenuForm.setValue(
      "minimumRequiredCharterHourRule",
      newMinimumRequiredCharterHourRuleList
    );
    editMinimumRequiredCharterHourRuleForm.reset();
    setIsEditMinimumRequiredCharterHourRuleDialogOpen(false);
    setEditingMinimumRequiredCharterHourRuleId(0);
  }

  function handleDeleteMinimumRequiredCharterHourRule(selectedId: number) {
    const currentList = addCateringMenuForm.getValues("minimumRequiredCharterHourRule");
    const newList = currentList.filter((item) => item.id !== selectedId);
    addCateringMenuForm.setValue("minimumRequiredCharterHourRule", newList);
  }

  function handleCloseEditMinimumRequiredCharterHourRuleDialog() {
    setIsEditMinimumRequiredCharterHourRuleDialogOpen(false);
    setEditingMinimumRequiredCharterHourRuleId(0);
  }

  // 4.2.a. Chef Price Configuration - Add New Chef Price Rule Dialog
  const watchChefPrice = useWatch({
    control: addCateringMenuForm.control,
    name: "chefPrice",
  });

  const [isAddChefPriceRuleDialogOpen, setIsAddChefPriceRuleDialogOpen] = useState(false);

  function handleOpenAddChefPriceRuleDialogForm() {
    setIsAddChefPriceRuleDialogOpen(true);
  }

  const addChefPriceRuleForm = useForm<z.infer<typeof chefPriceRuleClientSchema>>({
    resolver: zodResolver(chefPriceRuleClientSchema),
    defaultValues: {
      id: 1,
      price: undefined,
      applicableTime: true, // required
      days: [],
      months: [],
    },
  });

  function addChefPriceRuleFormOnSubmit(data: z.infer<typeof chefPriceRuleClientSchema>) {
    const currentList = addCateringMenuForm.getValues("chefPrice");
    const newList = currentList.concat({
      id: getRandomNumberFromUUID(uuidv4()),
      price: data.price,
      applicableTime: data.applicableTime,
      days: data.days,
      months: data.months,
    });

    addCateringMenuForm.setValue("chefPrice", newList);
    addChefPriceRuleForm.reset();
    setIsAddChefPriceRuleDialogOpen(false);
  }

  function handleCloseAddChefPriceRuleDialog() {
    setIsAddChefPriceRuleDialogOpen(false);
  }

  // 4.2.b. Chef Price Configuration - Edit Chef Price Rule Dialog
  const [isEditChefPriceRuleDialogOpen, setIsEditChefPriceRuleDialogOpen] = useState(false);

  // Keep track of the id of the chef price rule item to be edited
  const [editingChefPriceRuleId, setEditingChefPriceRuleId] = useState(0);

  const editChefPriceRuleForm = useForm<z.infer<typeof chefPriceRuleClientSchema>>({
    resolver: zodResolver(chefPriceRuleClientSchema),
    defaultValues: {
      id: 0,
      price: undefined,
      applicableTime: true, // required
      days: [],
      months: [],
    },
  });

  function handleOpenEditChefPriceRuleDialog(selectedId: number) {
    setEditingChefPriceRuleId(selectedId);
    setIsEditChefPriceRuleDialogOpen(true);

    const currentList = addCateringMenuForm.getValues("chefPrice");
    const editingItem = currentList.find((item) => item.id === selectedId);

    // Set form values based on the found item
    if (editingItem) {
      editChefPriceRuleForm.setValue("price", editingItem.price);
      editChefPriceRuleForm.setValue("applicableTime", editingItem.applicableTime);
      editChefPriceRuleForm.setValue("days", editingItem.days);
      editChefPriceRuleForm.setValue("months", editingItem.months);
    }
  }

  function handleCloseEditChefPriceRuleDialog() {
    setIsEditChefPriceRuleDialogOpen(false);
    setEditingChefPriceRuleId(0);
  }

  function editChefPriceRuleFormOnSubmit(data: z.infer<typeof chefPriceRuleClientSchema>) {
    const currentList = addCateringMenuForm.getValues("chefPrice");
    const newList = currentList.map((chefPriceRule) => {
      if (chefPriceRule.id === editingChefPriceRuleId) {
        return {
          ...chefPriceRule,
          price: data.price,
          applicableTime: data.applicableTime,
          days: data.days,
          months: data.months,
        };
      }

      return chefPriceRule;
    });
    addCateringMenuForm.setValue("chefPrice", newList);

    editChefPriceRuleForm.reset();
    setIsEditChefPriceRuleDialogOpen(false);
    setEditingChefPriceRuleId(0);
  }

  function handleDeleteChefPriceRule(selectedId: number) {
    const currentList = addCateringMenuForm.getValues("chefPrice");
    const newList = currentList.filter((item) => item.id !== selectedId);
    addCateringMenuForm.setValue("chefPrice", newList);
  }

  const [isConfirmCancelDialogOpen, setIsConfirmCancelDialogOpen] = useState(false);

  function handleCancel() {
    setIsConfirmCancelDialogOpen(true);
  }

  function handleConfirmCancel() {
    setIsConfirmCancelDialogOpen(false);
    utils.cateringMenu.getList.invalidate(undefined, { refetchType: "all" });
    router.push("/menus/catering");
  }

  const codeType = ["HOLIDAY", "EVENT"];
  const { data: events } = api.eventHoliday.get_all.useQuery({
    type: codeType,
  });

  return (
    <>
      {isPending && <LoadingOverlay fullScreen size="lg" />}
      {/* TODO: Loading Spinners for integrating async requests (isLoading, isFetching, etc) can put here */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" onClick={handleCancel} className="size-10">
          <ChevronLeft className="size-6" />
        </Button>
        <h1 className="text-2xl font-medium text-black sm:text-[2rem]">
          Add Catering Menu/Sub-menu
        </h1>
      </div>
      <div className="border-white-stroke mt-6 rounded-2xl border bg-white px-10 py-12">
        {/* Add Catering Menu Form (Main form) */}
        <Form {...addCateringMenuForm}>
          <form
            data-slot="add-catering-menu-main-form"
            onSubmit={addCateringMenuForm.handleSubmit(addCateringMenuFormOnSubmit)}
          >
            {/* 1. General Information */}
            <section data-slot="general-information">
              <div className="space-y-4">
                <FormHeader icon={<NotepadText />} title="General Information" />

                {/* Menu Type */}
                <div className="flex space-x-32">
                  <FormLabel className="text-neutral-gray" required>
                    Menu Type
                  </FormLabel>
                  <Input
                    className="lg:w-84"
                    placeholder="Catering Menu"
                    disabled
                    readOnly={readonly}
                  />
                </div>

                {/* Menu Name */}
                <FormField
                  control={addCateringMenuForm.control}
                  name="menuName"
                  render={({ field }) => (
                    <FormItem>
                      <div className="space-x-30 flex">
                        <FormLabel className="text-neutral-gray" required>
                          Menu Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="lg:w-84"
                            placeholder="Menu Name"
                            maxLength={100}
                            readOnly={readonly}
                            {...field}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-4" />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            {/* 2. Menu Configuration */}
            <section data-slot="menu-configuration">
              <div className="mt-20 space-y-4">
                <FormHeader icon={<Settings />} title="Menu Configuration" />
                <div className="flex flex-col md:flex-row">
                  {/* Pricing Model */}
                  <FormField
                    control={addCateringMenuForm.control}
                    name="pricingModel"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex space-x-28">
                          <FormLabel className="text-neutral-gray" required>
                            Pricing Model
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            readOnly={readonly}
                          >
                            <FormControl>
                              <SelectTrigger className="lg:w-84">
                                <SelectValue placeholder="Select a pricing model" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="lg:w-84">
                              <SelectItem value="FLAT_PRICING">Flat Pricing</SelectItem>
                              <SelectItem value="PER_PERSON_PRICING">Per-Person Pricing</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <FormMessage className="mt-4" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={addCateringMenuForm.control}
                    name="chefRequired"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 md:mr-20">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel className="text-input-text-filled font-normal">
                          Chef Required?
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={addCateringMenuForm.control}
                    name="staffRequired"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel className="text-input-text-filled font-normal">
                          Staff Required?
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Menu Availability */}
              <div data-slot="menu-availability" className="mt-8 space-y-4">
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <h3 className="mr-1 text-xl">Menu Availability</h3>
                    <span className="text-red">*</span>
                  </div>
                  {!readonly && (
                    <Button
                      className="max-h-8"
                      variant="secondary"
                      type="button"
                      aria-label="Add Menu Availability"
                      onClick={handleOpenAddMenuAvailabilityDialog}
                    >
                      + Add
                    </Button>
                  )}
                </div>

                <Table>
                  <TableHeader className="bg-table-head-background-default">
                    <TableRow className="uppercase">
                      <TableHead className="w-1/2 px-4">Day</TableHead>
                      <TableHead className="w-1/2 px-4">Month</TableHead>
                      <TableHead className="w-28">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-table-text-primary">
                    {watchMenuAvailability.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="w-1/2 px-4">{formatDayRanges(item.days)}</TableCell>
                        <TableCell className="w-1/2 px-4">
                          {formatMonthRanges(item.months)}
                        </TableCell>
                        <TableCell className="w-28">
                          {!readonly && (
                            <>
                              <Button
                                className="group max-h-6 max-w-6"
                                variant="ghost"
                                type="button"
                                aria-label="Delete Menu Availability"
                                onClick={() => handleDeleteMenuAvailability(item.id)}
                              >
                                <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                              </Button>
                              <Button
                                className="group max-h-6 max-w-6"
                                variant="ghost"
                                type="button"
                                aria-label="Edit Menu Availability"
                                onClick={() => handleOpenEditMenuAvailabilityDialog(item.id)}
                              >
                                <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {watchMenuAvailability.length === 0 && (
                  <p data-slot="form-message" className="text-input-error mt-1 text-xs">
                    * Note: At least one Menu Availability is required
                  </p>
                )}
                <div className="space-y-4 mt-5">
                  {/* Events/Holidays */}
                  <HorizontalFormField
                    label="Special Events/Holidays Only"
                    control={addCateringMenuForm.control}
                    name="events"
                    render={({ field }) => (
                      <MultiSelect
                        options={
                          events?.data?.map((v) => ({
                            label: v.name ?? "",
                            value: v.id,
                          })) || []
                        }
                        value={field.value ?? []}
                        onChange={field.onChange}
                        placeholder="Select events..."
                      />
                    )}
                  />
                </div>
              </div>

              {/* Menu related */}

              <div data-slot="menu-related" className="mt-8 space-y-4">
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <h3 className="mr-1 text-xl">Menu Related</h3>
                  </div>
                  {!readonly && (
                    <Button
                      className="max-h-8"
                      variant="secondary"
                      type="button"
                      aria-label="Add Menu Related"
                      onClick={() => setOpenCreateDialogMenuRelated(true)}
                    >
                      + Add
                    </Button>
                  )}
                </div>
                <MenuCateringRelatedTable
                  menuItems={relatedMenus && relatedMenus.length > 0 ? relatedMenus : []}
                  onEdit={() => setOpenCreateDialogMenuRelated(true)}
                  onDelete={handleDeleteRelatedMenu}
                  readOnly={readonly}
                />
              </div>

              {/* Minimum Qty / Spending Rules */}
              <div data-slot="minimum-qty-spending-rules" className="mt-8 space-y-4">
                <div className="flex justify-between">
                  <h3 className="mr-1 text-xl">Minimum Qty / Spending Rule(s)</h3>
                  {!readonly && (
                    <Button
                      className="max-h-8"
                      variant="secondary"
                      type="button"
                      aria-label="Add Minimum Qty / Spending Rule"
                      onClick={handleOpenAddMinimumQtySpendingRuleDialog}
                    >
                      + Add
                    </Button>
                  )}
                </div>

                <Table>
                  <TableHeader className="bg-table-head-background-default">
                    <TableRow className="uppercase">
                      <TableHead className="w-1/2 px-4">
                        Minimum Qty Per Item / Minimum Spending (AUD){" "}
                      </TableHead>
                      <TableHead className="w-1/2 px-4">Applicable Time</TableHead>
                      <TableHead className="w-28">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-table-text-primary">
                    {watchQtyOrSpendingRule.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="w-1/2 px-4">
                          {item.type === "MINIMUM_QTY"
                            ? `${item.minimumQtyValue} items`
                            : `AUD ${item.spendingRuleValue}`}
                        </TableCell>
                        <TableCell className="w-1/2 space-y-1 px-4">
                          <p>{formatDayRanges(item.days)}</p>
                          <p>{formatMonthRanges(item.months)}</p>
                        </TableCell>
                        <TableCell className="w-28">
                          {!readonly && (
                            <>
                              <Button
                                className="group max-h-6 max-w-6"
                                variant="ghost"
                                type="button"
                                aria-label="Delete Minimum Qty / Spending Rule"
                                onClick={() => handleDeleteMinimumQtySpendingRule(item.id)}
                              >
                                <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                              </Button>
                              <Button
                                className="group max-h-6 max-w-6"
                                variant="ghost"
                                type="button"
                                aria-label="Edit Minimum Qty / Spending Rule"
                                onClick={() => handleOpenEditMinimumQtySpendingRuleDialog(item.id)}
                              >
                                <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col mt-8">
                <FormField
                  control={addCateringMenuForm.control}
                  name="minimumSpendRegulation"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <FormLabel className="text-neutral-gray col-span-1" required>
                          Minimum Spend Regulation
                        </FormLabel>
                        <FormControl className="col-span-3">
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            readOnly={readonly}
                          >
                            <SelectTrigger className="w-full">
                              {" "}
                              {/* 👈 full width */}
                              <SelectValue placeholder="Select a pricing model" />
                            </SelectTrigger>
                            <SelectContent className="w-full">
                              <SelectItem value="NOT_ALLOW_SELECTION">
                                Not Allow Selection
                              </SelectItem>
                              <SelectItem value="EXTRA_FEE">Extra Fee</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )}
                />

                {addCateringMenuForm.watch("minimumSpendRegulation") === "EXTRA_FEE" && (
                  <FormField
                    control={addCateringMenuForm.control}
                    name="extraFee"
                    render={({ field }) => (
                      <FormItem>
                        <div className="grid grid-cols-4 items-center gap-4 mt-4">
                          <FormLabel className="text-neutral-gray col-span-1">Extra Fee</FormLabel>
                          <FormControl className="col-span-3">
                            <Input
                              type="number"
                              step="any"
                              start="AUD"
                              min={0}
                              className="w-full"
                              {...field}
                              value={field.value ?? ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                field.onChange(v === "" ? null : Number(v));
                              }}
                            />
                          </FormControl>
                        </div>
                        <FormMessage className="mt-2" />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </section>

            {/* 3. Menu Items */}
            <section data-slot="menu-items" className="flex flex-col gap-4">
              <div className="mt-20 flex justify-between space-y-4">
                <div className="flex space-x-4">
                  <div className="flex items-center space-x-3">
                    <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                      <Settings className="text-input-icon-default h-5 w-5" />
                    </div>
                    <h3 className="text-xl">Menu Items</h3>
                  </div>
                </div>
                {!readonly && (
                  <DialogsCateringMenuItem
                    trigger={
                      <Button variant="secondary" size="sm" type="button">
                        <Plus />
                        Add Item
                      </Button>
                    }
                    onValueChange={(data) => {
                      const newMenuItems = [
                        ...(addCateringMenuForm.getValues("menuItems") || []),
                        data,
                      ];
                      addCateringMenuForm.setValue("menuItems", newMenuItems, {
                        shouldDirty: true,
                      });
                    }}
                  />
                )}
              </div>

              {watchMenuItems.length > 0 ? (
                watchMenuItems.map((item, index) => (
                  <CateringMenuItemTable
                    key={`menu-item-${index}-${item.name}`}
                    value={item}
                    onValueChange={(value) => {
                      const menuItems = addCateringMenuForm.getValues("menuItems");
                      menuItems[index] = value;
                      addCateringMenuForm.setValue("menuItems", menuItems);
                    }}
                    onRemove={() => {
                      const menuItems = addCateringMenuForm.getValues("menuItems");
                      menuItems.splice(index, 1);
                      addCateringMenuForm.setValue("menuItems", menuItems);
                    }}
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
            </section>

            {watchIsStaffRequired && (
              <section data-slot="staff-price-configuration">
                <div className="mt-20 space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                      <Settings className="text-input-icon-default h-5 w-5" />
                    </div>
                    <h3 className="text-xl">Staff Required Configuration</h3>
                  </div>
                  <div className="flex flex-col mt-8">
                    <FormField
                      control={addCateringMenuForm.control}
                      name="staff"
                      render={({ field }) => (
                        <FormItem>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <FormLabel className="text-neutral-gray col-span-1">Staff</FormLabel>
                            <FormControl className="col-span-3">
                              <StaffTypeSelect value={field.value} onChange={field.onChange} />
                            </FormControl>
                          </div>
                          <FormMessage className="mt-2" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={addCateringMenuForm.control}
                      name="pricePerHour"
                      render={({ field }) => (
                        <FormItem>
                          <div className="grid grid-cols-4 items-center gap-4 mt-4">
                            <FormLabel className="text-neutral-gray col-span-1">
                              Price Per Hour
                            </FormLabel>
                            <FormControl className="col-span-3">
                              <Input
                                type="number"
                                step="any"
                                start="AUD"
                                min={0}
                                className="w-full"
                                {...field}
                                value={field.value ?? ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  field.onChange(v === "" ? null : Number(v));
                                }}
                              />
                            </FormControl>
                          </div>
                          <FormMessage className="mt-2" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* 4. Chef Price Configuration */}
            {/* If Chef Required is checked, The Chef Price Configuration section will appear */}
            {watchIsChefRequired && (
              <section data-slot="chef-price-configuration">
                <div className="mt-20 space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="border-icon-circle-border flex h-9 w-9 items-center justify-center rounded-full border">
                      <Settings className="text-input-icon-default h-5 w-5" />
                    </div>
                    <h3 className="text-xl">Chef Price Configuration</h3>
                  </div>

                  {/* Minimum Required Charter Hour Rules */}
                  {/* 4.1.a. Chef Price Configuration - Add New Minimum Required Charter Hour Rule Dialog */}
                  <div data-slot="minimum-required-charter-hour-rules" className="mt-8 space-y-4">
                    <div className="flex justify-between">
                      <h3 className="mr-1 text-xl">Minimum Required Charter Hour Rule(s)</h3>
                      {!readonly && (
                        <Button
                          className="max-h-8"
                          variant="secondary"
                          type="button"
                          aria-label="Add Minimum Required Charter Hour Rule"
                          onClick={handleOpenAddMinimumRequiredCharterHourRuleDialog}
                        >
                          + Add
                        </Button>
                      )}
                    </div>
                    <Table>
                      <TableHeader className="bg-table-head-background-default">
                        <TableRow className="uppercase">
                          <TableHead className="w-1/2 px-4">Minimum Hour(s)</TableHead>
                          <TableHead className="w-1/2 px-4">Applicable Time</TableHead>
                          <TableHead className="w-28">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-table-text-primary">
                        {watchMinimumRequiredCharterHourRule.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="w-1/2 px-4">{item.minimumHour}</TableCell>
                            <TableCell className="w-1/2 space-y-1 px-4">
                              <p>{formatDayRanges(item.days)}</p>
                              <p>{formatMonthRanges(item.months)}</p>
                            </TableCell>
                            <TableCell className="w-28">
                              {!readonly && (
                                <>
                                  <Button
                                    className="group max-h-6 max-w-6"
                                    variant="ghost"
                                    type="button"
                                    aria-label="Delete Minimum Qty / Spending Rule"
                                    onClick={() =>
                                      handleDeleteMinimumRequiredCharterHourRule(item.id)
                                    }
                                  >
                                    <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                                  </Button>
                                  <Button
                                    className="group max-h-6 max-w-6"
                                    variant="ghost"
                                    type="button"
                                    aria-label="Edit Minimum Qty / Spending Rule"
                                    onClick={() =>
                                      handleOpenEditMinimumRequiredCharterHourRuleDialog(item.id)
                                    }
                                  >
                                    <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                                  </Button>
                                </>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {watchMinimumRequiredCharterHourRule.length === 0 && (
                      <p data-slot="form-message" className="text-input-error mt-1 text-xs">
                        * Note: At least one Minimum Required Charter Hour Rule is required
                      </p>
                    )}
                  </div>

                  {/* Chef Prices */}
                  {/* 4.2.a. Chef Price Configuration - Add New Chef Price Rule Dialog */}
                  <div data-slot="chef-price" className="mt-8 space-y-4">
                    <div className="flex justify-between">
                      <h3 className="mr-1 text-xl">Chef Price(s) (AUD/hour)</h3>
                      {!readonly && (
                        <Button
                          className="max-h-8"
                          variant="secondary"
                          type="button"
                          aria-label="Add Chef Price"
                          onClick={handleOpenAddChefPriceRuleDialogForm}
                        >
                          + Add
                        </Button>
                      )}
                    </div>
                    <Table>
                      <TableHeader className="bg-table-head-background-default">
                        <TableRow className="uppercase">
                          <TableHead className="w-1/2 px-4">Price (AUD/Hour)</TableHead>
                          <TableHead className="w-1/2 px-4">Applicable Time</TableHead>
                          <TableHead className="w-28">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="text-table-text-primary">
                        {watchChefPrice.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="w-1/2 px-4">{item.price}</TableCell>
                            <TableCell className="w-1/2 space-y-1 px-4">
                              <p>{formatDayRanges(item.days)}</p>
                              <p>{formatMonthRanges(item.months)}</p>
                            </TableCell>
                            <TableCell className="w-28">
                              {!readonly && (
                                <>
                                  <Button
                                    className="group max-h-6 max-w-6"
                                    variant="ghost"
                                    type="button"
                                    aria-label="Delete Minimum Qty / Spending Rule"
                                    onClick={() => handleDeleteChefPriceRule(item.id!)}
                                  >
                                    <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                                  </Button>
                                  <Button
                                    className="group max-h-6 max-w-6"
                                    variant="ghost"
                                    type="button"
                                    aria-label="Edit Minimum Qty / Spending Rule"
                                    onClick={() => handleOpenEditChefPriceRuleDialog(item.id!)}
                                  >
                                    <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                                  </Button>
                                </>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {watchChefPrice.length === 0 && (
                      <p data-slot="form-message" className="text-input-error mt-1 text-xs">
                        * Note: At least one Chef Price is required
                      </p>
                    )}
                  </div>

                  {/* Chef Requirement Rules */}
                  <div data-slot="chef-requirement-rules" className="mt-8">
                    <div className="flex items-center">
                      <h3 className="mr-1 text-xl">Chef Requirement Rule(s)</h3>
                      <span className="text-red">*</span>
                    </div>
                    <div className="flex flex-col space-x-60 space-y-4 lg:flex-row lg:space-y-0">
                      <FormField
                        control={addCateringMenuForm.control}
                        name="requireOneChef"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <div className="flex items-center space-x-4">
                              <FormLabel className="text-neutral-gray">
                                Requires 1 chefs if the no. of guests exceeds
                              </FormLabel>
                              <FormControl>
                                <NumberBox {...field} max={99} readOnly={readonly} />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={addCateringMenuForm.control}
                        name="requireTwoChef"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <div className="flex items-center space-x-4">
                              <FormLabel className="text-neutral-gray">
                                Requires 2 chefs if the no. of guests exceeds
                              </FormLabel>
                              <FormControl>
                                <NumberBox {...field} max={99} readOnly={readonly} />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}
            <section data-slot="delivery-fee" className="mt-5">
              <FormHeader icon={<UtensilsCrossed />} title="Delivery Fee" />
              <div className="space-y-4 mt-5">
                {/* Delivery Fee */}
                <FormField
                  control={addCateringMenuForm.control}
                  name="deliveryFee"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-3 items-center gap-4">
                        <FormLabel className="text-neutral-gray col-span-1">Delivery Fee</FormLabel>
                        <FormControl className="col-span-2">
                          <Input
                            className="w-full lg:w-84"
                            type="number"
                            step="any"
                            start="AUD"
                            min={0}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? null : Number(v));
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )}
                />

                {/* Delivery Fee Offer */}
                <FormField
                  control={addCateringMenuForm.control}
                  name="deliveryFeeOffer"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-3 items-center gap-4">
                        <FormLabel className="text-neutral-gray col-span-1">
                          Delivery Fee Offer
                        </FormLabel>
                        <FormControl className="col-span-2">
                          <Input
                            className="w-full lg:w-84"
                            type="number"
                            step="any"
                            start="AUD"
                            min={0}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? undefined : Number(v));
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            <section data-slot="additional-charge" className="mt-5">
              <FormHeader icon={<Grid2x2Plus />} title="Additional Charge" />
              <div className="space-y-4 mt-5">
                {/* maximumQuantity */}
                <FormField
                  control={addCateringMenuForm.control}
                  name="maximumQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-3 items-center gap-4">
                        <FormLabel className="text-neutral-gray col-span-1">
                          Maximum Quantity
                        </FormLabel>
                        <FormControl className="col-span-2">
                          <Input
                            className="w-full lg:w-84"
                            type="number"
                            step="any"
                            min={0}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? undefined : Number(v));
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )}
                />

                {/* minimumQuantity */}
                <FormField
                  control={addCateringMenuForm.control}
                  name="minimumQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-3 items-center gap-4">
                        <FormLabel className="text-neutral-gray col-span-1">
                          Minimum Quantity
                        </FormLabel>
                        <FormControl className="col-span-2">
                          <Input
                            className="w-full lg:w-84"
                            type="number"
                            step="any"
                            min={0}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? undefined : Number(v));
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )}
                />
                {/* percentageCharge */}
                <FormField
                  control={addCateringMenuForm.control}
                  name="percentageCharge"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-3 items-center gap-4">
                        <FormLabel className="text-neutral-gray col-span-1">
                          Percentage Charge
                        </FormLabel>
                        <FormControl className="col-span-2">
                          <Input
                            className="w-full lg:w-84"
                            type="number"
                            step="any"
                            start="%"
                            min={0}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? undefined : Number(v));
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-2" />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={addCateringMenuForm.control}
                name="chargeAmount"
                render={({ field }) => (
                  <FormItem>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <FormLabel className="text-neutral-gray col-span-1">Charge Amount</FormLabel>
                      <FormControl className="col-span-2">
                        <Input
                          className="w-full lg:w-84"
                          type="number"
                          step="any"
                          start="AUD"
                          min={0}
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const v = e.target.value;
                            field.onChange(v === "" ? undefined : Number(v));
                          }}
                        />
                      </FormControl>
                    </div>
                    <FormMessage className="mt-2" />
                  </FormItem>
                )}
              />
            </section>

            {/* Cancel and Save */}
            {!readonly && (
              <div className="mt-20 flex items-center justify-between">
                <Button
                  variant="secondary"
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    router.push("/menus/catering");
                  }}
                >
                  Cancel
                </Button>

                <LoadingButton type="submit">Save Menu</LoadingButton>
              </div>
            )}
          </form>
        </Form>
      </div>
      <CateringMenuRelatedDialog
        open={openCreateDialogMenuRelated}
        onOpenChange={setOpenCreateDialogMenuRelated}
        defaultSelected={relatedMenus}
        onSubmit={(menus) => setRelatedMenus(menus)}
      />

      <DialogsMenuAvailability
        // 2.1.a. Menu Configuration - Add New Menu Availability Dialog
        isAddDialogOpen={isAddMenuAvailabilityDialogOpen}
        setIsAddDialogOpen={setIsAddMenuAvailabilityDialogOpen}
        addForm={addMenuAvailabilityForm}
        addFormOnSubmit={addMenuAvailabilityFormOnSubmit}
        handleCloseAddDialog={handleCloseAddMenuAvailabilityDialog}
        // 2.1.b. Menu Configuration - Edit Menu Availability Dialog
        isEditDialogOpen={isEditMenuAvailabilityDialogOpen}
        setIsEditDialogOpen={setIsEditMenuAvailabilityDialogOpen}
        editForm={editMenuAvailabilityForm}
        editFormOnSubmit={editMenuAvailabilityFormOnSubmit}
        handleCloseEditDialog={handleCloseEditMenuAvailabilityDialog}
      />
      <DialogsMinimumQtySpendingRule
        // 2.2.a. Menu Configuration - Add New Minimum Qty/Spending Rules Dialog
        isAddDialogOpen={isAddMinimumQtySpendingRuleDialogOpen}
        setIsAddDialogOpen={setIsAddMinimumQtySpendingRuleDialogOpen}
        addForm={addMinimumQtySpendingRuleForm}
        addFormOnSubmit={addMinimumQtySpendingRuleFormOnSubmit}
        handleCloseAddDialog={handleCloseAddMinimumQtySpendingRuleDialog}
        // 2.2.b. Menu Configuration - Edit Minimum Qty/Spending Rules Dialog
        isEditDialogOpen={isEditMinimumQtySpendingRuleDialogOpen}
        setIsEditDialogOpen={setIsEditMinimumQtySpendingRuleDialogOpen}
        editForm={editMinimumQtySpendingRuleForm}
        editFormOnSubmit={editMinimumQtySpendingRuleFormOnSubmit}
        handleCloseEditDialog={handleCloseEditMinimumQtySpendingRuleDialog}
      />

      {/* 4. Chef Price Configuration */}
      <DialogsMinimumRequiredCharterHourRule
        // 4.1.a. Chef Price Configuration - Add New Minimum Required Charter Hour Rule Dialog
        isAddDialogOpen={isAddMinimumRequiredCharterHourRuleDialogOpen}
        setIsAddDialogOpen={setIsAddMinimumRequiredCharterHourRuleDialogOpen}
        addForm={addMinimumRequiredCharterHourRuleForm}
        addFormOnSubmit={addMinimumRequiredCharterHourRuleFormOnSubmit}
        handleCloseAddDialog={handleCloseAddMinimumRequiredCharterHourRuleDialog}
        // 4.1.b. Chef Price Configuration - Edit Minimum Required Charter Hour Rule Dialog
        isEditDialogOpen={isEditMinimumRequiredCharterHourRuleDialogOpen}
        setIsEditDialogOpen={setIsEditMinimumRequiredCharterHourRuleDialogOpen}
        editForm={editMinimumRequiredCharterHourRuleForm}
        editFormOnSubmit={editMinimumRequiredCharterHourRuleFormOnSubmit}
        handleCloseEditDialog={handleCloseEditMinimumRequiredCharterHourRuleDialog}
      />
      <DialogsChefPriceRule
        // 4.2.a. Chef Price Configuration - Add New Chef Price Rule Dialog
        isAddDialogOpen={isAddChefPriceRuleDialogOpen}
        setIsAddDialogOpen={setIsAddChefPriceRuleDialogOpen}
        addForm={addChefPriceRuleForm}
        addFormOnSubmit={addChefPriceRuleFormOnSubmit}
        handleCloseAddDialog={handleCloseAddChefPriceRuleDialog}
        // 4.2.b. Chef Price Configuration - Edit Chef Price Rule Dialog
        isEditDialogOpen={isEditChefPriceRuleDialogOpen}
        setIsEditDialogOpen={setIsEditChefPriceRuleDialogOpen}
        editForm={editChefPriceRuleForm}
        editFormOnSubmit={editChefPriceRuleFormOnSubmit}
        handleCloseEditDialog={handleCloseEditChefPriceRuleDialog}
      />
      <DialogConfirmCancel
        open={isConfirmCancelDialogOpen}
        onOpenChange={setIsConfirmCancelDialogOpen}
        handleCancel={handleConfirmCancel}
        title="Unsaved Changes"
        message="You have unsaved changes. Are you sure you want to leave this page?"
      />
    </>
  );
}

const AddCateringMenuWithPermission = withActivatedForm(AddCateringMenuComponent) as ComponentType<
  Omit<Props, "isActivated">
>;

function AddCateringMenuPage() {
  return (
    <PermissionGuard requirement={createPermission} fallback={<Forbidden className="flex-1" />}>
      <AddCateringMenuWithPermission />
    </PermissionGuard>
  );
}

export default AddCateringMenuPage;
