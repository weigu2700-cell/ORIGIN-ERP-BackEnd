/* 移动端原型：iPhone 画幅、纯前端演示。#board 显示评审看板；#screen=名称 直达单页。 */
const base=()=>({stack:['list'],conv:'110001',convs:JSON.parse(JSON.stringify(CONVS)),msgs:JSON.parse(JSON.stringify(MSGS)),
 sheet:null,alert:null,pick:{mode:'group',sel:[],name:'',q:'',add:false},draft:'',net:'ok',viewer:false,mem:null});
let S=base();
const $=s=>document.querySelector(s);
const cur=(st=S)=>st.convs.find(c=>c.id===st.conv);
const total=(st=S)=>st.convs.reduce((n,c)=>n+(c.muted?0:c.unread),0);
const myRole=c=>c.type==='GROUP'?(c.members.find(m=>m[0]===ME)||[0,'MEMBER'])[1]:null;
const topOf=st=>st.stack[st.stack.length-1];
const I=(k,s)=>s?ICON[k].replace('<svg','<svg style="width:'+s+';height:'+s+'"'):ICON[k];

const LOGO=`<svg viewBox="0 0 64 64" style="width:28px;height:28px;stroke:none"><path d="M32 5 55 18v28L32 59 9 46V18Z" fill="#203F54"/><path d="m10 18 22 13 22-13M32 31v27" fill="none" style="stroke:#E0A02B;stroke-width:3.5"/><path d="m21 12 23 13v12L32 44 20 37V25l12-7" fill="none" style="stroke:#fff;stroke-width:2.5;opacity:.92"/><circle cx="32" cy="31" r="4" fill="#E0A02B" style="stroke:#fff;stroke-width:2"/></svg>`;
function tabbar(st){const t=(ic,l,on,b)=>`<button class="${on?'on':''}">${ICON[ic]}<span>${l}</span>${b?`<span class="badge">${b}</span>`:''}</button>`;
 return `<div class="tabbar">${t('chat','消息',true,total(st)||'')}${t('grid','工作台')}${t('spark','AI助手')}${t('user','我的')}</div>`}

