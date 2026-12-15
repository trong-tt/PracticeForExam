#!/usr/bin/env node
import {createHash, randomBytes} from 'node:crypto';
import {initializeApp, applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore, FieldValue} from 'firebase-admin/firestore';

const [command,...args]=process.argv.slice(2);
const arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1]};
const domain=process.env.PFE_AUTH_DOMAIN;
if(!domain)throw new Error('Set PFE_AUTH_DOMAIN to the synthetic email domain configured in firebase-config.js.');
initializeApp({credential:applicationDefault(),projectId:process.env.GOOGLE_CLOUD_PROJECT||process.env.FIREBASE_PROJECT_ID});
const auth=getAuth(),db=getFirestore();
const digest=value=>createHash('sha256').update(value).digest('hex');
function studentId(value){if(!value||!/^[A-Za-z0-9_-]{1,50}$/.test(value)||value==='__login__')throw new Error('Invalid --student-id.');return value}
function phone(value){let p=String(value||'').trim().replace(/[\s().-]/g,'').replace(/^(\+84|84)/,'0');if(!/^0\d{9}$/.test(p))throw new Error('Phone number must normalize to 10 digits beginning with 0.');return p}
const uidForPhone=p=>'family_'+digest(p).slice(0,32);
const emailForPhone=p=>digest(p)+'@'+domain;
function requirePhone(){return phone(arg('--phone'))}
function requireCode(){const value=arg('--code');if(value&&value.length<8)throw new Error('Custom access code must contain at least 8 characters.');return value||randomBytes(24).toString('base64url')}
async function create(){const id=studentId(arg('--student-id')),p=requirePhone(),code=requireCode(),uid=uidForPhone(p),email=emailForPhone(p),root=db.doc('users/'+uid);const existing=await db.collection('users').where('studentIds','array-contains',id).get();if(existing.docs.some(d=>d.id!==uid))throw new Error('Student ID is already assigned to a different family account.');let user;try{user=await auth.getUser(uid);user=await auth.updateUser(uid,{email,password:code,disabled:false})}catch(e){if(e.code!=='auth/user-not-found')throw e;user=await auth.createUser({uid,email,password:code,disabled:false})}await root.set({studentIds:FieldValue.arrayUnion(id),activeStudentIds:FieldValue.arrayUnion(id),status:'active',schemaVersion:5,updatedAt:FieldValue.serverTimestamp()},{merge:true});await root.collection('students').doc(id).set({studentId:id,displayName:arg('--name')||id,status:'active',createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()},{merge:true});console.log(JSON.stringify({studentId:id,uid:user.uid,status:'active',accessCode:code,generated:!arg('--code')},null,2))}
async function locate(id,p,allowDisabled=false){const uid=uidForPhone(p),root=db.doc('users/'+uid),snap=await root.get(),student=root.collection('students').doc(id),child=await student.get();if(!snap.exists||!child.exists||!(snap.data().studentIds||[]).includes(id)||(!allowDisabled&&!(snap.data().activeStudentIds||[]).includes(id)))throw new Error('No matching family/student mapping was found.');return {uid,root,student}}
async function disable(){const id=studentId(arg('--student-id')),p=requirePhone(),{uid,root,student}=await locate(id,p);await student.set({status:'disabled',updatedAt:FieldValue.serverTimestamp()},{merge:true});await root.set({activeStudentIds:FieldValue.arrayRemove(id),updatedAt:FieldValue.serverTimestamp()},{merge:true});const rest=await root.get();if(!(rest.data().activeStudentIds||[]).length){await root.set({status:'disabled'},{merge:true});await auth.updateUser(uid,{disabled:true})}console.log('Student profile disabled:',id)}
async function reset(){const id=studentId(arg('--student-id')),p=requirePhone(),code=requireCode(),{uid,root,student}=await locate(id,p,true);await auth.updateUser(uid,{email:emailForPhone(p),password:code,disabled:false});await student.set({status:'active',updatedAt:FieldValue.serverTimestamp()},{merge:true});await root.set({studentIds:FieldValue.arrayUnion(id),activeStudentIds:FieldValue.arrayUnion(id),status:'active',updatedAt:FieldValue.serverTimestamp()},{merge:true});console.log(JSON.stringify({studentId:id,accessCode:code,generated:!arg('--code')},null,2))}
async function list(){const snap=await db.collection('users').get();for(const d of snap.docs){const x=d.data();for(const id of x.studentIds||[]){const child=await d.ref.collection('students').doc(id).get();console.log(JSON.stringify({studentId:id,uid:d.id,displayName:child.data()?.displayName||id,status:child.data()?.status||x.status||'unknown',schemaVersion:x.schemaVersion||0}))}}}
try{if(command==='create')await create();else if(command==='disable')await disable();else if(command==='reset-access')await reset();else if(command==='list')await list();else throw new Error('Commands: create --student-id ID --phone PHONE [--code CODE] [--name NAME], disable --student-id ID --phone PHONE, reset-access --student-id ID --phone PHONE [--code CODE], list')}catch(e){console.error(e.message);process.exitCode=1}
