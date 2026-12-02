import { ClipboardList, Columns3, Sparkles } from 'lucide-react';

const workflow = [
  {
    title: 'Shape the brief',
    description: 'Capture the work and its constraints.',
    icon: ClipboardList,
  },
  {
    title: 'Review the plan',
    description: 'Edit the AI draft before creating tasks.',
    icon: Sparkles,
  },
  {
    title: 'Move work forward',
    description: 'Keep ownership and progress visible on the board.',
    icon: Columns3,
  },
];

export function AuthHeroPanel() {
  return (
    <aside className="hidden min-w-0 items-center border-l border-border bg-[var(--auth-panel)] px-10 py-12 text-[var(--auth-panel-foreground)] lg:flex xl:px-16">
      <div className="w-full max-w-lg space-y-7">
        <h2 className="text-3xl font-semibold tracking-tight">From brief to board</h2>
        <ol className="record-list divide-y divide-border text-card-foreground">
          {workflow.map(({ title, description, icon: Icon }) => (
            <li key={title} className="flex items-start gap-3 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius)] bg-nav-selected text-nav-selected-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-secondary">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
