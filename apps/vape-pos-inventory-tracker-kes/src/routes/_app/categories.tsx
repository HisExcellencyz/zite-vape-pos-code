import { createFileRoute } from '@tanstack/react-router';
import { Guard } from '../../App';
import CategoriesPage from '../../pages/CategoriesPage';

export const Route = createFileRoute('/_app/categories')({
  component: () => <Guard area="categories"><CategoriesPage /></Guard>,
});
