import { createFileRoute } from '@tanstack/react-router';
import { GoHome } from '../../App';

export const Route = createFileRoute('/_app/$')({ component: GoHome });
