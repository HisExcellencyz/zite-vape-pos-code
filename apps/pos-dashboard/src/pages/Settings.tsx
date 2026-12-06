import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { PageHeader } from '../components/Common';
import DeliverySettings from '../components/DeliverySettings';
import RolesSettings from '../components/RolesSettings';
import { useAccess } from '../lib/access';

export default function Settings() {
  const { can } = useAccess();
  const tabs = [can('settings') && 'delivery', can('users') && 'roles'].filter(Boolean) as string[];
  if (!tabs.length) return <p className="text-sm text-muted-foreground">Your role has no access to settings.</p>;
  return (
    <div>
      <PageHeader title="Settings" subtitle="Riders, delivery fees, commissions, and who can do what" />
      <Tabs defaultValue={tabs[0]}>
        <TabsList className="mb-4">
          {can('settings') && <TabsTrigger value="delivery">Riders & delivery</TabsTrigger>}
          {can('users') && <TabsTrigger value="roles">Users & roles</TabsTrigger>}
        </TabsList>
        <TabsContent value="delivery"><DeliverySettings canEdit={can('settings', 'edit')} /></TabsContent>
        <TabsContent value="roles"><RolesSettings canEdit={can('users', 'edit')} /></TabsContent>
      </Tabs>
    </div>
  );
}
