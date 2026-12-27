import { parseGuestParam } from './guestParam';

export interface InvitationQueryParams {
  guestName: string | null;
  guestPrefix: string;
  isDebugBoard: boolean;
  isLinkGenerator: boolean;
}

/**
 * Wrapper tương thích ngược — ủy quyền hoàn toàn cho `parseGuestParam` trong `guestParam.ts`.
 */
export function parseInvitationQueryParams(
  search: string,
): InvitationQueryParams {
  const parsed = parseGuestParam(search);
  return {
    guestName: parsed.name,
    guestPrefix: parsed.prefix,
    isDebugBoard: parsed.isDebugBoard,
    isLinkGenerator: parsed.isLinkGenerator,
  };
}