function convRow(c){
 const tm=dayLabel(c.time)==='今天'?clock(c.time):dayLabel(c.time);
 return `<div class="conv" data-conv="${c.id}"><div class="avwrap">${Chat.convAvatar(c,52)}${c.unread&&!c.muted?`<span class="badge">${c.unread}</span>`:''}</div>
 <div class="mid"><div class="top"><span class="nm">${c.name}</span>${c.status==='DISSOLVED'?'<span class="tag ro">已解散</span>':''}<span class="tm">${tm}</span></div>
 <div class="pv"><span class="t">${c.last}</span>${c.muted?`<span style="color:#9aa8b0">${ICON.bellOff}</span>`:''}${c.muted&&c.unread?`<span class="badge muted">${c.unread}</span>`:''}</div></div></div>`;
}
function screenList(st){
 const rows=[...st.convs].sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||new Date(b.time)-new Date(a.time));
 return {body:`<div class="orgbar">${LOGO}<b>当前企业</b>${ICON.chev.replace('<svg','<svg style="transform:rotate(90deg);font-size:14px"')}<span class="sp"></span>${ICON.search}${ICON.camera.replace('camera','')}</div>
  <div class="large"><h1>消息</h1><button data-act="new-direct" title="通讯录" style="background:transparent;color:var(--ink);margin-right:6px">${ICON.users}</button><button data-act="sheet-new" title="发起聊天">${ICON.plus}</button></div>
  ${st.net!=='ok'?netBanner(st):''}<div class="scroll" style="padding-bottom:100px">${rows.map(convRow).join('')}</div>`,tab:true};
}
function netBanner(st){return st.net==='offline'?`<div class="banner bad">${ICON.wifiOff}网络已断开，恢复后自动补拉</div>`:`<div class="banner warn">${ICON.retry}正在重新连接…</div>`}
function screenChat(st){
 const c=cur(st),msgs=st.msgs[c.id]||[],ro=c.status==='DISSOLVED';
 const sub=c.type==='GROUP'?c.members.length+' 人':c.type==='DIRECT'?userOf(c.peer).departmentName:'业务通知';
 let body;
 if(c.type==='SYSTEM'){
  body=`<div class="chatbg"><div class="day"><span>今天</span></div>${SYS_NOTES.map(n=>`<div class="row"><span class="avatar system" style="--s:36px">${I('bell','55%')}</span><div class="body"><div class="bubble"><b>${n.title}</b>\n${n.content}</div><div class="meta"><span class="tag admin">${n.tag}</span><span>${clock(n.time)}</span></div></div></div>`).join('')}</div>
  <div class="composer-m ro">${ICON.lock}系统通知为只读会话</div>`;
 }else{
  const foot=ro?`<div class="composer-m ro">${ICON.lock}该群已解散，仅可查看历史</div>`:
   `<div class="composer-m"><button class="plus" data-act="sheet-attach">${ICON.plus}</button><div class="in ${st.draft?'':'ph'}" id="draftbox">${st.draft||'输入消息'}</div><button class="send" data-act="send" ${st.draft.trim()?'':'disabled'}>${ICON.send}</button></div>`;
  body=`${st.net!=='ok'?netBanner(st):''}<div class="chatbg" id="chatbg">${Chat.list(c,msgs,{unreadFromSeq:c.unread&&c.id==='110001'?'8':null})}</div>${foot}`;
 }
 return {nav:`<div class="nav"><button data-act="back">${ICON.back}</button><div class="t"><b>${c.name}${c.muted?' 🔕':''}</b><small>${sub}</small></div>${c.type==='SYSTEM'?'<button></button>':`<button data-act="info">${ICON.more}</button>`}</div>`,body};
}
function screenPicker(st){
 const p=st.pick,exist=p.add?cur(st).members.map(m=>m[0]):[];
 const people=USERS.filter(u=>u.userId!==ME&&(!p.q||u.displayName.includes(p.q)||u.departmentName.includes(p.q)));
 const depts=[...new Set(people.map(u=>u.departmentName))];
 const rows=depts.map(d=>`<div class="sec-t">${d}</div>`+people.filter(u=>u.departmentName===d).map(u=>{const dis=exist.includes(u.userId),sel=p.sel.includes(u.userId);
  return `<div class="pkrow ${sel?'sel':''}" style="${dis?'opacity:.5':''}" data-ct="${u.userId}">${avatar(u,40)}<div>${u.displayName}<small>${dis?'已在群中':u.departmentName}</small></div>${p.mode==='direct'?`<span style="margin-left:auto;color:var(--muted)">${ICON.chev}</span>`:`<span class="cb">${sel?ICON.check:''}</span>`}</div>`}).join('')).join('');
 const title=p.add?'添加成员':p.mode==='direct'?'发起单聊':'创建群聊',n=p.sel.length,need=p.add?1:2;
 return {nav:`<div class="nav"><button class="txt" data-act="back">取消</button><div class="t"><b>${title}</b>${p.mode==='group'?`<small>已选 ${n} 人${p.add?'':' · 至少选 2 人'}</small>`:''}</div><button class="txt" data-act="${p.add?'do-add':'to-name'}" style="${n>=need?'':'color:#a9bcc6'}">${p.add?'添加':'下一步'}</button></div>`,
  body:`<div class="search-m">${ICON.search}<span>搜索姓名或部门</span></div>${p.mode==='group'&&n?`<div class="chips-m">${p.sel.map(id=>`<span class="chip">${userOf(id).displayName}<button data-rm="${id}">${ICON.x}</button></span>`).join('')}</div>`:''}<div class="scroll">${rows}<div style="height:30px"></div></div>`};
}
function screenName(st){
 const p=st.pick;
 return {nav:`<div class="nav"><button data-act="back">${ICON.back}</button><div class="t"><b>群聊信息</b></div><button class="txt" data-act="do-create" style="${p.name.trim()?'':'color:#a9bcc6'}">创建</button></div>`,
  body:`<div class="ghead" style="padding-top:18px"><span class="avatar group" style="--s:76px">${I('users','55%')}</span></div>
  <div class="field-m"><div class="fr"><span class="k">群名称</span><div id="nameBox" style="flex:1;${p.name?'':'color:#8798a2'}">${p.name||'例如：装配一组（1～64 字）'}</div></div></div>
  <div class="sec-t" style="padding-top:16px">成员（${p.sel.length+1}/200）</div>
  <div class="mgrid">${[ME,...p.sel].map(id=>`<div class="m">${avatar(userOf(id),46)}<span class="nm">${userOf(id).displayName}</span>${id===ME?'<span class="tag owner">群主</span>':''}</div>`).join('')}</div>
  <p style="margin:12px 24px;color:var(--muted);font-size:12px">你将成为群主。新成员只能看到加入之后的消息。</p>`};
}
function screenInfo(st){
 const c=cur(st),ro=c.status==='DISSOLVED',role=myRole(c),mem=Chat.members(c);
 const manage=!ro&&['OWNER','ADMIN'].includes(role);
 if(c.type==='DIRECT'){const u=userOf(c.peer);return {nav:`<div class="nav"><button data-act="back">${ICON.back}</button><div class="t"><b>聊天信息</b></div><button></button></div>`,
  body:`<div class="ghead">${avatar(u,76)}<b style="font-size:18px">${u.displayName}</b><span style="color:var(--muted)">${u.departmentName}</span></div><div class="group-m"><div class="cell">${ICON.bellOff}消息免打扰<span class="switch ${c.muted?'on':''}" data-act="mute"></span></div><div class="cell" data-act="to-group">${ICON.users}与 ${u.displayName} 一起建群<span style="margin-left:auto;color:var(--muted)">${ICON.chev}</span></div></div>`}}
 return {nav:`<div class="nav"><button data-act="back">${ICON.back}</button><div class="t"><b>群聊信息（${mem.length}）</b></div><button></button></div>`,
  body:`<div class="scroll" style="padding-bottom:30px"><div class="ghead"><span class="avatar group ${ro?'dissolved':''}" style="--s:72px">${I('users','55%')}</span><b style="font-size:18px">${c.name}</b><span style="color:var(--muted);font-size:12px">${ro?'已解散（只读）':'群版本 v'+c.version}</span></div>
  <div class="mgrid">${mem.map(m=>`<div class="m" ${manage&&m.userId!==ME&&!(role==='ADMIN'&&m.role!=='MEMBER')?`data-act="sheet-member" data-uid="${m.userId}"`:''}>${avatar(m,46)}<span class="nm">${m.displayName}</span>${m.role==='OWNER'?'<span class="tag owner">群主</span>':m.role==='ADMIN'?'<span class="tag admin">管理</span>':''}</div>`).join('')}${manage?`<div class="m"><div class="add" data-act="add-member">${ICON.plus}</div><span class="nm">添加</span></div>`:''}</div>
  ${manage?'<p style="margin:8px 28px 0;color:var(--muted);font-size:12px">点击成员可设置管理员、转让群主或移除</p>':''}
  <div class="group-m"><div class="cell">${ICON.bellOff}消息免打扰<span class="switch ${c.muted?'on':''}" data-act="mute"></span></div></div>
  <div class="group-m"><div class="cell"><span style="flex:1">群主</span><span style="color:var(--muted)">${userOf(c.ownerId||c.members.find(m=>m[1]==='OWNER')[0]).displayName}</span></div></div>
  ${ro?'<p style="margin:16px 28px;color:var(--muted);font-size:12px;text-align:center">群已解散，成员只能查看历史，不能发送或下载新文件</p>':
   `<div class="group-m"><div class="cell red" data-act="${role==='OWNER'?'ask-dissolve':'ask-leave'}">${role==='OWNER'?'解散群聊':'退出群聊'}</div></div>`}</div>`};
}
function sheetHTML(st){
 const k=st.sheet;if(!k)return '';
 let inner='';
 if(k==='new')inner=`<h5>发起聊天</h5><button class="opt" data-act="new-direct"><span class="ic">${ICON.user}</span><div>发起单聊<small>与同组织的一位员工</small></div></button><button class="opt" data-act="new-group"><span class="ic">${ICON.users}</span><div>创建群聊<small>3～200 人</small></div></button>`;
 if(k==='attach')inner=`<h5>发送文件或图片（单文件 ≤ 50 MB）</h5>
  <button class="opt" data-up="photo"><span class="ic">${ICON.image}</span><div>相册<small>选择图片</small></div></button>
  <button class="opt" data-up="camera"><span class="ic">${ICON.camera}</span><div>拍照<small>需要相机权限</small></div></button>
  <button class="opt" data-up="ok"><span class="ic">${ICON.doc}</span><div>文件：装配排产-12月.xlsx<small>24 KB · 通过检查</small></div></button>
  <button class="opt" data-up="slow"><span class="ic">${ICON.doc}</span><div>文件：设备台账.pdf<small>8 MB · 上传后检查</small></div></button>
  <button class="opt" data-up="reject"><span class="ic">${ICON.alert}</span><div>文件：受限文件.docx<small>安全检查未通过</small></div></button>
  <button class="opt" data-up="big"><span class="ic">${ICON.alert}</span><div>文件：全年资料.zip<small>62 MB · 超过上限</small></div></button>`;
 if(k==='member'){const u=userOf(st.mem),c=cur(st),role=myRole(c),m=c.members.find(x=>x[0]===st.mem);
  inner=`<h5>${u.displayName}</h5>${role==='OWNER'?`<button class="opt" data-act="${m[1]==='ADMIN'?'demote':'promote'}"><span class="ic">${ICON.users}</span><div>${m[1]==='ADMIN'?'取消管理员':'设为管理员'}</div></button><button class="opt" data-act="ask-transfer"><span class="ic">${ICON.user}</span><div>转让群主<small>你将变为管理员</small></div></button>`:''}<button class="opt danger" data-act="ask-remove"><span class="ic">${ICON.logout}</span><div>移出群聊<small>对方立即失去该群历史与文件访问权</small></div></button>`}
 if(!inner)return '';
 return `<div class="sheet-mask" data-act="close-sheet"><div class="sheet" onclick="event.stopPropagation()"><div class="grab"></div>${inner}<button class="cancel" data-act="close-sheet">取消</button></div></div>`;
}
const ALERTS={dissolve:['解散群聊','解散后全部成员只能查看历史，不能再发送消息或下载新文件；不可撤销。','解散'],leave:['退出群聊','退出后你将无法查看该群历史，重新加入也只能看到加入之后的消息。','退出'],transfer:['转让群主','转让后你变为管理员，新群主可解散群聊、任免管理员。','确认转让'],remove:['移出成员','对方将立即失去该群历史与文件访问权；已下载到设备的内容无法收回。','移出']};
function alertHTML(st){if(!st.alert)return '';const [tt,d,ok]=ALERTS[st.alert];const c=cur(st);
 return `<div class="sheet-mask" style="z-index:40"></div><div class="alert"><div class="ab"><b>${tt}</b><p>${d}</p><p style="font-size:11px;color:var(--muted)">提交携带 expectedVersion=v${c.version}，冲突时提示刷新</p></div><div class="af"><button class="p" data-act="close-alert">取消</button><button data-act="do-alert">${ok}</button></div></div>`}
