import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import IncomePage from '../../pages/IncomePage';

export const Route = createFileRoute('/_app/income')({
  component: () => <Guard area="income"><IncomePage /></Guard>,
});
