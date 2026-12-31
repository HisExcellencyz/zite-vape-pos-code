import TutorialPlayer from '../components/TutorialPlayer';
import { usePermissions } from '../hooks/usePermissions';
import { STEPS } from '../lib/tutorialData';

export default function Tutorial() {
  const { can } = usePermissions();
  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Tutorial</h1>
        <p className="text-sm text-muted-foreground">Press Play, or pick the lesson you need</p>
      </div>
      <TutorialPlayer steps={STEPS.filter((s) => !s.area || can(s.area, 'view'))} />
    </div>
  );
}
