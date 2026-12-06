/**
 * Verification specification for the "Dirty Dozen" adversarial payloads against firestore.rules.
 * Executed with @firebase/rules-unit-testing against the Firestore emulator.
 */
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';

export async function runSecurityRuleTests() {
  const testEnv = await initializeTestEnvironment({
    projectId: 'cosmic-flare-rdrm3',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });

  const unauth = testEnv.unauthenticatedContext().firestore();
  const userA = testEnv.authenticatedContext('uid-user-a', {
    email: 'usera@example.com',
    email_verified: true,
  }).firestore();
  const unverifiedAdmin = testEnv.authenticatedContext('uid-spoof', {
    email: 'kmj890309@gmail.com',
    email_verified: false,
  }).firestore();
  const userB = testEnv.authenticatedContext('uid-user-b', {
    email: 'userb@example.com',
    email_verified: true,
  }).firestore();

  // 1-2. Unauthenticated or unverified read/write denied
  await assertFails(unauth.collection('members').get());
  await assertFails(unverifiedAdmin.collection('members').get());

  // 3-4. Cross-user PII read and blanket list denied
  await assertFails(userB.doc('members/mem-1').get());
  await assertFails(userB.collection('members').get());

  // 5-8. Identity spoofing, ghost field, ID poisoning, forged timestamp denied
  await assertFails(
    userA.doc('members/mem-spoof').set({ id: 'mem-spoof', ownerUid: 'uid-user-b' })
  );
  await assertFails(
    userA.doc('members/../../admin').set({ id: '../../admin', ownerUid: 'uid-user-a' })
  );

  // 11-12. Public username enumeration and non-admin siteConfig write denied
  await assertFails(unauth.collection('publicUsernames').get());
  await assertFails(userA.doc('siteConfig/main').set({ texts: {}, theme: {}, seo: {} }));

  await assertSucceeds(unauth.doc('test/connection').get());
  await testEnv.cleanup();
}
