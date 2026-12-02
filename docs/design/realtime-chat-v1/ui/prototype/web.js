/* Web 端原型：纯前端交互演示，无网络请求。URL hash 可直达状态，如 #conv=110001&info=1&dialog=group&net=offline&shot=1 */
const S={tab:'chats',conv:'110001',info:false,dialog:null,net:'ok',filter:'all',q:'',draft:'',pop:null,
 convs:JSON.parse(JSON.stringify(CONVS)),msgs:JSON.parse(JSON.stringify(MSGS)),
 pick:{mode:'group',sel:[],name:'',q:''},confirm:null,editName:false,mem:null};
(location.hash.slice(1)||'').split('&').forEach(p=>{const[k,v]=p.split('=');if(!k)return;
 if(k==='conv')S.conv=v;if(k==='info')S.info=v==='1';if(k==='dialog')S.dialog=v;if(k==='net')S.net=v;
 if(k==='shot')document.body.classList.add('shot');if(k==='pop')S.pop=v;if(k==='sel')S.pick.sel=v.split(',');
 if(k==='mode')S.pick.mode=v;if(k==='name')S.pick.name=decodeURIComponent(v);if(k==='confirm')S.confirm=v;if(k==='filter')S.filter=v;if(k==='uploads')S.uploads=1;});
const $=s=>document.querySelector(s);
const cur=()=>S.convs.find(c=>c.id===S.conv);
const total=()=>S.convs.reduce((n,c)=>n+(c.muted?0:c.unread),0);
const myRole=c=>c.type==='GROUP'?(c.members.find(m=>m[0]===ME)||[0,'MEMBER'])[1]:null;
const canManage=c=>c.status==='ACTIVE'&&['OWNER','ADMIN'].includes(myRole(c));

if(S.uploads){ // 截图用：把各种上传状态放进会话
 const ms=S.msgs['110001'];
 ms.push({id:'u1',seq:'10',senderId:ME,type:'FILE',text:'',createdAt:t(10,20),file:{name:'设备台账-11月.pdf',size:8123456,ext:'pdf'},local:{state:'uploading',progress:62}},
  {id:'u2',seq:'11',senderId:ME,type:'FILE',text:'',createdAt:t(10,21),file:{name:'质检报告.docx',size:420000,ext:'docx'},local:{state:'verifying'}},
  {id:'u3',seq:'12',senderId:ME,type:'FILE',text:'',createdAt:t(10,22),file:{name:'受限文件.docx',size:98000,ext:'docx'},local:{state:'rejected',reason:'未通过安全检查，已拦截'}},
  {id:'u4',seq:'13',senderId:ME,type:'TEXT',text:'我这边先把排产表发出来',createdAt:t(10,23),local:{state:'failed'}});
}

