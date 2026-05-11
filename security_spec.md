# Security Specification for Online Service App

## Data Invariants
- **Users**: Users can manage their own profile but cannot change their role.
- **Services**: Only admins can manage services. Services are public for reading.
- **Applications**: Users can create applications for themselves. They can only update their own applications if the status is `need_more_documents`. Admins can update status and remarks.
- **Audit Logs**: Only admins can create and read audit logs. Logs are immutable once created.

## The "Dirty Dozen" (Attack Payloads)

1. **Role Escalation**: User tries to update their own `role` to `admin`.
2. **Identity Spoofing**: User tries to create an application with `user_id` of another user.
3. **Unauthorized Status Update**: User tries to update their application status to `accepted`.
4. **Ownership Theft**: User tries to update `user_id` of an existing application.
5. **Denial of Wallet (Shadow Field)**: User tries to inject a 1MB "ghost field" into a document.
6. **Bypassing Immutability**: User tries to change `created_at` on an existing document.
7. **Cross-User Data Access**: User tries to 'get' an application document belonging to someone else.
8. **Admin Impersonation**: User tries to write to `audit_logs`.
9. **Invalid ID Poisoning**: Attacker tries to use a 2KB string as a document ID.
10. **Service Manipulation**: Non-admin tries to update service pricing or details.
11. **Terminal State Break**: User tries to update an application that is already `completed`.
12. **PII Leak**: Unauthorized user tries to list all user profiles.

## Test Runner (firestore.rules.test.ts)
```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, collection, addDoc } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'online-service-1ca44',
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe('User Rules', () => {
  it('should prevent self-elevation of role', async () => {
    const alice = testEnv.authenticatedContext('alice', { email: 'alice@test.com' });
    const db = alice.firestore();
    
    // Create initial profile
    await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'users', 'alice'), {
            full_name: 'Alice',
            email: 'alice@test.com',
            role: 'user'
        });
    });

    await assertFails(updateDoc(doc(db, 'users', 'alice'), {
        role: 'admin'
    }));
  });
});

describe('Application Rules', () => {
  it('should prevent creating application for another user', async () => {
    const alice = testEnv.authenticatedContext('alice');
    const db = alice.firestore();
    await assertFails(addDoc(collection(db, 'applications'), {
        user_id: 'bob',
        status: 'submitted'
    }));
  });
});
```
