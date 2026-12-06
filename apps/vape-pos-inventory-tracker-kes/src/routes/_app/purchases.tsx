import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/purchases')({ beforeLoad: () => { throw redirect({ to: '/expenses', replace: true }); } });
