import { useState, useEffect, useCallback } from 'react';
import { Subject, CreateSubjectDTO } from '@/types/subject';
import { SubjectService } from '@/services/subject.service';

export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadSubjects = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      const data = await SubjectService.getAll();
      setSubjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch subjects');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const addSubject = async (dto: CreateSubjectDTO): Promise<boolean> => {
    try {
      setError(null);
      const newSubject = await SubjectService.create(dto);
      setSubjects((prev) => [newSubject, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add subject');
      return false;
    }
  };

  const deleteSubject = async (id: string): Promise<boolean> => {
    try {
      setError(null);
      await SubjectService.delete(id);
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete subject');
      return false;
    }
  };

  const refresh = () => loadSubjects(true);

  return {
    subjects,
    isLoading,
    isRefreshing,
    error,
    refresh,
    addSubject,
    deleteSubject,
  };
}

