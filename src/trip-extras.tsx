import { Share } from 'react-native';

/** Closing the share sheet, or a browser without one, is not an error. */
export const shareText = (message: string) => Share.share({ message }).catch(() => {});
