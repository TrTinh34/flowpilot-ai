import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2, Sparkles } from 'lucide-react';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { FieldLabel } from '@/components/ui/field-label';
import { Textarea } from '@/components/ui/textarea';
import { aiBriefSchema } from '../schemas/ai.schema';

export function AiBriefForm({
  busy,
  canGenerate,
  onGenerate,
  onReset,
}: {
  busy: boolean;
  canGenerate: boolean;
  onGenerate: (brief: string) => void;
  onReset: () => void;
}) {
  const id = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(aiBriefSchema),
    defaultValues: { brief: '' },
  });
  const error = errors.brief?.message;
  return (
    <form
      onSubmit={handleSubmit(({ brief }) => {
        if (canGenerate && !busy) onGenerate(brief);
      })}
      noValidate
      aria-busy={busy}
      className="space-y-4"
    >
      <h2 className="text-section-title">Project brief</h2>
      <FieldLabel htmlFor={id} label="Brief">
        <Textarea
          id={id}
          rows={7}
          maxLength={8000}
          required
          placeholder="Describe the goals, team and milestones."
          disabled={busy || !canGenerate}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...register('brief')}
        />
        {error && (
          <div id={`${id}-error`}>
            <FormErrorBanner message={error} />
          </div>
        )}
      </FieldLabel>
      {canGenerate ? (
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? (
            <Loader2 className="motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles aria-hidden="true" />
          )}
          {busy ? 'Generating…' : 'Generate Plan'}
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={busy}
          onClick={onReset}
        >
          Start over
        </Button>
      )}
    </form>
  );
}
