import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.BeverageMenu].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.BeverageMenu].update,
    FeatureActions[Feature.BeverageMenu].findOne,
  ],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.BeverageMenu].find],
};

export const detailPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.BeverageMenu].findOne],
};
