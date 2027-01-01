/**
 * Security Rules Verification Suite (Dirty Dozen Specification)
 * Reference specification matching security_spec.md and firestore.rules.
 *
 * Run against the Firestore emulator when @firebase/rules-unit-testing is installed:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 */
export interface DirtyPayloadCase {
  id: number;
  name: string;
  actor: 'anonymous' | 'owner' | 'owner_unverified' | 'other_user';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyPayloadCase[] = [
  {
    id: 1,
    name: 'Unauthenticated task create',
    actor: 'anonymous',
    operation: 'create',
    path: 'users/u1/tasks/t1',
    payload: { ownerId: 'u1', title: 'Test', description: '', course: '', deadline: '', priority: 'low', completed: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user profile PII read',
    actor: 'other_user',
    operation: 'get',
    path: 'users/u1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user task write',
    actor: 'other_user',
    operation: 'create',
    path: 'users/u1/tasks/t2',
    payload: { ownerId: 'u1', title: 'Inject', description: '', course: '', deadline: '', priority: 'high', completed: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Owner UID spoofing',
    actor: 'owner',
    operation: 'create',
    path: 'users/u1/tasks/t3',
    payload: { ownerId: 'u2', title: 'Spoof', description: '', course: '', deadline: '', priority: 'low', completed: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection',
    actor: 'owner',
    operation: 'create',
    path: 'users/u1/tasks/t4',
    payload: { ownerId: 'u1', title: 'Task', description: '', course: '', deadline: '', priority: 'low', completed: false, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unverified email write',
    actor: 'owner_unverified',
    operation: 'create',
    path: 'users/u1/notes/n1',
    payload: { ownerId: 'u1', title: 'Note', content: 'Body', subject: 'CS', pinned: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID poisoning (invalid characters)',
    actor: 'owner',
    operation: 'create',
    path: 'users/u1/tasks/bad id with spaces',
    payload: { ownerId: 'u1', title: 'Bad', description: '', course: '', deadline: '', priority: 'low', completed: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged createdAt timestamp',
    actor: 'owner',
    operation: 'create',
    path: 'users/u1/notes/n2',
    payload: { ownerId: 'u1', title: 'Note', content: 'Body', subject: '', pinned: false, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable ownerId mutation',
    actor: 'owner',
    operation: 'update',
    path: 'users/u1/tasks/t1',
    payload: { ownerId: 'u2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Invalid enum value poisoning',
    actor: 'owner',
    operation: 'update',
    path: 'users/u1/tasks/t1',
    payload: { priority: 'critical' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Oversized note body (> 8000 chars)',
    actor: 'owner',
    operation: 'create',
    path: 'users/u1/notes/n3',
    payload: { ownerId: 'u1', title: 'Huge', content: 'x'.repeat(8001), subject: '', pinned: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-user unscoped list query',
    actor: 'other_user',
    operation: 'list',
    path: 'users/u1/tasks',
    expected: 'PERMISSION_DENIED',
  },
];
