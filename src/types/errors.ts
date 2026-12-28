/** A backup file that cannot be used. The message is shown to the student. */
export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupError';
  }
}

export class DuplicateSubjectError extends Error {
  constructor(name: string) {
    super(`You already have a subject called "${name}".`);
    this.name = 'DuplicateSubjectError';
  }
}
