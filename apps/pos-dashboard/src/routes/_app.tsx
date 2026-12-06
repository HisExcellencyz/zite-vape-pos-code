import { createFileRoute, redirect } from '@tanstack/react-router';
import { loginHref } from 'zitejs/start';
import App from '../App';

// Every page is for the signed-in team: visitors are sent to sign in first.
export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  beforeLoad: ({ context, location }) => {
    if (!context.user) throw redirect({ href: loginHref(location.href), reloadDocument: true });
    return { user: context.user };
  },
  component: App,
});