function viewerHTML(st){return st.viewer?`<div class="viewer"><div style="height:56px"></div><div class="img" style="width:100%"><span class="cap" style="font-size:13px">3号工位现场.jpg · 812 KB</span></div><div class="vb"><span data-act="close-viewer">${ICON.x}</span><span>${ICON.down}</span></div></div>`:''}
function phone(st){
 const t=topOf(st);
 const scr=t==='list'?screenList(st):t==='chat'?screenChat(st):t==='picker'?screenPicker(st):t==='name'?screenName(st):screenInfo(st);
 return `<div class="phone"><div class="screen"><div class="island"></div><div class="status"><span>9:41</span><i>•••• ▮</i></div>${scr.nav||''}${scr.body}${scr.tab?tabbar(st):''}${(t==='list')?'<div class="homebar"></div>':''}${sheetHTML(st)}${alertHTML(st)}${viewerHTML(st)}</div></div>`;
}
const BOARD=[
 ['消息列表','系统通知 + 单聊 + 群聊，未读与静音',{}],
 ['发起聊天','+ 菜单：单聊 / 建群',{sheet:'new'}],
 ['选择成员','建群：多选 + 已选条',{stack:['list','picker'],pick:{mode:'group',sel:['80003','80004'],name:'',q:'',add:false}}],
 ['群聊信息填写','群名称与成员确认',{stack:['list','picker','name'],pick:{mode:'group',sel:['80003','80004'],name:'十一月交付协调',q:'',add:false}}],
 ['群聊','文件/图片/系统消息/未读分割线',{stack:['list','chat']}],
 ['发送文件','相册 / 拍照 / 文件，含各类结果示例',{stack:['list','chat'],sheet:'attach'}],
 ['上传与失败状态','上传中 / 安全检查 / 被拦截 / 发送失败',{stack:['list','chat'],uploads:1}],
 ['群信息（成员视角）','只读成员列表，可退出',{stack:['list','chat','info']}],
 ['群信息（群主视角）','添加成员、成员操作、解散',{stack:['list','chat','info'],conv:'110003'}],
 ['成员操作','设管理员 / 转让 / 移出',{stack:['list','chat','info'],conv:'110003',sheet:'member',mem:'80003'}],
 ['已解散的群','只读，可查看历史',{stack:['list','chat'],conv:'110005'}],
 ['断网与重连','顶部提示，发送失败可重试',{stack:['list','chat'],net:'offline'}],
 ['系统通知','只读业务通知会话',{stack:['list','chat'],conv:'sys'}],
 ['危险操作确认','解散群聊二次确认',{stack:['list','chat','info'],conv:'110003',alert:'dissolve'}]
];
function applyUploads(st){const ms=st.msgs['110001'];
 ms.push({id:'u1',seq:'10',senderId:ME,type:'FILE',text:'',createdAt:t(10,20),file:{name:'设备台账-11月.pdf',size:8123456,ext:'pdf'},local:{state:'uploading',progress:62}},
  {id:'u2',seq:'11',senderId:ME,type:'FILE',text:'',createdAt:t(10,21),file:{name:'质检报告.docx',size:420000,ext:'docx'},local:{state:'verifying'}},
  {id:'u3',seq:'12',senderId:ME,type:'FILE',text:'',createdAt:t(10,22),file:{name:'受限文件.docx',size:98000,ext:'docx'},local:{state:'rejected',reason:'未通过安全检查，已拦截'}},
  {id:'u4',seq:'13',senderId:ME,type:'TEXT',text:'我先把排产表发出来',createdAt:t(10,23),local:{state:'failed'}})}

