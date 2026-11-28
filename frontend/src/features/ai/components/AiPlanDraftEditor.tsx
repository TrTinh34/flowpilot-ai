import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { FieldLabel } from '@/components/ui/field-label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { taskPriorities } from '@/features/task/types/task.types';
import { aiDraftSchema } from '../schemas/ai.schema';
import type { AiDraft } from '../types/ai.types';

export function AiPlanDraftEditor({
  draft,
  projectName,
  confirming,
  onConfirm,
}: {
  draft: AiDraft;
  projectName: string;
  confirming: boolean;
  onConfirm: (draft: AiDraft) => Promise<void>;
}) {
  const id = useId();
  const [confirmation, setConfirmation] = useState<AiDraft>();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(aiDraftSchema),
    defaultValues: draft,
  });
  const { fields, remove } = useFieldArray({ control, name: 'tasks' });
  const review = handleSubmit(setConfirmation);

  return (
    <form noValidate onSubmit={review} className="space-y-4" aria-busy={confirming}>
      <div>
        <h2 className="text-section-title">Review & edit</h2>
        <p className="text-secondary">
          Edit the draft tasks before creating them in {projectName}.
        </p>
      </div>

      <FormErrorBanner message={errors.tasks?.root?.message ?? errors.tasks?.message} />
      {fields.map((field, index) => {
        const prefix = `${id}-${field.id}`;
        const error = errors.tasks?.[index];
        return (
          <fieldset
            key={field.id}
            disabled={confirming}
            className="min-w-0 space-y-3 rounded-[var(--radius-md)] border border-border bg-card p-4"
          >
            <legend className="px-1 text-sm font-semibold">Task {index + 1}</legend>
            <FieldLabel label="Title" htmlFor={`${prefix}-title`}>
              <Input
                id={`${prefix}-title`}
                required
                aria-invalid={Boolean(error?.title)}
                aria-describedby={error?.title ? `${prefix}-title-error` : undefined}
                {...register(`tasks.${index}.title`)}
              />
              {error?.title && (
                <p id={`${prefix}-title-error`} className="text-xs text-[var(--color-error-text)]">
                  {error.title.message}
                </p>
              )}
            </FieldLabel>
            <FieldLabel label="Description" htmlFor={`${prefix}-description`}>
              <Textarea
                id={`${prefix}-description`}
                rows={2}
                {...register(`tasks.${index}.description`)}
              />
            </FieldLabel>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <FieldLabel label="Priority" htmlFor={`${prefix}-priority`}>
                <Select id={`${prefix}-priority`} {...register(`tasks.${index}.priority`)}>
                  {taskPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority[0] + priority.slice(1).toLowerCase()}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
              <FieldLabel label="Estimated hours" htmlFor={`${prefix}-hours`}>
                <Input
                  id={`${prefix}-hours`}
                  type="number"
                  min={0}
                  step="any"
                  required
                  aria-invalid={Boolean(error?.estimatedHours)}
                  aria-describedby={error?.estimatedHours ? `${prefix}-hours-error` : undefined}
                  {...register(`tasks.${index}.estimatedHours`, { valueAsNumber: true })}
                />
                {error?.estimatedHours && (
                  <p
                    id={`${prefix}-hours-error`}
                    className="text-xs text-[var(--color-error-text)]"
                  >
                    {error.estimatedHours.message}
                  </p>
                )}
              </FieldLabel>
              <FieldLabel label="Due date" htmlFor={`${prefix}-date`}>
                <Input
                  id={`${prefix}-date`}
                  type="date"
                  aria-invalid={Boolean(error?.dueDate)}
                  aria-describedby={error?.dueDate ? `${prefix}-date-error` : undefined}
                  {...register(`tasks.${index}.dueDate`, { setValueAs: (value) => value || null })}
                />
                {error?.dueDate && (
                  <p id={`${prefix}-date-error`} className="text-xs text-[var(--color-error-text)]">
                    {error.dueDate.message}
                  </p>
                )}
              </FieldLabel>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={fields.length === 1}
              onClick={() => remove(index)}
              aria-label={`Remove task ${index + 1}`}
            >
              <Trash2 aria-hidden="true" /> Remove
            </Button>
          </fieldset>
        );
      })}

      <ConfirmDialog
        title="Create project tasks"
        description={`Create ${fields.length} tasks in “${projectName}”?`}
        confirmLabel="Create tasks"
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (open) void review();
          else setConfirmation(undefined);
        }}
        onConfirm={async () => {
          if (confirmation) await onConfirm(confirmation);
        }}
        trigger={
          <Button type="button" disabled={confirming}>
            <CheckCircle2 aria-hidden="true" /> Confirm Plan
          </Button>
        }
      />
    </form>
  );
}
