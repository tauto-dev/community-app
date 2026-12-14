import { BaseEntity } from '../common.types';
import type { components } from '../generated/tenant';

type Schemas = components['schemas'];

/** List rows carry the summary; description/plays only come from the detail endpoint. */
export type Project = BaseEntity &
  Schemas['ProjectSummary'] &
  Partial<Pick<Schemas['ProjectOut'], 'description' | 'plays'>>;

export interface ProjectFormData {
  name: string;
  description?: string;
  url?: string;
  branch?: string;
  path?: string;
  credential?: string;
}

export interface ProjectFormProps {
  mode: 'create' | 'update';
  namespace: string;
  initialData?: Project;
  credentials?: Array<{ name: string }>;
  onSuccess?: () => void;
}
