export class DuplicateSubjectError extends Error {
  constructor(name: string) {
    super(`You already have a subject called "${name}".`);
    this.name = 'DuplicateSubjectError';
  }
}