function renderBoard(){
 $('#root').innerHTML=`<div class="board">${BOARD.map(([a,b,o])=>{const st={...base(),...o};if(o.uploads)applyUploads(st);return `<div>${phone(st)}<div class="cap">${a}<small>${b}</small></div></div>`}).join('')}</div>`;
 document.querySelectorAll('.chatbg').forEach(e=>e.scrollTop=e.scrollHeight);
}
const SCREENS=BOARD.map(b=>b[0]);
function renderApp(){
 const keep=null;
 $('#root').innerHTML=`<aside class="side"><h2>移动端原型</h2><p>可点击体验；下方跳转到评审状态。</p>${BOARD.map(([a],i)=>`<button data-jump="${i}">${a}</button>`).join('')}
  <h4>网络</h4><button data-net="ok" class="${S.net==='ok'?'on':''}">正常</button><button data-net="reconnecting" class="${S.net==='reconnecting'?'on':''}">重连中</button><button data-net="offline" class="${S.net==='offline'?'on':''}">断网</button></aside>
  <div class="stage">${phone(S)}</div>`;
 const c=$('#chatbg');if(c)c.scrollTop=c.scrollHeight;
 fit();
}
function fit(){const p=$('.phone');if(!p)return;const k=Math.min(1,(innerHeight-40)/844);p.style.transform=`scale(${k})`;p.style.margin=`${-(844*(1-k))/2}px 0`}
addEventListener('resize',fit);

