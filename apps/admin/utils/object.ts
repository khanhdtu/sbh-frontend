import { omit as _omit, pick as _pick } from "lodash";

export const omit = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> => {
  return _omit(obj, keys) as Omit<T, K>;
};

export const pick = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> => {
  return _pick(obj, keys) as Pick<T, K>;
};
