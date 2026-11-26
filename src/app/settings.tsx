import { useClerk } from '@clerk/expo';
import { useMutation } from 'convex/react';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LiveEdit } from '@/components/social/profile';
import { SettingsScreen } from '@/components/settings-screen';
import { ProfileGate, useProfile } from '@/context/social-context';
import { api } from '@/lib/social';

function SettingsRouteContent() {
  const profile = useProfile();
  const router = useRouter();
  const { signOut } = useClerk();
  const deleteAccount = useMutation(api.accounts.requestDeletion);
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <View style={{ flex: 1 }}><LiveEdit profile={profile} close={() => setEditing(false)} /></View>;
  }

  return <SettingsScreen
    accountName={profile.username}
    onClose={() => router.back()}
    onEdit={() => setEditing(true)}
    onSaved={() => router.replace({ pathname: '/(tabs)/profile', params: { settingsSection: 'saved' } })}
    onSignOut={signOut}
    onDelete={() => deleteAccount({})}
  />;
}

export default function SettingsRoute() {
  return <ProfileGate><SettingsRouteContent /></ProfileGate>;
}
