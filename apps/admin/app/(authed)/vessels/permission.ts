import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Vessel].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Vessel].update, FeatureActions[Feature.Vessel].findOne],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Vessel].find],
};

export const detailPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Vessel].findOne],
};
