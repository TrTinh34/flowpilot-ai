import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';

describe('Stitch UI Primitives (V2-S1-03)', () => {
  it('renders Button variants, loading, and disabled states', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <Button variant="primary" onClick={onClick}>
        Confirm Plan
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Confirm Plan' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="destructive" isLoading>
        Deleting
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: 'Deleting' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('renders Chip selection and removal interaction', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <div>
        <Chip selected>High Priority</Chip>
        <Chip onRemove={onRemove}>maya@northstar.io</Chip>
      </div>,
    );
    expect(screen.getByRole('button', { name: 'High Priority' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Remove maya@northstar.io' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('renders Input error state and FormErrorBanner', () => {
    render(
      <div>
        <Input aria-label="Project key" hasError defaultValue="FP" />
        <FormErrorBanner message="Project key must be at least 3 characters." />
      </div>,
    );
    expect(screen.getByLabelText('Project key')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Project key must be at least 3 characters.');
  });

  it('renders Card, Table, Badges, EmptyState, and ErrorState retry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Q4 Platform Migration</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status="IN_PROGRESS" />
            <PriorityBadge priority="URGENT" />
          </CardContent>
        </Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Configure OAuth2</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState title="No projects yet" description="Create your first project." />
        <ErrorState message="Unable to sync board" onRetry={onRetry} />
      </div>,
    );

    expect(screen.getByText('Q4 Platform Migration')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Urgent')).toBeInTheDocument();
    expect(screen.getByText('Configure OAuth2')).toBeInTheDocument();
    expect(screen.getByText('No projects yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('closes Dialog on Escape and triggers ConfirmDialog confirm', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    const { rerender } = render(
      <Dialog open onClose={onClose} title="Create Workspace">
        <p>Body</p>
      </Dialog>,
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Confirm action"
        description="Proceed?"
        confirmLabel="Proceed"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Proceed' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
