import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { PageHeader } from '../components/Common';
import DeliverySettings from '../components/DeliverySettings';
import RolesSettings from '../components/RolesSettings';
import DatabaseSettings from '../components/DatabaseSettings';
import { SettingsIcon } from '../components/AppIcons';
import { useAccess } from '../lib/access';

export default function Settings() {
  const { can } = useAccess();
  const tabs = [can('settings') && 'delivery', can('users') && 'roles'].filter(Boolean) as string[];
  if (!tabs.length) return <p className="text-sm text-muted-foreground">Your role has no access to settings.</p>;
  return (
    <div>
      <PageHeader icon={SettingsIcon} title="Settings" subtitle="Riders, delivery fees, commissions, who can do what, and storage space" />
      <Tabs defaultValue={tabs[0]}>
        <TabsList className="mb-4">
          {can('settings') && <TabsTrigger value="delivery">Riders & delivery</TabsTrigger>}
          {can('users') && <TabsTrigger value="roles">Users & roles</TabsTrigger>}
          {can('settings') && <TabsTrigger value="database">Database</TabsTrigger>}
        </TabsList>
        <TabsContent value="delivery"><DeliverySettings canEdit={can('settings', 'edit')} /></TabsContent>
        <TabsContent value="roles"><RolesSettings canEdit={can('users', 'edit')} /></TabsContent>
        <TabsContent value="database"><DatabaseSettings canEdit={can('settings', 'edit')} /></TabsContent>
      </Tabs>
    </div>
  );
}
