import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.EventPost].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.EventPost].update,
    FeatureActions[Feature.EventPost].findOne,
  ],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.EventPost].find],
};
