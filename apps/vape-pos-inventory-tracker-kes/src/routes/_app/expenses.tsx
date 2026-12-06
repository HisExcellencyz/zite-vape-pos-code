import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import ExpensesPage from '../../pages/ExpensesPage';

export const Route = createFileRoute('/_app/expenses')({
  component: () => <Guard area="expenses" alt="purchases"><ExpensesPage /></Guard>,
});
