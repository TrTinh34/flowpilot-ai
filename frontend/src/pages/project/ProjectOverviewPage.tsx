import { useParams } from 'react-router-dom';
import { ProjectOverviewWorkspace } from '@/features/dashboard/components/ProjectOverviewWorkspace';

export function ProjectOverviewPage() {
  const { projectId = '' } = useParams();
  return <ProjectOverviewWorkspace key={projectId} projectId={projectId} />;
}
