import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AuthLayout } from '@/layouts/AuthLayout';

export function FoundationRoutePage({
  title,
  sprint,
  description,
}: {
  title: string;
  sprint: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs text-primary">{sprint}</span>
          <h1 className="font-headline text-2xl font-semibold tracking-tight text-on-surface">
            {title}
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/ai/planner">
            <Button variant="primary" leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}>
              Open AI Planner
            </Button>
          </Link>
        </div>
      </div>

      {/* Stitch Design System Foundation Preview Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Design System Tokens</CardTitle>
            <CardDescription>Deep Forest Teal &amp; Warm Alabaster</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Chip selected>Primary #00433D</Chip>
            <Chip>Alabaster #FBF9F6</Chip>
            <StatusBadge status="IN_PROGRESS" />
            <PriorityBadge priority="HIGH" />
          </CardContent>
        </Card>

        <Card variant="interactive">
          <CardHeader>
            <CardTitle>Application Shell</CardTitle>
            <CardDescription>Top Command Bar + Contextual Sub-bar</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-on-surface-variant">
              Use <span className="font-mono text-xs">Ctrl+K / ⌘K</span> to open client-side quick navigation.
            </p>
            <Link
              to="/projects/demo-project/board"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Preview Project Sub-bar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card variant="subtle">
          <CardHeader>
            <CardTitle>Form &amp; Input Foundation</CardTitle>
            <CardDescription>Instrument Sans &amp; Space Mono</CardDescription>
          </CardHeader>
          <CardContent>
            <Input aria-label="Sample input" placeholder="e.g., Finalize API rate limiting" />
          </CardContent>
        </Card>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Due</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">Configure OAuth2 token refresh</TableCell>
            <TableCell>
              <StatusBadge status="IN_PROGRESS" />
            </TableCell>
            <TableCell>
              <PriorityBadge priority="HIGH" />
            </TableCell>
            <TableCell className="font-mono text-xs text-on-surface-variant tabular-nums">Dec 06</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

export function FoundationAuthPage({ mode }: { mode: 'login' | 'register' }) {
  return (
    <AuthLayout>
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>{mode === 'login' ? 'Sign in to FlowPilot AI' : 'Create your account'}</CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'V2-S1 Foundation Auth Shell — Full authentication form scheduled for V2-S2-01.'
              : 'V2-S1 Foundation Auth Shell — Registration flow scheduled for V2-S2-01.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input type="email" placeholder="alex@northstar.io" aria-label="Work email" />
          <Input type="password" placeholder="••••••••" aria-label="Password" />
          <Button className="w-full" variant="primary" disabled>
            {mode === 'login' ? 'Sign In to Workspace (V2-S2)' : 'Create Account (V2-S2)'}
          </Button>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}

export function FoundationNotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="max-w-md text-center">
        <CardHeader>
          <span className="mx-auto mb-2 rounded-full bg-surface-container px-3 py-1 font-mono text-xs font-bold text-primary">
            404
          </span>
          <CardTitle>Page not found</CardTitle>
          <CardDescription>The page you are looking for does not exist or has been moved.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-2">
          <Link to="/dashboard">
            <Button variant="primary">Back to Dashboard</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
