import { useId, useState } from 'react';
import { CheckSquare, FolderKanban, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components/common/Avatar';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { Task } from '../types/task.types';
import { taskPriorities, taskStatusLabels } from '../types/task.types';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';

export function TaskList({
  tasks,
  assignees,
  showProject = false,
}: {
  tasks: Task[];
  assignees?: ReadonlyMap<string, string>;
  showProject?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const searchId = useId();
  const statusId = useId();
  const priorityId = useId();
  const summaryId = useId();
  const visible = tasks.filter(
    (task) =>
      (!status || task.status === status) &&
      (!priority || task.priority === priority) &&
      task.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );

  return (
    <section aria-label="Task list" className="space-y-4">
      <div
        className="workspace-toolbar grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end"
        aria-describedby={summaryId}
      >
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor={searchId} className="text-xs font-medium text-muted-foreground">
            Search this page
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={searchId}
              name="search"
              type="search"
              placeholder="Filter by task title…"
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:contents">
          <div className="grid min-w-0 gap-1.5 sm:min-w-[9rem]">
            <Label htmlFor={statusId} className="text-xs font-medium text-muted-foreground">
              Status
            </Label>
            <Select
              id={statusId}
              name="status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              {Object.entries(taskStatusLabels).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid min-w-0 gap-1.5 sm:min-w-[9rem]">
            <Label htmlFor={priorityId} className="text-xs font-medium text-muted-foreground">
              Priority
            </Label>
            <Select
              id={priorityId}
              name="priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option value="">All priorities</option>
              {taskPriorities.map((value) => (
                <option key={value} value={value}>
                  {value[0] + value.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>
      <p id={summaryId} className="text-caption tabular-nums" role="status">
        {visible.length} of {tasks.length} tasks on this page
      </p>
      {visible.length > 0 ? (
        <div
          className="record-list overflow-x-auto"
          role="region"
          aria-label="Task table"
          tabIndex={0}
        >
          <table className="task-table text-sm" aria-label="Tasks on this page">
            <thead className="workspace-column-labels">
              <tr>
                <th scope="col">Task</th>
                {showProject && <th scope="col">Project</th>}
                <th scope="col">Status</th>
                <th scope="col">Priority</th>
                {assignees && <th scope="col">Assignee</th>}
                <th scope="col">Due date</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((task) => {
                const assigneeName = task.assigneeId
                  ? (assignees?.get(task.assigneeId) ?? 'Assigned member')
                  : 'Unassigned';
                return (
                  <tr key={task.id}>
                    <td className="w-full min-w-40 wrap-anywhere">
                      <Link
                        to={`/tasks/${task.id}`}
                        className="font-semibold hover:text-action-link hover:underline"
                      >
                        {task.title}
                      </Link>
                    </td>
                    {showProject && (
                      <td className="whitespace-nowrap">
                        <Link
                          to={`/projects/${task.projectId}`}
                          className="inline-flex items-center gap-1.5 font-medium text-action-link hover:underline"
                          aria-label={`Open project for ${task.title}`}
                        >
                          <FolderKanban className="size-3.5" aria-hidden="true" />
                          Open project
                        </Link>
                      </td>
                    )}
                    <td className="whitespace-nowrap">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="whitespace-nowrap">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    {assignees && (
                      <td className="min-w-28">
                        <span className="inline-flex items-center gap-1.5 wrap-anywhere">
                          {task.assigneeId && <Avatar name={assigneeName} size="xs" />}
                          {assigneeName}
                        </span>
                      </td>
                    )}
                    <td className="whitespace-nowrap tabular-nums text-muted-foreground">
                      {task.dueDate ? (
                        <time dateTime={task.dueDate}>Due {task.dueDate.slice(0, 10)}</time>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          compact
          icon={CheckSquare}
          title="No matching tasks."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatus('');
                setPriority('');
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}
    </section>
  );
}
