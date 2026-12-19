/* 네트워크 우선, 오프라인이면 저장본 사용. 수정한 내용이 바로 반영되도록 한 간단한 구성입니다. */
const C='fc-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 /* cache:'no-cache' — 휴대폰에 남은 옛 파일 대신 매번 새 파일이 있는지 확인(바뀐 것이 없으면 가볍게 끝남) */
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));return x}).catch(()=>caches.match(r)))});
