/* 共用渲染：Web 与移动端使用同一套消息结构，仅外层布局不同。 */
const Chat={
 convName(c){return c.name},
 convAvatar(c,s=40){
  if(c.type==='SYSTEM')return `<span class="avatar system" style="--s:${s}px">${ICON.bell.replace('<svg','<svg style="width:55%;height:55%"')}</span>`;
  if(c.type==='GROUP')return `<span class="avatar group ${c.status==='DISSOLVED'?'dissolved':''}" style="--s:${s}px">${ICON.users.replace('<svg','<svg style="width:55%;height:55%"')}</span>`;
  return avatar(userOf(c.peer),s);
 },
 fileCard(m){
  const f=m.file,l=m.local||{};
  const type=`<span class="ftype ${f.ext}">${f.ext.toUpperCase().slice(0,4)}</span>`;
  if(l.state==='uploading')return `<div class="file">${type}<div class="fmeta"><div class="fname">${f.name}</div><div class="fsub"><span>${fmtBytes(f.size)}</span><span>· 上传中 ${l.progress||0}%</span></div><div class="bar"><i style="width:${l.progress||0}%"></i></div></div><button class="fbtn x" data-act="cancel-upload" title="取消">${ICON.x}</button></div>`;
  if(l.state==='verifying')return `<div class="file">${type}<div class="fmeta"><div class="fname">${f.name}</div><div class="fsub"><span class="warn">正在安全检查…</span></div><div class="bar verify"><i></i></div></div><button class="fbtn x" data-act="cancel-upload" title="取消">${ICON.x}</button></div>`;
  if(l.state==='rejected')return `<div class="file" style="border-color:#e8c4c4">${type}<div class="fmeta"><div class="fname">${f.name}</div><div class="fsub"><span class="bad">${l.reason||'文件未通过检查'}</span></div></div><button class="fbtn x" data-act="remove-local" title="移除">${ICON.x}</button></div>`;
  return `<div class="file">${type}<div class="fmeta"><div class="fname">${f.name}</div><div class="fsub"><span>${fmtBytes(f.size)}</span><span class="ok">· 已通过检查</span></div></div><button class="fbtn" data-act="download" title="下载">${ICON.down}</button></div>`;
 },
 imageCard(m){
  const f=m.file,l=m.local||{};
  const over=l.state==='uploading'?`<div style="position:absolute;inset:0;background:rgba(24,56,75,.55);z-index:2;display:grid;place-items:center;color:#fff;font-weight:700">${l.progress||0}%</div>`:'';
  return `<div class="img" data-act="view-image">${over}<span class="cap">${f.name} · ${fmtBytes(f.size)}</span></div>`;
 },
 bubble(m,conv){
  if(m.type==='SYSTEM')return `<div class="sys"><span>${m.system.description}</span></div>`;
  const me=m.senderId===ME,u=userOf(m.senderId),l=m.local||{};
  const showName=!me&&conv.type==='GROUP';
  let inner;
  if(m.type==='TEXT')inner=`<div class="bubble">${m.text.replace(/</g,'&lt;')}</div>`;
  else if(m.type==='IMAGE')inner=Chat.imageCard(m);
  else inner=Chat.fileCard(m);
  let meta=`<span>${clock(m.createdAt)}</span>`;
  if(l.state==='sending')meta=`<span>发送中…</span>`;
  if(l.state==='failed')meta=`<span class="bad">发送失败</span><button data-act="retry">重试</button><button data-act="remove-local" style="color:var(--muted)">删除</button>`;
  return `<div class="row ${me?'me':''} ${l.state==='sending'?'sending':''} ${l.state==='failed'?'failed':''}" data-id="${m.id}">${me?'':avatar(u,36)}<div class="body">${showName?`<div class="who">${u.displayName}</div>`:''}${inner}<div class="meta">${meta}</div></div></div>`;
 },
 list(conv,msgs,opts={}){
  let out='',prevDay='';
  msgs.forEach(m=>{
   const d=dayLabel(m.createdAt);
   if(d!==prevDay){out+=`<div class="day"><span>${d}</span></div>`;prevDay=d}
   if(opts.unreadFromSeq&&m.seq===opts.unreadFromSeq)out+=`<div class="unread-line">以下为新消息</div>`;
   out+=Chat.bubble(m,conv);
  });
  return out;
 },
 members(conv){return (conv.members||[]).map(([id,role])=>({...userOf(id),role}))},
 roleTag(role){return role==='OWNER'?'<span class="tag owner">群主</span>':role==='ADMIN'?'<span class="tag admin">管理员</span>':''},
 toast(msg){const e=document.createElement('div');e.className='toast';e.textContent=msg;document.body.appendChild(e);setTimeout(()=>e.remove(),1800)}
};
