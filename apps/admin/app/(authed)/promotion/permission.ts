import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Promotion].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.Promotion].update,
    FeatureActions[Feature.Promotion].findOne,
  ],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.Promotion].find],
};
