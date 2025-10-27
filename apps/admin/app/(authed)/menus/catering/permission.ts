import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.CateringMenu].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.CateringMenu].update,
    FeatureActions[Feature.CateringMenu].findOne,
  ],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.CateringMenu].find],
};

export const detailPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.CateringMenu].findOne],
};
