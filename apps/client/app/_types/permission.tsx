export type PermissionRequirements =
  | { type: "all" | "any"; permissions: string[] }
  | { type: "role"; roles: string[] };
