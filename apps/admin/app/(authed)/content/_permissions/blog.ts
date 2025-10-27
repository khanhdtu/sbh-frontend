import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.BlogPost].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.BlogPost].update, FeatureActions[Feature.BlogPost].findOne],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.BlogPost].find],
};
