import { useState } from 'react';
import { ArrowLeftRight, AlertTriangle } from 'lucide-react';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { WorkspaceMember } from '@/features/workspace/api/workspace.api';
import { extractApiErrorMessage } from '@/services/api-client';

export interface TransferOwnershipDialogProps {
  open: boolean;
  onClose: () => void;
  workspaceName: string;
  currentOwnerLabel: string;
  eligibleMembers: WorkspaceMember[];
  onTransfer: (targetUserId: string) => Promise<void>;
}

export function TransferOwnershipDialog({
  open,
  onClose,
  workspaceName,
  currentOwnerLabel,
  eligibleMembers,
  onTransfer,
}: TransferOwnershipDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState(eligibleMembers[0]?.userId ?? '');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveTargetId = eligibleMembers.some((m) => m.userId === selectedUserId)
    ? selectedUserId
    : eligibleMembers[0]?.userId ?? '';

  const handleClose = () => {
    if (submitting) return;
    setConfirmed(false);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveTargetId || !confirmed || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await onTransfer(effectiveTargetId);
      setConfirmed(false);
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Transfer workspace ownership"
      description={workspaceName}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-xs">
          <span className="font-medium text-on-surface-variant">Current Owner</span>
          <span className="font-semibold text-on-surface">{currentOwnerLabel}</span>
        </div>

        <div className="rounded-[var(--radius-md)] border border-warning/40 bg-warning-container/40 p-3.5 text-xs text-on-surface space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            What happens when you transfer ownership
          </div>
          <ul className="list-disc pl-5 space-y-1 text-on-surface-variant">
            <li>The new owner gains full workspace ownership authority.</li>
            <li>Your role will change from Owner to Admin.</li>
            <li>Only the new owner can transfer ownership back to you.</li>
          </ul>
        </div>

        <FormErrorBanner message={error} />

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-on-surface">Select new owner</span>
          <select
            value={effectiveTargetId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            disabled={eligibleMembers.length === 0 || submitting}
            className="h-10 rounded-[var(--radius-default)] border border-outline-variant/80 bg-surface-container-lowest px-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {eligibleMembers.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.user.displayName} ({member.role})
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-start gap-2.5 text-xs text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            disabled={submitting}
            className="mt-0.5 h-4 w-4 rounded border-outline-variant accent-primary"
          />
          <span>
            I understand that transferring ownership of <strong>{workspaceName}</strong> takes effect
            immediately.
          </span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant/40">
          <Button type="button" variant="tertiary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={!effectiveTargetId || !confirmed}
            isLoading={submitting}
            leftIcon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
          >
            Transfer Ownership
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
