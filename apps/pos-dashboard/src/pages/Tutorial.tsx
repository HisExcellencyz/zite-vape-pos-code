import { PageHeader } from '../components/Common';
import TutorialPlayer from '../components/TutorialPlayer';
import { useAccess } from '../lib/access';
import { STEPS } from '../lib/tutorialData';

export default function Tutorial() {
  const { can } = useAccess();
  return (
    <div>
      <PageHeader subtitle="Press Play, or pick the lesson you need" />
      <TutorialPlayer steps={STEPS.filter((s) => !s.area || can(s.area))} />
    </div>
  );
}
