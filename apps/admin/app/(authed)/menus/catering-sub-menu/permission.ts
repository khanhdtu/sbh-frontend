import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";

export const createPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.SubCateringMenu].create],
};

export const updatePermission: PermissionRequirements = {
  type: "all",
  permissions: [
    FeatureActions[Feature.SubCateringMenu].update,
    FeatureActions[Feature.SubCateringMenu].findOne,
  ],
};

export const findPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.SubCateringMenu].find],
};

export const detailPermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.SubCateringMenu].findOne],
};
