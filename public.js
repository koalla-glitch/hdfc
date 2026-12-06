/* story.html, archive.html 에서 관리자가 올린 내용을 불러와 보여줍니다. 불러오는 동안에는 회색 자리표시가 보입니다. */
(async()=>{const el=document.getElementById('dyn');if(!el)return;const MSG=t=>{el.innerHTML='<p style="color:var(--mute);padding:8px 4px">'+t+'</p>'};if(!window.CFG||!CFG.url||typeof supabase==='undefined')return MSG('등록된 게시물이 없습니다.');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sb=supabase.createClient(new URL(CFG.url.trim()).origin,CFG.key.trim()),k=el.dataset.kind,{data,error}=await sb.from(k==='files'?'files_public':k).select('*').order('id',{ascending:false});
if(error)return MSG('목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');const d=r=>r.created_at.slice(0,10).replace(/-/g,'.');
if(!data.length){el.innerHTML='<p style="color:var(--mute)">등록된 게시물이 없습니다.</p>';return}
if(k==='notices'){data.sort((a,b)=>(b.pinned-a.pinned)||(b.id-a.id));el.innerHTML=data.map(r=>`<details><summary><span>${r.pinned?'📌 ':''}${esc(r.title)}</span><time>${d(r)}</time></summary><div class="nb">${esc(r.body)}</div></details>`).join('');return}
if(k==='files'){const dlu=(u,n)=>u+(u.includes('?')?'&':'?')+'download='+encodeURIComponent(n||''),
 dlFile=async(u,n)=>{try{const r=await fetch(u);if(!r.ok)throw 0;const b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n||'download';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}catch(e){location.href=dlu(u,n)}};
 const fs=document.createElement('style');fs.textContent=`.lk-ic{display:inline-block;vertical-align:-3px;margin-right:6px}.files .dl{display:inline-block;min-width:92px;text-align:center;box-sizing:border-box}.dl.lk{background:linear-gradient(135deg,#d32f2f,#ff7043);color:#fff;border:0;cursor:pointer;box-shadow:0 4px 12px rgba(229,57,53,.28)}
#pwd{margin:auto;border:0;border-radius:22px;padding:26px 24px;width:min(92vw,380px);background:var(--card);color:var(--ink);box-shadow:0 30px 80px rgba(0,0,0,.45)}#pwd::backdrop{background:rgba(4,23,13,.62);backdrop-filter:blur(3px)}
#pwd .pt{font-weight:900;font-size:19px;display:flex;align-items:center}#pwd p{margin:10px 0 0;line-height:1.6;color:var(--mute);font-size:14.5px}
#pwd input{width:100%;font:inherit;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);margin:14px 0 6px;box-sizing:border-box}#pwd .er{color:#e53935;font-size:13.5px;min-height:20px}
#pwd .bt{display:flex;gap:10px;margin-top:10px}#pwd button,#pwd .go{flex:1;text-align:center;font:inherit;font-weight:700;font-size:14.5px;padding:11px 8px;border-radius:99px;cursor:pointer;border:1.5px solid var(--green);background:none;color:var(--green);text-decoration:none}#pwd .ok,#pwd .go{background:var(--green);color:#fff}`;document.head.appendChild(fs);
 const LK='<svg class="lk-ic" viewBox="0 0 24 24" width="16" height="16" fill="#e53935" aria-label="비공개"><path d="M17 8V7a5 5 0 0 0-10 0v1H5v13h14V8h-2zm-8-1a3 3 0 0 1 6 0v1H9V7zm3 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>';
 el.innerHTML=`<table><thead><tr><th>번호</th><th>제목</th><th>등록일</th><th>파일</th></tr></thead><tbody>${data.map((r,i)=>`<tr><td>${data.length-i}</td><td>${r.locked?LK:''}${esc(r.title)}</td><td>${d(r)}</td><td>${r.locked?`<a class="dl lk" href="#" data-id="${r.id}" data-t="${esc(r.title)}" data-n="${esc(r.file_name)}">비밀번호</a>`:`<a class="dl dn" href="${esc(dlu(r.file_url,r.file_name))}" data-u="${esc(r.file_url)}" data-n="${esc(r.file_name)}">다운로드</a>`}</td></tr>`).join('')}</tbody></table>`;
 el.querySelectorAll('a.dn').forEach(a=>a.onclick=e=>{e.preventDefault();dlFile(a.dataset.u,a.dataset.n)});
 const g=document.createElement('dialog');g.id='pwd';document.body.appendChild(g);g.addEventListener('click',e=>{if(e.target===g)g.close()});
 el.querySelectorAll('.lk').forEach(a=>a.onclick=e=>{e.preventDefault();const id=+a.dataset.id;
  g.innerHTML=`<div class="pt">${LK}비공개 자료</div><p>‘${esc(a.dataset.t)}’은(는) 비밀번호가 필요한 자료입니다.</p><input type="password" id="pwi" autocomplete="off" placeholder="비밀번호"><div class="er"></div><div class="bt"><button class="c">취소</button><button class="ok">확인</button></div>`;
  const inp=g.querySelector('#pwi'),er=g.querySelector('.er'),go=async()=>{const v=inp.value;if(!v){er.textContent='비밀번호를 입력하세요.';return}er.textContent='확인 중...';
   const {data:u,error:ex}=await sb.rpc('unlock_file',{p_id:id,p_pw:v});
   if(ex){er.textContent=/too_many/.test(ex.message)?'비밀번호를 너무 여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요.':'확인하지 못했습니다. 잠시 후 다시 시도해 주세요.';return}
   if(!u){er.textContent='비밀번호가 맞지 않습니다.';inp.select();return}
   g.innerHTML=`<div class="pt">${LK}확인되었습니다</div><p>아래 버튼을 눌러 자료를 내려받으세요.</p><div class="bt" style="margin-top:18px"><button class="c">닫기</button><a class="go" href="${esc(dlu(u,a.dataset.n))}">다운로드</a></div>`;g.querySelector('.c').onclick=()=>g.close();g.querySelector('.go').onclick=e=>{e.preventDefault();dlFile(u,a.dataset.n)}};
  g.querySelector('.ok').onclick=go;g.querySelector('.c').onclick=()=>g.close();inp.onkeydown=e=>{if(e.key==='Enter')go()};g.showModal();inp.focus()});
 return}
const st=document.createElement('style');st.textContent=`
.story .thumb{height:auto!important;aspect-ratio:4/3;position:relative;overflow:hidden;background:var(--bg2)!important;display:block!important}
.story .thumb:before{content:"";position:absolute;inset:-20px;background:var(--ph) center/cover;filter:blur(18px) brightness(.92)}
.story .thumb img{position:relative;width:100%!important;height:100%!important;object-fit:contain!important;display:block}
#dlg{margin:auto;padding:0;border:0;border-radius:22px;width:min(94vw,860px);max-height:92vh;overflow:auto;background:var(--card);color:var(--ink);box-shadow:0 30px 80px rgba(0,0,0,.45)}
#dlg::backdrop{background:rgba(4,23,13,.62);backdrop-filter:blur(3px)}
#dlg .ph{background:#0b1510;display:flex;justify-content:center}
#dlg .ph img{display:block;max-width:100%;max-height:68vh;width:auto;height:auto;object-fit:contain}
#dlg .tx{padding:22px 26px 24px}#dlg h3{margin:0 0 4px;font-size:22px}#dlg time{color:var(--mute);font-size:13px}
#dlg p{white-space:pre-line;margin:12px 0 18px;line-height:1.8;padding:0}
#dlg .cl{padding:9px 22px;border-radius:99px;border:1px solid var(--line);background:var(--bg2);color:var(--ink);cursor:pointer;font:inherit}
#dlg .ph{position:relative}#dlg .nv{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:0}#dlg .gp{left:10px}#dlg .gn{right:10px}
#dlg .ct{position:absolute;right:12px;bottom:10px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;padding:3px 10px;border-radius:99px}
#dlg .xx{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.5);color:#fff;font-size:16px;cursor:pointer;z-index:2;padding:0}@media(max-width:600px){#dlg .ph img{max-height:48vh!important}}
#dlg .th{display:flex;gap:8px;padding:10px 14px;background:#0b1510;overflow-x:auto}#dlg .th img{width:64px;height:48px;object-fit:cover;border-radius:8px;opacity:.55;cursor:pointer;flex:none}#dlg .th img.on{opacity:1;outline:2px solid var(--lime)}`;document.head.appendChild(st);
el.innerHTML=data.map((r,i)=>`<a class="card story" href="#" data-i="${i}"><div class="thumb" style="--ph:url(&quot;${esc(r.file_url)}&quot;)"><img src="${esc(r.file_url)}" alt=""></div><time>${d(r)}</time><h3>${esc(r.title)}</h3><p style="white-space:pre-line;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(r.body)}</p></a>`).join('');
const g=document.createElement('dialog');g.id='dlg';document.body.appendChild(g);g.addEventListener('click',e=>{if(e.target===g)g.close()});
el.querySelectorAll('.story').forEach(a=>a.onclick=e=>{e.preventDefault();const r=data[a.dataset.i],U=(r.photos&&r.photos.length)?r.photos.map(x=>x.url):[r.file_url],m=U.length>1;let idx=0;
 g.innerHTML=`<div class="ph"><img id="gi" src="${esc(U[0])}" alt=""><button class="xx" aria-label="닫기" onclick="this.closest('dialog').close()">✕</button>${m?'<button class="nv gp" aria-label="이전">‹</button><button class="nv gn" aria-label="다음">›</button><span class="ct"></span>':''}</div>${m?'<div class="th">'+U.map((u,i)=>`<img src="${esc(u)}" data-i="${i}" alt="">`).join('')+'</div>':''}<div class="tx"><h3>${esc(r.title)}</h3><time>${d(r)}</time>${r.body?`<p>${esc(r.body)}</p>`:''}<button class="cl" onclick="this.closest('dialog').close()">닫기</button></div>`;
 const show=i=>{idx=(i+U.length)%U.length;g.querySelector('#gi').src=U[idx];const c=g.querySelector('.ct');if(c)c.textContent=(idx+1)+' / '+U.length;g.querySelectorAll('.th img').forEach((t,n)=>t.classList.toggle('on',n===idx))};
 if(m){g.querySelector('.gp').onclick=()=>show(idx-1);g.querySelector('.gn').onclick=()=>show(idx+1);g.querySelectorAll('.th img').forEach(t=>t.onclick=()=>show(+t.dataset.i));
  let x0=null;const ph=g.querySelector('.ph');ph.ontouchstart=e=>x0=e.touches[0].clientX;ph.ontouchend=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)show(idx+(dx<0?1:-1));x0=null};
  g.onkeydown=e=>{if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1)};show(0)}
 g.showModal()});
})();
