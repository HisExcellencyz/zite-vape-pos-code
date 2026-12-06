import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import SettingsPage from '../../pages/SettingsPage';

export const Route = createFileRoute('/_app/settings')({
  component: () => <Guard area="settings"><SettingsPage /></Guard>,
});
