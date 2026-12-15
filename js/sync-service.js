const SyncService=(()=>{
 let busy=false,retry=0,timer=null;
 function status(text){if(typeof setSyncState==='function')setSyncState(text)}
 async function enqueue(session){if(!student||!session)return;await Store.enqueue(student.uid,student.studentId,session);await updateSyncStatus()}
 async function pendingCount(){if(!student)return 0;const items=await Store.pending(student.uid);let count=items.length;for(const id of familyAccount?.activeStudentIds||[])if(await Store.meta('import-baseline:'+student.uid+':'+id))count++;return count}
 async function updateSyncStatus(){if(!student)return;const count=await pendingCount(),last=await Store.meta('lastSync:'+student.uid);if(!navigator.onLine)status('Đang học ngoại tuyến · '+count+' mục chờ');else if(count)status('Có dữ liệu chưa đồng bộ · '+count+' mục chờ');else status('Đã đồng bộ · '+(last?new Date(last).toLocaleString('vi-VN'):'chưa có lần nào'))}
 async function run(){if(busy||!student||!FirebaseAuth.configured||!navigator.onLine)return;const uid=student.uid,studentIds=[...(familyAccount?.activeStudentIds||[])];busy=true;status('Đang đồng bộ…');let sent=0,failed=null;try{const queue=await Store.pending(uid);for(const item of queue){try{await CloudStore.putSession(uid,item.studentId,item.session);await Store.acknowledge(item);sent++}catch(e){failed=failed||e}}
   for(const id of studentIds){const key='import-baseline:'+uid+':'+id,baseline=await Store.meta(key);if(baseline&&!(await Store.pending(uid,id)).length){try{await CloudStore.mergeImported(uid,id,baseline);await Store.removeMeta(key);sent++}catch(e){failed=failed||e}}}
   if(sent){const now=new Date().toISOString();await Store.meta('lastSync:'+uid,now);retry=0}
   if(failed)throw failed;if(sent)status('Đã đồng bộ · '+new Date(await Store.meta('lastSync:'+uid)).toLocaleString('vi-VN'));else await updateSyncStatus()
  }catch(e){const quota=['resource-exhausted','quota-exceeded'].includes(e.code)||/quota|resource exhausted/i.test(e.message||'');status(quota?'Firebase đã chạm hạn mức miễn phí · dữ liệu vẫn lưu trên thiết bị':'Chưa thể đồng bộ, dữ liệu vẫn được lưu trên thiết bị');retry++;if(timer)clearTimeout(timer);timer=setTimeout(run,Math.min(300000,2000*2**Math.min(retry,7)))}finally{busy=false;if(navigator.onLine&&((student&&student.uid!==uid)||(sent>0&&!failed)))setTimeout(run,0)}}
 async function syncNow(){if(!student){status('Đăng nhập để đồng bộ');return}await run();await updateSyncStatus()}
 async function refreshSubject(subject){if(!student||!FirebaseAuth.configured||!navigator.onLine)return null;const key='cloud:'+student.uid+':'+student.studentId+':'+subject;try{const data=await CloudStore.fetchSubject(student.uid,student.studentId,subject);await Store.meta(key,data);return data}catch(e){console.warn('Cloud dashboard refresh failed',e);return await Store.meta(key)}}
 window.addEventListener('online',()=>{run()});window.addEventListener('offline',()=>{status('Đang học ngoại tuyến · dữ liệu vẫn được lưu trên thiết bị')});
 return {enqueue,run,syncNow,refreshSubject,updateSyncStatus};
})();
function setSyncState(message){const el=document.querySelector('#syncStatus');if(el)el.textContent=message}
function updateSyncStatus(){return SyncService.updateSyncStatus()}
function syncNow(){return SyncService.syncNow()}
