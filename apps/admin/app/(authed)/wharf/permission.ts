import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Wharf].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Wharf].update, FeatureActions[Feature.Wharf].findOne],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Wharf].find],
};

export const findOnePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Wharf].findOne],
};
