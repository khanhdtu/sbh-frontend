import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.VesselPost].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.VesselPost].update,
    FeatureActions[Feature.VesselPost].findOne,
  ],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.VesselPost].find],
};
