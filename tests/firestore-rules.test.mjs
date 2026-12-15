import {readFile} from 'node:fs/promises';
import {before, after, test} from 'node:test';
import assert from 'node:assert/strict';
import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing';

const projectId='practiceforexam-rules-test';
let env;
before(async()=>{
  env=await initializeTestEnvironment({projectId,firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
  await env.withSecurityRulesDisabled(async context=>{
    const db=context.firestore();
    await db.doc('users/student-a').set({studentIds:['STUDENT_A'],activeStudentIds:['STUDENT_A'],status:'active',schemaVersion:5});
    await db.doc('users/student-b').set({studentIds:['STUDENT_B'],activeStudentIds:['STUDENT_B'],status:'active',schemaVersion:5});
    await db.doc('users/disabled').set({studentIds:['DISABLED'],activeStudentIds:[],status:'disabled',schemaVersion:5});
    await db.doc('users/student-a/students/STUDENT_A').set({studentId:'STUDENT_A',status:'active'});
    await db.doc('users/student-b/students/STUDENT_B').set({studentId:'STUDENT_B',status:'active'});
    await db.doc('users/disabled/students/DISABLED').set({studentId:'DISABLED',status:'disabled'});
  });
});
after(async()=>env?.cleanup());

const session={
  sessionId:'session-1',subjectId:'math',mode:'random',startTime:'2026-12-14T10:00:00.000Z',
  endTime:null,totalQuestions:1,answeredQuestions:1,correctAnswers:1,incorrectAnswers:0,
  score:100,durationSeconds:15,status:'running',questionBankVersion:4,
  answers:[{questionId:'math-q1',answer:'4',correctness:true,attemptedAt:'2026-12-14T10:00:15.000Z'}]
};

test('unauthenticated and unauthorized accounts cannot read learning data',async()=>{
  const path='users/student-a/students/STUDENT_A/subjects/math/sessions/session-1';
  await assertFails(env.unauthenticatedContext().firestore().doc(path).get());
  await assertFails(env.authenticatedContext('unprovisioned').firestore().doc(path).get());
  await assertFails(env.authenticatedContext('student-b').firestore().doc(path).get());
});

test('authorized student can write own session and statistics only',async()=>{
  const db=env.authenticatedContext('student-a').firestore();
  await assertSucceeds(db.doc('users/student-a/students/STUDENT_A/subjects/math/sessions/session-1').set(session));
  await assertSucceeds(db.doc('users/student-a/students/STUDENT_A/subjects/math/statistics/math-q1').set({
    questionId:'math-q1',totalAttempts:1,correctCount:1,incorrectCount:0,lastAnswer:'4',lastResult:true,lastAttemptedAt:session.answers[0].attemptedAt
  }));
  await assertSucceeds(db.doc('users/student-a/students/STUDENT_A/subjects/math/statistics/summary').set({
    subjectId:'math',questions:{'math-q1':{questionId:'math-q1',totalAttempts:1,correctCount:1,incorrectCount:0,lastAnswer:'4',lastResult:true,lastAttemptedAt:session.answers[0].attemptedAt}}
  }));
  await assertFails(db.doc('users/student-b/students/STUDENT_B/subjects/math/sessions/foreign').set(session));
});

test('client cannot change administrator authorization data; disabled accounts cannot sync',async()=>{
  const db=env.authenticatedContext('student-a').firestore();
  await assertFails(db.doc('users/student-a').update({studentId:'STUDENT_B'}));
  await assertFails(db.doc('users/student-a').update({status:'active'}));
  const disabled=env.authenticatedContext('disabled').firestore();
  await assertFails(disabled.doc('users/disabled/students/DISABLED/subjects/math/sessions/session-1').set({...session,subjectId:'math'}));
});

test('malformed learning documents are rejected',async()=>{
  const db=env.authenticatedContext('student-a').firestore();
  await assertFails(db.doc('users/student-a/students/STUDENT_A/subjects/math/sessions/bad').set({...session,score:'100'}));
});
