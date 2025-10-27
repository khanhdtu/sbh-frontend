import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  permissions: [FeatureActions[Feature.EventAndHoliday].create],
  type: "all",
};

export const updatePermission: PermissionRequirements = {
  permissions: [
    FeatureActions[Feature.EventAndHoliday].update,
    FeatureActions[Feature.EventAndHoliday].findOne,
  ],
  type: "all",
};

export const findPermission: PermissionRequirements = {
  permissions: [FeatureActions[Feature.EventAndHoliday].find],
  type: "all",
};
