import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { projectOverviewKey } from '@/features/dashboard/api/dashboard.api';
import type { Project } from '@/features/project/api/project.api';
import { extractApiErrorMessage } from '@/services/api-client';
import { cn } from '@/utils/cn.util';
import { confirmAiPlan, generateAiPlan } from '../api/ai.api';
import { useAiPlanPolling } from '../hooks/useAiPlanPolling';
import type { AiDraft } from '../types/ai.types';
import { AiBriefForm } from './AiBriefForm';
import { AiPlanDraftEditor } from './AiPlanDraftEditor';

const steps = ['1. Brief', '2. Generate', '3. Review & Edit', '4. Confirmed'];
const failureMessages: Record<string, string> = {
  AI_TIMEOUT: 'Plan generation timed out.',
  AI_INVALID_OUTPUT: 'The provider returned an invalid draft.',
  AI_PROVIDER_FAILED: 'The provider could not generate a draft.',
  AI_PROJECT_UNAVAILABLE: 'The project is no longer available for planning.',
};

export function AiPlanWorkflow({ project, revision }: { project: Project; revision: number }) {
  const client = useQueryClient();
  const generate = useMutation({
    mutationFn: (brief: string) => generateAiPlan(project.id, brief),
    retry: false,
  });
  const planId = generate.data?.planId ?? null;
  const plan = useAiPlanPolling(revision, planId);
  const confirm = useMutation({
    retry: false,
    mutationFn: ({ id, draft }: { id: string; draft: AiDraft }) => confirmAiPlan(id, draft),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['project-tasks', revision, project.id] }),
        client.invalidateQueries({ queryKey: ['project-board', revision, project.id] }),
        client.invalidateQueries({ queryKey: projectOverviewKey(revision, project.id) }),
      ]);
    },
  });
  const result = confirm.data?.taskIds ?? plan.data?.resultIds;
  const activeStep = result
    ? 3
    : plan.data?.status === 'READY'
      ? 2
      : generate.isPending || planId
        ? 1
        : 0;
  const waiting =
    generate.isPending ||
    (Boolean(planId) && (plan.isPending || plan.data?.status === 'GENERATING'));
  const generating = waiting && !plan.isError;

  function reset() {
    generate.reset();
    confirm.reset();
  }

  return (
    <>
      <nav aria-label="AI workflow steps">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step}
              aria-current={index === activeStep ? 'step' : undefined}
              className={cn(
                'rounded-[var(--radius)] border px-3 py-2 text-xs font-medium',
                index === activeStep
                  ? 'border-[var(--ai-border)] bg-[var(--ai-bg)] text-[var(--ai-text)]'
                  : 'border-border bg-card text-muted-foreground',
              )}
            >
              {step}
            </li>
          ))}
        </ol>
      </nav>
      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
        <section
          aria-label="Brief input"
          className="min-w-0 rounded-[var(--radius-md)] border border-border bg-card p-4 sm:p-5"
        >
          <AiBriefForm
            busy={generating || confirm.isPending}
            canGenerate={!planId}
            onGenerate={generate.mutate}
            onReset={reset}
          />
        </section>
        <section aria-label="Plan workspace" className="min-w-0">
          {!planId && generate.isIdle && (
            <EmptyState
              icon={Sparkles}
              title="Start with a project brief"
              description="Generate a draft, review the tasks, then confirm to add them to the project."
            />
          )}
          {generating && <LoadingState label="Generating AI project plan" variant="cards" />}
          {generate.isError && (
            <ErrorState
              title="Could not start plan generation"
              message={extractApiErrorMessage(generate.error)}
              onRetry={() => {
                if (generate.variables) generate.mutate(generate.variables);
              }}
            />
          )}
          {planId && plan.isError && (
            <ErrorState
              title="Could not load the plan"
              message={extractApiErrorMessage(plan.error)}
              onRetry={() => void plan.refetch()}
            />
          )}
          {plan.data?.status === 'FAILED' && !plan.isError && (
            <ErrorState
              title="Plan generation failed"
              message={
                failureMessages[plan.data.errorCode ?? ''] ?? 'The plan could not be generated.'
              }
              onRetry={() => {
                if (generate.variables) generate.mutate(generate.variables);
              }}
            />
          )}
          {planId &&
            plan.data?.status === 'READY' &&
            plan.data.draft &&
            !result &&
            !plan.isError && (
              <AiPlanDraftEditor
                key={planId}
                draft={plan.data.draft}
                projectName={project.name}
                confirming={confirm.isPending}
                onConfirm={async (draft) => {
                  await confirm.mutateAsync({ id: planId, draft });
                }}
              />
            )}
          {result && (
            <section className="space-y-4 rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-5">
              <div role="status" className="flex items-start gap-3 text-[var(--success-text)]">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
                  <h2 className="text-section-title">Plan confirmed</h2>
                  <p className="text-sm">
                    {result.length} {result.length === 1 ? 'task added' : 'tasks added'} to{' '}
                    {project.name}.
                  </p>
                </div>
              </div>
              <Button asChild variant="outline">
                <Link to={`/projects/${project.id}/tasks`}>View project tasks</Link>
              </Button>
            </section>
          )}
        </section>
      </div>
    </>
  );
}
