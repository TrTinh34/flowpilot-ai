import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { aiBriefSchema, type AiBriefFormValues } from '@/features/ai/schemas/ai.schema';
import type { Project } from '@/features/project/api/project.api';

export interface AiPlannerStudioProps {
  projects: Project[];
  selectedProjectId: string;
  onSelectProject: (projectId: string) => void;
  initialBrief: string;
  isGenerating: boolean;
  generationError: string | null;
  onSubmitBrief: (brief: string) => void;
  onRetryReset: () => void;
}

export function AiPlannerStudio({
  projects,
  selectedProjectId,
  onSelectProject,
  initialBrief,
  isGenerating,
  generationError,
  onSubmitBrief,
  onRetryReset,
}: AiPlannerStudioProps) {
  const [briefLength, setBriefLength] = useState(initialBrief.length);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AiBriefFormValues>({
    resolver: zodResolver(aiBriefSchema),
    defaultValues: { brief: initialBrief },
  });

  if (isGenerating) {
    return (
      <Card variant="elevated" className="p-8 text-center">
        <div
          role="status"
          aria-live="polite"
          className="mx-auto flex max-w-md flex-col items-center gap-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-variant text-primary">
            <Sparkles className="h-6 w-6 animate-pulse" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-headline text-xl font-semibold text-on-surface">
              Generating draft plan...
            </h2>
            <p className="text-sm text-on-surface-variant">
              Analyzing your project brief and structuring tasks, priorities, and due dates.
            </p>
          </div>
          <div className="h-1.5 w-56 overflow-hidden rounded-full bg-surface-container-high">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card variant="elevated" className="lg:col-span-8 p-6">
        <CardHeader>
          <CardTitle className="font-headline text-xl">Describe what you want to build</CardTitle>
          <CardDescription>
            AI Planner generates a structured draft of tasks for the selected project. You can
            review and edit every task before confirming.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-5 space-y-4">
          {generationError && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-error/40 bg-error-container/50 p-4 text-sm text-on-error-container"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-semibold">Plan generation failed</div>
                  <p className="mt-0.5">{generationError}</p>
                </div>
              </div>
              <div>
                <Button variant="secondary" size="sm" onClick={onRetryReset}>
                  Dismiss &amp; Edit Brief
                </Button>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit((values) => onSubmitBrief(values.brief))}
            noValidate
            className="space-y-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Target project</span>
              <select
                aria-label="Target project"
                value={selectedProjectId}
                onChange={(e) => onSelectProject(e.target.value)}
                className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.status})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface">Project brief</span>
                <span className="font-mono text-[11px] text-outline tabular-nums">
                  {briefLength} / 20000
                </span>
              </div>
              <Textarea
                rows={6}
                placeholder="Outline goals, deliverables, constraints, and key milestones..."
                hasError={Boolean(errors.brief)}
                {...register('brief', {
                  onChange: (event) => setBriefLength(event.target.value.length),
                })}
              />
              {errors.brief && (
                <span role="alert" className="text-xs text-error">
                  {errors.brief.message}
                </span>
              )}
            </label>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                disabled={!selectedProjectId}
                leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              >
                Generate Draft Plan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card variant="subtle" className="lg:col-span-4 p-6 h-fit">
        <CardHeader>
          <CardTitle className="text-base">How AI Planner works</CardTitle>
        </CardHeader>
        <CardContent className="mt-3 space-y-3 text-sm text-on-surface-variant">
          <p>1. Select a project inside your active workspace.</p>
          <p>2. Enter objectives, technical requirements, and timeline constraints.</p>
          <p>
            3. Review, edit, add, or remove proposed tasks before confirming them to the project
            board.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
