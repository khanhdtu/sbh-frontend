import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  permissions: [FeatureActions[Feature.EventHoliday].create],
  type: "all",
};

export const updatePermission: PermissionRequirements = {
  permissions: [
    FeatureActions[Feature.EventHoliday].update,
    FeatureActions[Feature.EventHoliday].findOne,
  ],
  type: "all",
};

export const findPermission: PermissionRequirements = {
  permissions: [FeatureActions[Feature.EventHoliday].find],
  type: "all",
};
