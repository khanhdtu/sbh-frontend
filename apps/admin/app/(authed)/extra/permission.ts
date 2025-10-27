import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Extra].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Extra].update, FeatureActions[Feature.Extra].findOne],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Extra].find],
};

export const findOnePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Extra].findOne],
};
