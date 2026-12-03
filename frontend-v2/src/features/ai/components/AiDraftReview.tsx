import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { aiDraftSchema, type AiDraftFormValues } from '@/features/ai/schemas/ai.schema';
import type { AiDraft } from '@/features/ai/types/ai.types';
import { taskPriorities } from '@/features/task/types/task.types';

export interface AiDraftReviewProps {
  projectName: string;
  draft: AiDraft;
  isConfirming: boolean;
  confirmError: string | null;
  onConfirm: (draft: AiDraft) => void;
  onEditBrief: () => void;
  onDiscard: () => void;
}

export function AiDraftReview({
  projectName,
  draft,
  isConfirming,
  confirmError,
  onConfirm,
  onEditBrief,
  onDiscard,
}: AiDraftReviewProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AiDraftFormValues>({
    resolver: zodResolver(aiDraftSchema),
    defaultValues: {
      tasks: draft.tasks.map((t) => ({
        title: t.title,
        description: t.description,
        priority: t.priority,
        estimatedHours: t.estimatedHours,
        dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'tasks',
  });

  const onSubmit = (values: AiDraftFormValues) => {
    onConfirm({
      tasks: values.tasks.map((t) => ({
        title: t.title.trim(),
        description: t.description.trim(),
        priority: t.priority,
        estimatedHours: Number(t.estimatedHours),
        dueDate: t.dueDate && t.dueDate.trim() !== '' ? t.dueDate.trim() : null,
      })),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs text-primary">DRAFT REVIEW</span>
          <h2 className="font-headline text-xl font-bold text-on-surface">
            Review plan for {projectName} ({fields.length} tasks)
          </h2>
          <p className="text-sm text-on-surface-variant">
            Edit titles, descriptions, priorities, hours, or due dates before persisting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="tertiary"
            size="sm"
            onClick={onEditBrief}
            disabled={isConfirming}
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Edit source brief
          </Button>
          <Button variant="secondary" size="sm" onClick={onDiscard} disabled={isConfirming}>
            Discard Draft
          </Button>
        </div>
      </div>

      <FormErrorBanner message={confirmError} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errors.tasks?.root?.message && (
          <FormErrorBanner message={errors.tasks.root.message} />
        )}

        <div className="space-y-3">
          {fields.map((field, index) => {
            const rowErr = errors.tasks?.[index];
            return (
              <Card key={field.id} variant="elevated" className="p-4">
                <CardHeader className="flex-row items-center justify-between gap-2">
                  <CardDescription className="font-mono text-xs text-outline tabular-nums">
                    Task #{index + 1}
                  </CardDescription>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={fields.length <= 1 || isConfirming}
                    onClick={() => remove(index)}
                    aria-label={`Remove task ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                  </Button>
                </CardHeader>

                <CardContent className="mt-2 space-y-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-on-surface">Title</span>
                    <Input
                      hasError={Boolean(rowErr?.title)}
                      {...register(`tasks.${index}.title`)}
                    />
                    {rowErr?.title && (
                      <span role="alert" className="text-xs text-error">
                        {rowErr.title.message}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-on-surface">Description</span>
                    <Textarea rows={2} {...register(`tasks.${index}.description`)} />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-on-surface">Priority</span>
                      <select
                        className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                        {...register(`tasks.${index}.priority`)}
                      >
                        {taskPriorities.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-on-surface">Estimated hours</span>
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        hasError={Boolean(rowErr?.estimatedHours)}
                        {...register(`tasks.${index}.estimatedHours`, { valueAsNumber: true })}
                      />
                      {rowErr?.estimatedHours && (
                        <span role="alert" className="text-xs text-error">
                          {rowErr.estimatedHours.message}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-on-surface">Due date</span>
                      <Input
                        type="date"
                        hasError={Boolean(rowErr?.dueDate)}
                        {...register(`tasks.${index}.dueDate`)}
                      />
                      {rowErr?.dueDate && (
                        <span role="alert" className="text-xs text-error">
                          {rowErr.dueDate.message}
                        </span>
                      )}
                    </label>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={fields.length >= 30 || isConfirming}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() =>
              append({
                title: '',
                description: '',
                priority: 'MEDIUM',
                estimatedHours: 4,
                dueDate: '',
              })
            }
          >
            Add Task
          </Button>

          <Button
            type="submit"
            variant="primary"
            isLoading={isConfirming}
            leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
          >
            Confirm &amp; Add to Project
          </Button>
        </div>
      </form>
    </div>
  );
}
