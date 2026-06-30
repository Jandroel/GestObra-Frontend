import type { RoleName } from '../../core/auth/models/auth.models';
import type { ProjectStatus } from '../../features/projects/models/project.models';

export interface UserBrief {
  id: string;
  fullName: string;
  email: string;
  roles?: RoleName[];
}

export interface ProjectBrief {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
}
