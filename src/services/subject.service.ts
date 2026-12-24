import { Subject, CreateSubjectDTO } from '@/types/subject';

// In-memory mock data (simulating database records)
let mockSubjects: Subject[] = [
  {
    id: 'sub-1',
    name: 'Data Structures & Algorithms',
    color: '#3B82F6', // Blue
    createdAt: new Date().toISOString(),
    assignmentCount: 3,
  },
  {
    id: 'sub-2',
    name: 'Database Management Systems',
    color: '#10B981', // Emerald green
    createdAt: new Date().toISOString(),
    assignmentCount: 2,
  },
  {
    id: 'sub-3',
    name: 'Software Architecture',
    color: '#8B5CF6', // Purple
    createdAt: new Date().toISOString(),
    assignmentCount: 4,
  },
  {
    id: 'sub-4',
    name: 'Mobile Application Development',
    color: '#F59E0B', // Amber
    createdAt: new Date().toISOString(),
    assignmentCount: 1,
  },
];

const SIMULATED_DELAY_MS = 600;

export const SubjectService = {
  /**
   * Fetch all subjects (Simulates GET /api/subjects)
   */
  async getAll(): Promise<Subject[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([...mockSubjects]);
      }, SIMULATED_DELAY_MS);
    });
  },

  /**
   * Create a new subject (Simulates POST /api/subjects)
   */
  async create(dto: CreateSubjectDTO): Promise<Subject> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newSubject: Subject = {
          id: `sub-${Date.now()}`,
          name: dto.name,
          color: dto.color,
          createdAt: new Date().toISOString(),
          assignmentCount: 0,
        };
        mockSubjects = [newSubject, ...mockSubjects];
        resolve(newSubject);
      }, SIMULATED_DELAY_MS);
    });
  },

  /**
   * Delete a subject by id (Simulates DELETE /api/subjects/{id})
   */
  async delete(id: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        mockSubjects = mockSubjects.filter((s) => s.id !== id);
        resolve(true);
      }, SIMULATED_DELAY_MS);
    });
  },
};