function send(){const c=cur(),text=S.draft.trim();if(!text)return;
 const m={id:'L'+Date.now(),seq:'x',senderId:ME,type:'TEXT',text,createdAt:new Date().toISOString(),local:{state:S.net==='offline'?'failed':'sending'}};
 S.msgs[c.id].push(m);S.draft='';renderApp();
 if(m.local.state==='sending')setTimeout(()=>{delete m.local;c.last='我：'+text;c.time=m.createdAt;renderApp()},700)}
function upload(kind){const c=cur();S.sheet=null;
 if(kind==='big'){Chat.toast('文件超过 50 MB 上限，未上传');return renderApp()}
 const defs={ok:{name:'装配排产-12月.xlsx',size:24576,ext:'xlsx'},slow:{name:'设备台账.pdf',size:8123456,ext:'pdf'},reject:{name:'受限文件.docx',size:98000,ext:'docx'}};
 if(kind==='photo'||kind==='camera'){S.msgs[c.id].push({id:'I'+Date.now(),seq:'x',senderId:ME,type:'IMAGE',text:'',createdAt:new Date().toISOString(),file:{name:kind==='camera'?'拍摄.jpg':'相册图片.jpg',size:1800000,ext:'jpg'}});c.last='我：[图片]';renderApp();return}
 const f=defs[kind],m={id:'U'+Date.now(),seq:'x',senderId:ME,type:'FILE',text:'',createdAt:new Date().toISOString(),file:f,local:{state:'uploading',progress:0}};S.msgs[c.id].push(m);renderApp();
 let p=0;const tk=setInterval(()=>{if(!m.local||m.local.state!=='uploading'){clearInterval(tk);return}p+=kind==='slow'?8:25;
  if(p>=100){clearInterval(tk);m.local={state:'verifying'};renderApp();setTimeout(()=>{if(!m.local||m.local.state!=='verifying')return;
   if(kind==='reject'){m.local={state:'rejected',reason:'未通过安全检查，已拦截'}}else{delete m.local;c.last='我：[文件] '+f.name;Chat.toast('文件已通过检查并发送')}renderApp()},1600)}
  else{m.local.progress=p;renderApp()}},350)}

