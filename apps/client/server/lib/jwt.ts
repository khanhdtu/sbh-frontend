import { jwtDecode } from "jwt-decode";

import { Jwt } from "../api/schemas/jwt";

export const decodeJwt = (token: string): Jwt => {
  const decoded = jwtDecode<Jwt>(token);
  return decoded;
};
