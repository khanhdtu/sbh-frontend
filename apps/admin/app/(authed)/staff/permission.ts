import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Staff].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Staff].update, FeatureActions[Feature.Staff].findOne],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Staff].find],
};

export const findOnePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Staff].findOne],
};
