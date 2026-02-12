import { nanoid } from "nanoid";
import { INVITE_CODE_LENGTH } from "./constants";

export function generateInviteCode(): string {
  return nanoid(INVITE_CODE_LENGTH);
}