function railHTML(){
 const it=(ic,l,on,b)=>`<button class="${on?'on':''}">${ICON[ic]}<span>${l}</span>${b?`<span class="badge ${total()?'':'hidden'}">${b}</span>`:''}</button>`;
 return `<aside class="rail">
  <svg class="logo" viewBox="0 0 64 64" style="stroke:none"><path d="M32 5 55 18v28L32 59 9 46V18Z" fill="#3a6d8a"/><path d="m10 18 22 13 22-13M32 31v27" fill="none" stroke="#E0A02B" stroke-width="3.5" stroke-linejoin="round" style="stroke:#E0A02B;stroke-width:3.5"/><path d="m21 12 23 13v12L32 44 20 37V25l12-7" fill="none" style="stroke:#fff;stroke-width:2.5;opacity:.92"/><circle cx="32" cy="31" r="4" fill="#E0A02B" style="stroke:#fff;stroke-width:2"/></svg>
  ${it('grid','工作台',false)}${it('chat','消息',true,total())}${it('spark','AI助手',false)}
  <button class="me">${avatar(userOf(ME),34)}</button></aside>`;
}
function listHTML(){
 let rows=S.convs.filter(c=>c.type==='SYSTEM'||true).filter(c=>{
  if(S.filter==='unread'&&!c.unread)return false;if(S.filter==='group'&&c.type!=='GROUP')return false;
  return !S.q||c.name.includes(S.q)});
 rows.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||new Date(b.time)-new Date(a.time));
 const items=rows.map(c=>`<div class="item ${c.id===S.conv?'on':''}" data-conv="${c.id}">
  ${Chat.convAvatar(c,44)}<div class="mid"><div class="top"><span class="nm">${c.name}</span>${c.type==='GROUP'&&c.status==='DISSOLVED'?'<span class="tag ro">已解散</span>':''}${c.pinned?'<span class="pin">置顶</span>':''}<span class="tm">${dayLabel(c.time)==='今天'?clock(c.time):dayLabel(c.time)}</span></div>
  <div class="pv"><span>${c.last}</span>${c.muted?`<span style="flex:none;color:#9aa8b0">${ICON.bellOff}</span>`:''}${c.unread?`<span class="badge ${c.muted?'muted':''}" style="flex:none">${c.unread}</span>`:''}</div></div></div>`).join('');
 return `<section class="list"><header><h1>消息</h1><button class="add" data-act="pop-add" title="发起聊天">${ICON.plus}</button></header>
  <div class="search">${ICON.search}<input id="q" placeholder="搜索会话" value="${S.q}"></div>
  <div class="tabs seg">${[['chats','消息'],['contacts','通讯录']].map(([k,l])=>`<button class="${S.tab===k?'on':''}" data-tab="${k}">${l}</button>`).join('')}</div>
  ${S.tab==='contacts'?`<div class="items">${contactsHTML()}</div>`:`<div class="tabs">${[['all','全部'],['unread','未读'],['group','群聊']].map(([k,l])=>`<button class="${S.filter===k?'on':''}" data-filter="${k}">${l}</button>`).join('')}</div>
  <div class="items">${items||'<div class="empty"><div class="ic">'+ICON.search+'</div>没有匹配的会话</div>'}</div>`}${S.pop==='add'?addPop():''}</section>`;
}
function contactsHTML(){
 const ppl=USERS.filter(u=>u.userId!==ME&&(!S.q||u.displayName.includes(S.q)||u.departmentName.includes(S.q)));
 return [...new Set(ppl.map(u=>u.departmentName))].map(d=>`<div class="dept">${d}</div>`+ppl.filter(u=>u.departmentName===d).map(u=>`<div class="item" data-open-contact="${u.userId}">${avatar(u,38)}<div class="mid"><div class="top"><span class="nm">${u.displayName}</span></div><div class="pv"><span>${u.departmentName}</span></div></div></div>`).join('')).join('')||'<div class="empty">没有匹配的同事</div>';
}
function addPop(){return `<div class="pop" style="right:14px;top:56px;min-width:210px"><button data-act="new-direct">${ICON.user}<div>发起单聊<small>与同组织的一位员工</small></div></button><button data-act="new-group">${ICON.users}<div>创建群聊<small>3～200 人</small></div></button></div>`}
function bannerHTML(){
 if(S.net==='offline')return `<div class="banner bad">${ICON.wifiOff}网络已断开，新消息将在恢复连接后自动补拉；发送中的消息会标记失败，可重试。<button data-act="net-ok">模拟恢复</button></div>`;
 if(S.net==='reconnecting')return `<div class="banner warn">${ICON.retry}正在重新连接…已发送的内容不会丢失。</div>`;
 return '';
}
function systemView(){
 const rows=SYS_NOTES.map(n=>`<div class="row"><span class="avatar system" style="--s:36px">${ICON.bell.replace('<svg','<svg style="width:55%;height:55%"')}</span><div class="body"><div class="bubble"><b>${n.title}</b>\n${n.content}</div><div class="meta"><span class="tag admin">${n.tag}</span><span>${clock(n.time)}</span></div></div></div>`).join('');
 return `<div class="msgs"><div class="day"><span>今天</span></div>${rows}</div><div class="composer ro">${ICON.lock}系统通知为只读会话，业务审批请在对应单据中处理</div>`;
}
function mainHTML(){
 const c=cur();
 if(!c)return `<section class="main"><div class="empty" style="margin:auto"><div class="ic">${ICON.chat}</div><b>选择一个会话开始聊天</b><span>或点击左上角 + 发起单聊、创建群聊</span></div></section>`;
 const msgs=S.msgs[c.id]||[];
 const sub=c.type==='GROUP'?`${c.members.length} 人${c.muted?' · 已静音':''}`:c.type==='DIRECT'?userOf(c.peer).departmentName:'业务通知';
 const ro=c.status==='DISSOLVED';
 const first=msgs.find(m=>m.seq===String(msgs.length-(c.unread||0)+1));
 const body=c.type==='SYSTEM'?systemView():`<div class="msgs" id="msgs">${Chat.list(c,msgs,{unreadFromSeq:c.unread&&c.id==='110001'?'8':null})}</div>
  ${ro?`<div class="composer ro">${ICON.lock}该群已解散，仅可查看历史消息</div>`:composerHTML()}`;
 return `<section class="main">${bannerHTML()}<div class="mhead">${Chat.convAvatar(c,38)}<div class="ttl"><b>${c.name}${ro?'<span class="tag ro">已解散</span>':''}</b><small>${sub}</small></div>
  ${c.type!=='SYSTEM'?`<button class="iconbtn" title="搜索聊天记录">${ICON.search}</button><button class="iconbtn ${S.info?'on':''}" data-act="info" title="${c.type==='GROUP'?'群信息':'会话信息'}">${ICON.info}</button>`:''}</div>${body}</section>`;
}
function composerHTML(){
 const off=S.net==='offline';
 return `<div class="composer"><div class="tools"><button class="iconbtn" data-act="pop-file" title="发送文件">${ICON.clip}</button><button class="iconbtn" data-act="pop-file" title="发送图片">${ICON.image}</button>
  ${S.pop==='file'?`<div class="pop" style="left:0;bottom:44px"><div style="padding:6px 10px;font-size:12px;color:var(--muted)">选择示例文件（演示各种结果）</div>
   <button data-up="ok"><span class="ftype xlsx" style="width:28px;height:32px;font-size:9px">XLSX</span><div>装配排产-12月.xlsx<small>24 KB · 通过检查</small></div></button>
   <button data-up="slow"><span class="ftype pdf" style="width:28px;height:32px;font-size:9px">PDF</span><div>设备台账.pdf<small>8 MB · 上传后检查</small></div></button>
   <button data-up="reject"><span class="ftype docx" style="width:28px;height:32px;font-size:9px">DOCX</span><div>受限文件.docx<small>安全检查未通过</small></div></button><hr>
   <button data-up="big"><span class="ftype zip" style="width:28px;height:32px;font-size:9px">ZIP</span><div>全年资料.zip<small>62 MB · 超过 50 MB 上限</small></div></button>
   <button data-up="type"><span class="ftype exe" style="width:28px;height:32px;font-size:9px">EXE</span><div>维修工具.exe<small>不支持的类型</small></div></button></div>`:''}</div>
  <textarea id="draft" placeholder="${off?'网络已断开，消息发送后会标记失败，可稍后重试':'输入消息，按 Enter 发送，Shift+Enter 换行'}">${S.draft}</textarea>
  <div class="foot"><span class="hint">单文件不超过 50 MB · 支持 jpg/png/pdf/docx/xlsx/pptx/txt/csv/zip</span><button class="btn primary" data-act="send" ${S.draft.trim()?'':'disabled'}>${ICON.send}发送</button></div></div>`;
}
function infoHTML(){
 const c=cur();if(!c||!S.info)return '';
 if(c.type==='DIRECT'){const u=userOf(c.peer);return `<aside class="infop"><div class="hero">${avatar(u,72)}<b>${u.displayName}</b><span style="color:var(--muted)">${u.departmentName}</span></div>
  <div class="sec"><div class="line">${ICON.bellOff}&nbsp;消息免打扰<span class="switch ${c.muted?'on':''}" data-act="mute"></span></div></div>
  <div class="sec"><button class="btn ghost" style="width:100%" data-act="new-group-with">${ICON.users}与 ${u.displayName} 一起建群</button></div></aside>`}
 const role=myRole(c),ro=c.status==='DISSOLVED',mem=Chat.members(c);
 const acts=m=>{if(ro||m.userId===ME)return '';
  if(role==='OWNER')return `<div class="acts"><button data-mem="${m.userId}" data-do="${m.role==='ADMIN'?'demote':'promote'}">${m.role==='ADMIN'?'取消管理员':'设为管理员'}</button><button data-mem="${m.userId}" data-do="transfer">转让群主</button><button class="rm" data-mem="${m.userId}" data-do="remove">移除</button></div>`;
  if(role==='ADMIN'&&m.role==='MEMBER')return `<div class="acts"><button class="rm" data-mem="${m.userId}" data-do="remove">移除</button></div>`;return ''};
 return `<aside class="infop"><div class="hero"><span class="avatar group ${ro?'dissolved':''}" style="--s:72px">${ICON.users.replace('<svg','<svg style="width:55%;height:55%"')}</span>
  ${S.editName?`<div class="field" style="border:1px solid var(--line);border-radius:9px;padding:4px 10px"><input id="gname" value="${c.name}" style="width:150px;text-align:center"></div><div><button class="btn text" data-act="save-name">保存</button><button class="btn text" style="color:var(--muted)" data-act="cancel-name">取消</button></div>`:`<div class="name-edit"><b>${c.name}</b>${canManage(c)?`<button data-act="edit-name" title="修改群名">${ICON.edit}</button>`:''}</div>`}
  <span style="color:var(--muted);font-size:12px">${mem.length} 人 · ${ro?'已解散（只读）':'群版本 v'+c.version}</span></div>
  <div class="sec"><h3>群成员（${mem.length}/200）<span>${canManage(c)?`<button class="btn text" data-act="add-member">${ICON.userPlus}添加</button>`:''}</span></h3>
   ${mem.map(m=>`<div class="mem">${avatar(m,34)}<div class="nm">${m.displayName} ${Chat.roleTag(m.role)}${m.userId===ME?'<span style="color:var(--muted);font-size:12px"> 我</span>':''}<small>${m.departmentName}</small></div>${acts(m)}</div>`).join('')}
   ${canManage(c)?'':`<div style="font-size:12px;color:var(--muted);margin-top:6px">${ro?'群已解散，成员不可再变更':'仅群主和管理员可以管理成员'}</div>`}</div>
  <div class="sec"><div class="line">${ICON.bellOff}&nbsp;消息免打扰<span class="switch ${c.muted?'on':''}" data-act="mute"></span></div>
   <div style="font-size:12px;color:var(--muted);margin-top:4px">静音只影响提醒，仍会累计未读</div></div>
  <div class="sec"><div class="danger-zone">${ro?'<div style="color:var(--muted);font-size:12px;text-align:center">解散后成员只能查看历史，不能发送、下载新文件</div>':role==='OWNER'?`<button class="btn ghost" data-act="ask-transfer">转让群主</button><button class="btn danger" data-act="ask-dissolve">解散群聊</button>`:`<button class="btn ghost" style="color:var(--bad)" data-act="ask-leave">退出群聊</button>`}</div></div></aside>`;
}
function pickerHTML(){
 const p=S.pick,addMode=S.dialog==='add',c=cur();
 const exist=addMode?c.members.map(m=>m[0]):[];
 const people=USERS.filter(u=>u.userId!==ME&&(!p.q||u.displayName.includes(p.q)||u.departmentName.includes(p.q)));
 const depts=[...new Set(people.map(u=>u.departmentName))];
 const rows=depts.map(d=>`<div class="dept">${d}</div>`+people.filter(u=>u.departmentName===d).map(u=>{
  const dis=exist.includes(u.userId),sel=p.sel.includes(u.userId);
  return `<div class="ct ${sel?'sel':''} ${dis?'dis':''}" data-ct="${u.userId}">${avatar(u,34)}<div>${u.displayName}<small>${dis?'已在群中':u.departmentName}</small></div>${p.mode==='direct'&&!addMode?`<span style="margin-left:auto;color:var(--muted)">${ICON.chev}</span>`:`<span class="cb">${sel?ICON.check:''}</span>`}</div>`}).join('')).join('');
 const need=addMode?1:2,n=p.sel.length,ok=n>=need&&(addMode||p.name.trim());
 const title=addMode?'添加成员':p.mode==='direct'?'发起单聊':'创建群聊';
 const right=p.mode==='direct'&&!addMode?`<div class="pk-r" style="align-items:center;justify-content:center;text-align:center;color:var(--muted)"><div class="empty"><div class="ic">${ICON.user}</div>选择一位同事即可进入单聊<br>已有会话会直接打开，不会重复创建</div></div>`:
  `<div class="pk-r">${addMode?'':`<div><label>群名称（1～64 字）</label><div class="field"><input id="gn" placeholder="例如：装配一组" value="${p.name}" maxlength="64"><small>${p.name.length}/64</small></div></div>`}
   <div><label>已选择 ${n} 人${addMode?'（一次最多 50 人）':'（需 2～199 人，你自动成为群主）'}</label></div>
   <div class="chips">${p.sel.map(id=>`<span class="chip">${userOf(id).displayName}<button data-rm="${id}">${ICON.x}</button></span>`).join('')||'<span style="color:var(--muted)">从左侧选择成员</span>'}</div>
   ${!addMode&&n===1?'<div class="banner warn" style="border-radius:8px">再选 1 人即可创建群聊；仅 2 人请使用单聊</div>':''}</div>`;
 return `<div class="mask"><div class="dlg picker"><div class="dh"><b>${title}</b><button class="iconbtn" data-act="close">${ICON.x}</button></div>
  <div class="db"><div class="pk-l">${addMode?'':`<div class="mode"><button class="${p.mode==='direct'?'on':''}" data-mode="direct">单聊</button><button class="${p.mode==='group'?'on':''}" data-mode="group">群聊</button></div>`}
  <div class="search">${ICON.search}<input id="pq" placeholder="搜索姓名或部门" value="${p.q}"></div><div class="ppl">${rows||'<div class="empty">没有匹配的同事</div>'}</div></div>${right}</div>
  <div class="df">${p.mode==='direct'&&!addMode?'':`<span class="cnt">${ok?'可以提交':addMode?'至少选择 1 人':'请填写群名称并选择至少 2 人'}</span><button class="btn ghost" data-act="close">取消</button><button class="btn primary" data-act="${addMode?'do-add':'do-create'}" ${ok?'':'disabled'}>${addMode?'添加':'创建群聊'}</button>`}</div></div></div>`;
}
const CONFIRMS={
 dissolve:['解散群聊','解散后全部成员只能查看历史，不能再发送消息或下载新文件；此操作不可撤销。','danger','解散'],
 leave:['退出群聊','退出后你将无法再查看该群历史，重新加入也只能看到加入之后的消息。','danger','退出'],
 transfer:['转让群主','转让后你变为管理员，新群主拥有解散群聊和任免管理员的权限。','primary','确认转让'],
 remove:['移除成员','移除后对方将立即失去该群历史与文件的访问权，已下载到设备的内容无法收回。','danger','移除']};
