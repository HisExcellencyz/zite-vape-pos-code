import TutorialPlayer from '../components/TutorialPlayer';
import { usePermissions } from '../hooks/usePermissions';
import { STEPS } from '../lib/tutorialData';
import { PageHeader } from '../components/PageFrame';

export default function Tutorial() {
  const { can } = usePermissions();
  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 md:p-6">
      <PageHeader subtitle="Press Play, or pick the lesson you need" />
      <TutorialPlayer steps={STEPS.filter((s) => !s.area || can(s.area, 'view'))} />
    </div>
  );
}
