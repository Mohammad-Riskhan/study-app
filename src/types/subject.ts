export interface Subject {
  id: string;
  name: string;
  color: string; // Hex code, e.g., '#4F46E5'
  createdAt: string; // ISO date string
  assignmentCount?: number;
}

export type CreateSubjectDTO = Omit<Subject, 'id' | 'createdAt' | 'assignmentCount'>;