document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act],[data-conv],[data-ct],[data-rm],[data-up],[data-net],[data-jump]');if(!el)return;
 const d=el.dataset,c=cur();
 if(d.jump!==undefined){const [,,o]=BOARD[+d.jump];S={...base(),...o};if(o.uploads)applyUploads(S);return renderApp()}
 if(d.net){S.net=d.net;return renderApp()}
 if(d.conv){S.conv=d.conv;const cc=cur();cc.unread=0;S.stack=['list','chat'];return renderApp()}
 if(d.up)return upload(d.up);
 if(d.rm){S.pick.sel=S.pick.sel.filter(x=>x!==d.rm);return renderApp()}
 if(d.ct){const p=S.pick;if(p.add&&c.members.some(m=>m[0]===d.ct))return;
  if(p.mode==='direct'){let t=S.convs.find(x=>x.type==='DIRECT'&&x.peer===d.ct);if(!t){t={id:'D'+d.ct,type:'DIRECT',name:userOf(d.ct).displayName,peer:d.ct,status:'ACTIVE',unread:0,muted:false,time:new Date().toISOString(),last:'开始聊天吧'};S.convs.push(t);S.msgs[t.id]=[]}S.conv=t.id;S.stack=['list','chat'];return renderApp()}
  const i=p.sel.indexOf(d.ct);i>=0?p.sel.splice(i,1):p.sel.push(d.ct);return renderApp()}
 switch(d.act){
  case'sheet-new':S.sheet='new';break;case'sheet-attach':S.sheet='attach';break;case'close-sheet':S.sheet=null;break;
  case'sheet-member':S.mem=el.dataset.uid;S.sheet='member';break;
  case'new-direct':S.pick={mode:'direct',sel:[],name:'',q:'',add:false};S.stack=['list','picker'];S.sheet=null;break;
  case'new-group':S.pick={mode:'group',sel:[],name:'',q:'',add:false};S.stack=['list','picker'];S.sheet=null;break;
  case'to-group':S.pick={mode:'group',sel:[c.peer],name:'',q:'',add:false};S.stack=['list','picker'];break;
  case'add-member':S.pick={mode:'group',sel:[],name:'',q:'',add:true};S.stack.push('picker');break;
  case'to-name':if(S.pick.sel.length>=2)S.stack.push('name');else Chat.toast('请至少选择 2 位成员');break;
  case'do-create':{if(!S.pick.name.trim()){Chat.toast('请填写群名称');break}const id='G'+Date.now();
   S.convs.push({id,type:'GROUP',name:S.pick.name.trim(),status:'ACTIVE',myRole:'OWNER',version:1,members:[[ME,'OWNER'],...S.pick.sel.map(x=>[x,'MEMBER'])],unread:0,muted:false,time:new Date().toISOString(),last:'你创建了群聊'});
   S.msgs[id]=[{id:'S1',seq:'1',senderId:ME,type:'SYSTEM',createdAt:new Date().toISOString(),system:{description:'你创建了群聊'}}];S.conv=id;S.stack=['list','chat'];Chat.toast('群聊已创建');break}
  case'do-add':{if(!S.pick.sel.length)break;S.pick.sel.forEach(id=>c.members.push([id,'MEMBER']));c.version++;S.stack.pop();Chat.toast('已添加成员');break}
  case'back':S.stack.pop();if(!S.stack.length)S.stack=['list'];break;
  case'info':S.stack.push('info');break;
  case'mute':c.muted=!c.muted;break;
  case'promote':case'demote':{const m=c.members.find(x=>x[0]===S.mem);m[1]=d.act==='promote'?'ADMIN':'MEMBER';c.version++;S.sheet=null;Chat.toast('已更新');break}
  case'ask-transfer':S.sheet=null;S.alert='transfer';break;case'ask-remove':S.sheet=null;S.alert='remove';break;
  case'ask-dissolve':S.alert='dissolve';break;case'ask-leave':S.alert='leave';break;
  case'close-alert':S.alert=null;break;
  case'do-alert':{const k=S.alert;S.alert=null;
   if(k==='dissolve'){c.status='DISSOLVED';c.version++;Chat.toast('群聊已解散')}
   if(k==='leave'){S.convs=S.convs.filter(x=>x.id!==c.id);S.stack=['list'];Chat.toast('已退出群聊')}
   if(k==='remove'){c.members=c.members.filter(m=>m[0]!==S.mem);c.version++;Chat.toast('已移出成员')}
   if(k==='transfer'){c.members.forEach(m=>{if(m[0]===ME)m[1]='ADMIN';if(m[0]===S.mem)m[1]='OWNER'});c.version++;Chat.toast('群主已转让')}break}
  case'send':return send();
  case'retry':{const row=el.closest('.row'),m=S.msgs[c.id].find(x=>x.id===row.dataset.id);if(m){m.local={state:'sending'};renderApp();setTimeout(()=>{delete m.local;renderApp()},700)}return}
  case'remove-local':case'cancel-upload':{const row=el.closest('.row');S.msgs[c.id]=S.msgs[c.id].filter(x=>x.id!==row.dataset.id);break}
  case'view-image':S.viewer=true;break;case'close-viewer':S.viewer=false;break;
  case'download':Chat.toast('鉴权后流式下载，支持断点续传');return;
 }
 renderApp();
});
/* 文本输入：用 prompt 简化模拟键盘（原型不做真实输入法）。 */
document.addEventListener('click',e=>{
 if(e.target.closest('#draftbox')){const v=prompt('输入消息',S.draft);if(v!==null){S.draft=v;renderApp()}}
 if(e.target.closest('#nameBox')){const v=prompt('群名称（1～64 字）',S.pick.name);if(v!==null){S.pick.name=v.slice(0,64);renderApp()}}
});
const h=location.hash.slice(1);
if(h==='board')renderBoard();
else{const m=h.match(/^screen=(\d+)$/);if(m){const [,,o]=BOARD[+m[1]];S={...base(),...o};if(o.uploads)applyUploads(S)}renderApp()}