function confirmHTML(){const k=S.confirm,[tt,desc,kind,ok]=CONFIRMS[k];
 return `<div class="mask"><div class="dlg confirm"><div class="dh"><b>${tt}</b></div><div style="padding:18px 20px;color:#33464f">${desc}<div style="margin-top:10px;color:var(--muted);font-size:12px">提交时携带 expectedVersion=v${cur().version}；若群信息已被他人修改会提示刷新后重试。</div></div><div class="df"><button class="btn ghost" data-act="close">取消</button><button class="btn ${kind}" data-act="do-confirm">${ok}</button></div></div></div>`}
function demoHTML(){return `<div class="demo">演示：连接<button class="${S.net==='ok'?'on':''}" data-net="ok">正常</button><button class="${S.net==='reconnecting'?'on':''}" data-net="reconnecting">重连中</button><button class="${S.net==='offline'?'on':''}" data-net="offline">断网</button></div>`}
function render(){
 const keep=document.activeElement&&document.activeElement.id;
 $('#root').innerHTML=`<div class="app ${S.info&&cur()&&cur().type!=='SYSTEM'?'with-info':''}">${railHTML()}${listHTML()}${mainHTML()}${S.info&&cur()&&cur().type!=='SYSTEM'?infoHTML():''}</div>${S.dialog?pickerHTML():''}${S.confirm?confirmHTML():''}${demoHTML()}`;
 const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight;
 if(keep){const e=document.getElementById(keep);if(e){e.focus();if(e.setSelectionRange&&e.value)e.setSelectionRange(e.value.length,e.value.length)}}
}
function sendText(){
 const c=cur(),text=S.draft.trim();if(!text||!c)return;
 const id='L'+Date.now(),seq=String((S.msgs[c.id]||[]).length+1);
 const m={id,seq,senderId:ME,type:'TEXT',text,createdAt:new Date().toISOString(),local:{state:S.net==='offline'?'failed':'sending'}};
 (S.msgs[c.id]=S.msgs[c.id]||[]).push(m);S.draft='';render();
 if(m.local.state==='sending')setTimeout(()=>{delete m.local;c.last='我：'+text;c.time=m.createdAt;render()},700);
}
function upload(kind){
 const c=cur();S.pop=null;
 const defs={ok:{name:'装配排产-12月.xlsx',size:24576,ext:'xlsx'},slow:{name:'设备台账.pdf',size:8123456,ext:'pdf'},reject:{name:'受限文件.docx',size:98000,ext:'docx'}};
 if(kind==='big'){Chat.toast('文件超过 50 MB 上限（FILE_TOO_LARGE），未上传');return render()}
 if(kind==='type'){Chat.toast('不支持 .exe 类型（FILE_TYPE_NOT_ALLOWED），未上传');return render()}
 const f=defs[kind],m={id:'U'+Date.now(),seq:'x',senderId:ME,type:'FILE',text:'',createdAt:new Date().toISOString(),file:f,local:{state:'uploading',progress:0}};
 (S.msgs[c.id]=S.msgs[c.id]||[]).push(m);render();
 let p=0;const tick=setInterval(()=>{if(!m.local||m.local.state!=='uploading'){clearInterval(tick);return}p+=kind==='slow'?8:25;
  if(p>=100){clearInterval(tick);m.local={state:'verifying'};render();setTimeout(()=>{if(!m.local||m.local.state!=='verifying')return;
   if(kind==='reject'){m.local={state:'rejected',reason:'未通过安全检查，已拦截'};render()}else{delete m.local;m.file.state='READY';c.last='我：[文件] '+f.name;render();Chat.toast('文件已通过检查并发送')}},1600)}
  else{m.local.progress=p;render()}},350);
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-tab],[data-open-contact],[data-act],[data-conv],[data-filter],[data-up],[data-net],[data-ct],[data-rm],[data-mode],[data-mem]');
 if(!el){if(S.pop){S.pop=null;render()}return}
 const c=cur(),d=el.dataset;
 if(d.tab){S.tab=d.tab;return render()}
 if(d.openContact){let t=S.convs.find(x=>x.type==='DIRECT'&&x.peer===d.openContact);if(!t){t={id:'D'+d.openContact,type:'DIRECT',name:userOf(d.openContact).displayName,peer:d.openContact,status:'ACTIVE',unread:0,muted:false,time:new Date().toISOString(),last:'开始聊天吧'};S.convs.push(t);S.msgs[t.id]=[]}S.conv=t.id;S.tab='chats';return render()}
 if(d.conv){S.conv=d.conv;c0=cur();if(c0)c0.unread=0;S.pop=null;S.editName=false;return render()}
 if(d.filter){S.filter=d.filter;return render()}
 if(d.up)return upload(d.up);
 if(d.net){S.net=d.net;return render()}
 if(d.mode){S.pick.mode=d.mode;S.pick.sel=[];return render()}
 if(d.rm){S.pick.sel=S.pick.sel.filter(x=>x!==d.rm);return render()}
 if(d.ct){const add=S.dialog==='add';if(add&&c.members.some(m=>m[0]===d.ct))return;
  if(S.pick.mode==='direct'&&!add){let t=S.convs.find(x=>x.type==='DIRECT'&&x.peer===d.ct);
   if(!t){t={id:'D'+d.ct,type:'DIRECT',name:userOf(d.ct).displayName,peer:d.ct,status:'ACTIVE',unread:0,muted:false,time:new Date().toISOString(),last:'开始聊天吧'};S.convs.push(t);S.msgs[t.id]=[]}
   S.conv=t.id;S.dialog=null;return render()}
  const i=S.pick.sel.indexOf(d.ct);i>=0?S.pick.sel.splice(i,1):S.pick.sel.push(d.ct);return render()}
 if(d.mem){const k=d.do;if(k==='promote'||k==='demote'){const m=c.members.find(x=>x[0]===d.mem);m[1]=k==='promote'?'ADMIN':'MEMBER';c.version++;Chat.toast(k==='promote'?'已设为管理员':'已取消管理员');return render()}
  S.mem=d.mem;S.confirm=k;return render()}
 switch(d.act){
  case'pop-add':S.pop=S.pop==='add'?null:'add';break;
  case'pop-file':S.pop=S.pop==='file'?null:'file';break;
  case'new-direct':S.pick={mode:'direct',sel:[],name:'',q:''};S.dialog='new';S.pop=null;break;
  case'new-group':case'new-group-with':S.pick={mode:'group',sel:d.act==='new-group-with'?[c.peer]:[],name:'',q:''};S.dialog='new';S.pop=null;break;
  case'add-member':S.pick={mode:'group',sel:[],name:'',q:''};S.dialog='add';break;
  case'close':S.dialog=null;S.confirm=null;break;
  case'info':S.info=!S.info;break;
  case'mute':c.muted=!c.muted;break;
  case'edit-name':S.editName=true;break;case'cancel-name':S.editName=false;break;
  case'save-name':{const v=$('#gname').value.trim();if(v){c.name=v;c.version++;Chat.toast('群名已更新')}S.editName=false;break}
  case'ask-dissolve':S.confirm='dissolve';break;case'ask-leave':S.confirm='leave';break;case'ask-transfer':S.confirm='transfer';S.mem=null;break;
  case'do-add':{S.pick.sel.forEach(id=>c.members.push([id,'MEMBER']));c.version++;(S.msgs[c.id]).push({id:'S'+Date.now(),seq:'s',senderId:ME,type:'SYSTEM',createdAt:new Date().toISOString(),system:{description:`你邀请 ${S.pick.sel.map(i=>userOf(i).displayName).join('、')} 加入了群聊`}});S.dialog=null;Chat.toast('已添加成员');break}
  case'do-create':{const id='G'+Date.now();const mem=[[ME,'OWNER'],...S.pick.sel.map(x=>[x,'MEMBER'])];
   S.convs.push({id,type:'GROUP',name:S.pick.name.trim(),status:'ACTIVE',myRole:'OWNER',version:1,members:mem,unread:0,muted:false,time:new Date().toISOString(),last:'你创建了群聊'});
   S.msgs[id]=[{id:'S1',seq:'1',senderId:ME,type:'SYSTEM',createdAt:new Date().toISOString(),system:{description:'你创建了群聊'}}];S.conv=id;S.dialog=null;S.info=true;Chat.toast('群聊已创建');break}
  case'do-confirm':{const k=S.confirm;
   if(k==='dissolve'){c.status='DISSOLVED';c.version++;S.msgs[c.id].push({id:'S'+Date.now(),seq:'s',senderId:ME,type:'SYSTEM',createdAt:new Date().toISOString(),system:{description:'群主已解散该群聊，仅可查看历史'}});Chat.toast('群聊已解散')}
   if(k==='leave'){S.convs=S.convs.filter(x=>x.id!==c.id);S.conv='sys';Chat.toast('已退出群聊')}
   if(k==='remove'){c.members=c.members.filter(m=>m[0]!==S.mem);c.version++;Chat.toast('已移除成员')}
   if(k==='transfer'){const tgt=S.mem||c.members.find(m=>m[0]!==ME)[0];c.members.forEach(m=>{if(m[0]===ME)m[1]='ADMIN';if(m[0]===tgt)m[1]='OWNER'});c.version++;Chat.toast('群主已转让')}
   S.confirm=null;S.mem=null;break}
  case'send':return sendText();
  case'net-ok':S.net='ok';break;
  case'retry':{const row=el.closest('.row');const m=(S.msgs[c.id]||[]).find(x=>x.id===row.dataset.id);if(m){m.local={state:'sending'};render();setTimeout(()=>{delete m.local;render()},700);return}break}
  case'remove-local':{const row=el.closest('.row');S.msgs[c.id]=S.msgs[c.id].filter(x=>x.id!==row.dataset.id);break}
  case'cancel-upload':{const row=el.closest('.row');S.msgs[c.id]=S.msgs[c.id].filter(x=>x.id!==row.dataset.id);Chat.toast('已取消上传');break}
  case'download':Chat.toast('通过鉴权后流式下载，支持断点续传');return;
  case'view-image':Chat.toast('图片预览（V1 仅查看，不做编辑）');return;
 }
 render();
});
document.addEventListener('input',e=>{
 if(e.target.id==='draft'){S.draft=e.target.value;const b=document.querySelector('[data-act=send]');if(b)b.disabled=!S.draft.trim()}
 if(e.target.id==='q'){S.q=e.target.value;render()}
 if(e.target.id==='pq'){S.pick.q=e.target.value;render()}
 if(e.target.id==='gn'){S.pick.name=e.target.value;const x=document.querySelector('[data-act=do-create]');if(x)x.disabled=!(S.pick.name.trim()&&S.pick.sel.length>=2)}
});
document.addEventListener('keydown',e=>{if(e.target.id==='draft'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendText()}});
let c0;render();
