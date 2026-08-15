import { compare } from "bcrypt-ts";

export async function correctPassword(
  inputPassword: string,
  correctPassword: string,
) {
  return await compare(inputPassword, correctPassword);
}
