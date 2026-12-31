/** The invite someone opened before signing in, so they return to it afterwards. */
export const waitingInvite: { code: string | null } = { code: null };

export const inviteLink = (code: string) => `${process.env.EXPO_PUBLIC_INVITE_URL}#${code}`;
