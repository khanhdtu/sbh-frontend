import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const findAdminPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.PluginUsers].findAdmin],
};

export const updatePermission: PermissionRequirements = {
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
