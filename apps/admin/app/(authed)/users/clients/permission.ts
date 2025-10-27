import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const findClientPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.PluginUsers].findClient],
};

export const editPermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.PluginUsers].update,
    FeatureActions[Feature.PluginUsers].findOne,
  ],
};

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.PluginUsers].create],
};

export const detailPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.PluginUsers].findOne],
};
