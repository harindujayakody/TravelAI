import { Redirect } from 'expo-router';
import { waitingInvite } from '@/lib/invite';
import { useStore } from '@/store';

/** Where Google's page returns to, and where the router lands when a screen needs a different sign-in state. */
export default function AuthReturn() {
  const { session } = useStore();
  if (waitingInvite.code) return <Redirect href={{ pathname: '/join/[code]', params: { code: waitingInvite.code } }} />;
  return <Redirect href={session ? '/' : '/sign-in'} />;
}
