/* 模拟数据：字段命名对齐 api.md（id/seq 用字符串，时间为 RFC3339）。仅用于原型，不是真实数据。 */
const ICON={
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
 clip:'<svg viewBox="0 0 24 24"><path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.5a1.7 1.7 0 0 1-2.4-2.4L14 7.5"/></svg>',
 image:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/></svg>',
 send:'<svg viewBox="0 0 24 24"><path d="M5 12 20 5l-4 14-3.5-5.5L5 12Z"/><path d="m12.5 13.5 3-3"/></svg>',
 info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/></svg>',
 bell:'<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15L6 17Z"/><path d="M10 21h4"/></svg>',
 bellOff:'<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 9-5.2M18 11v6l1.5 2H8M10 21h4M3 3l18 18"/></svg>',
 users:'<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="3.2"/><path d="M3 19a6 6 0 0 1 12 0"/><path d="M16 6.2a3.2 3.2 0 0 1 0 5.6M18 14a6 6 0 0 1 3 5"/></svg>',
 userPlus:'<svg viewBox="0 0 24 24"><circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/></svg>',
 chat:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5Z"/></svg>',
 check:'<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 x:'<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 down:'<svg viewBox="0 0 24 24"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
 chev:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
 more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
 wifiOff:'<svg viewBox="0 0 24 24"><path d="M2 8.8a15 15 0 0 1 5-3M22 8.8A15 15 0 0 0 11 5M5 12.5a10 10 0 0 1 3-2M19 12.5a10 10 0 0 0-3.5-2.2M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/></svg>',
 lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 alert:'<svg viewBox="0 0 24 24"><path d="M12 4 3 20h18L12 4Z"/><path d="M12 10v4M12 17v.01"/></svg>',
 retry:'<svg viewBox="0 0 24 24"><path d="M20 5v5h-5M4 19v-5h5M5.5 9A7.5 7.5 0 0 1 19 7l1 3M18.5 15A7.5 7.5 0 0 1 5 17l-1-3"/></svg>',
 camera:'<svg viewBox="0 0 24 24"><path d="M8 6 9.5 4h5L16 6h4v13H4V6h4Z"/><circle cx="12" cy="12.5" r="3.5"/></svg>',
 doc:'<svg viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7V3Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
 grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
 spark:'<svg viewBox="0 0 24 24"><path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7ZM19 16c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3Z"/></svg>',
 user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.7"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
 edit:'<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4"/></svg>',
 logout:'<svg viewBox="0 0 24 24"><path d="M10 4H5v16h5M14 8l5 4-5 4M8 12h11"/></svg>'
};
const COLORS=['#3c7c9c','#2a8c6a','#d99a2b','#8b67c7','#c44f4f','#3b6fb5','#5a8a3c'];
const USERS=[
 {userId:'80001',displayName:'顾威',departmentName:'技术部'},
 {userId:'80002',displayName:'李敏',departmentName:'装配车间'},
 {userId:'80003',displayName:'王强',departmentName:'仓储部'},
 {userId:'80004',displayName:'陈晨',departmentName:'生产计划'},
 {userId:'80005',displayName:'周杰',departmentName:'采购部'},
 {userId:'80006',displayName:'赵琳',departmentName:'装配车间'},
 {userId:'80007',displayName:'孙浩',departmentName:'质检部'},
 {userId:'80008',displayName:'吴雪',departmentName:'销售部'},
 {userId:'80009',displayName:'郑凯',departmentName:'设备维护'},
 {userId:'80010',displayName:'林悦',departmentName:'仓储部'}
];
const ME='80001';
const userOf=id=>USERS.find(u=>u.userId===id)||{displayName:'已离职员工',departmentName:''};
const colorOf=id=>COLORS[(+String(id).slice(-2))%COLORS.length];
const avatar=(u,s=40)=>`<span class="avatar" style="--s:${s}px;background:${colorOf(u.userId)}">${u.displayName.slice(-2).slice(0,2)}</span>`;
const t=(h,m,d=0)=>{const x=new Date();x.setDate(x.getDate()-d);x.setHours(h,m,0,0);return x.toISOString()};
const fmtBytes=n=>n>=1e6?(n/1e6).toFixed(1)+' MB':n>=1e3?Math.round(n/1e3)+' KB':n+' B';
const clock=iso=>{const d=new Date(iso);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const dayLabel=iso=>{const d=new Date(iso),n=new Date();const diff=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return diff===0?'今天':diff===1?'昨天':`${d.getMonth()+1}月${d.getDate()}日`};

const CONVS=[
 {id:'sys',type:'SYSTEM',name:'系统通知',pinned:true,unread:3,last:'报工审批结果：报工单 PR-1103-021 已通过审批',time:t(9,28),muted:false},
 {id:'110001',type:'GROUP',name:'装配一组',status:'ACTIVE',ownerId:'80002',myRole:'MEMBER',version:3,
  members:[['80002','OWNER'],['80001','MEMBER'],['80006','MEMBER'],['80007','ADMIN']],unread:2,muted:false,time:t(10,12),
  last:'李敏：工单资料已补齐',visibleFromSeq:'1'},
 {id:'110002',type:'DIRECT',name:'王强',peer:'80003',status:'ACTIVE',unread:0,muted:false,time:t(9,40),last:'好的，下午三点前入库',},
 {id:'110003',type:'GROUP',name:'仓储协同',status:'ACTIVE',ownerId:'80001',myRole:'OWNER',version:7,
  members:[['80001','OWNER'],['80003','ADMIN'],['80010','MEMBER'],['80004','MEMBER'],['80005','MEMBER'],['80009','MEMBER']],unread:9,muted:true,time:t(8,55),last:'王强：[图片]'},
 {id:'110004',type:'DIRECT',name:'陈晨',peer:'80004',status:'ACTIVE',unread:0,muted:false,time:t(17,5,1),last:'[文件] 十一月排产.xlsx'},
 {id:'110005',type:'GROUP',name:'采购审批沟通',status:'DISSOLVED',ownerId:'80005',myRole:'MEMBER',version:5,
  members:[['80005','OWNER'],['80001','MEMBER'],['80008','MEMBER']],unread:0,muted:false,time:t(11,20,3),last:'群主已解散该群聊'}
];
const M=(seq,sender,type,text,time,extra={})=>({id:'9'+String(seq).padStart(5,'0'),seq:String(seq),senderId:sender,type,text,createdAt:time,...extra});
const MSGS={
 '110001':[
  M(1,'80002','SYSTEM','',t(9,0,1),{system:{action:'GROUP_CREATED',description:'李敏 创建了群聊'}}),
  M(2,'80002','TEXT','今天的装配排产已经定了，大家看一下。',t(9,1,1)),
  M(3,'80006','TEXT','收到，A 线 3 号工位缺一批轴承，仓库能补吗？',t(9,6,1)),
  M(4,'80001','TEXT','我去跟仓库确认，十点前给你回复。',t(9,8,1)),
  M(5,'80007','SYSTEM','',t(8,30),{system:{action:'MEMBER_ADDED',description:'李敏 邀请 孙浩 加入了群聊'}}),
  M(6,'80002','FILE','',t(9,50),{file:{id:'700001',name:'装配排产-11月.xlsx',size:24681,ext:'xlsx',state:'READY'}}),
  M(7,'80002','IMAGE','',t(10,5),{file:{id:'700002',name:'3号工位现场.jpg',size:812345,ext:'jpg',state:'READY'}}),
  M(8,'80006','TEXT','看到了，现场确实少两托盘，先按图里的物料编码补。',t(10,9)),
  M(9,'80002','TEXT','工单资料已补齐',t(10,12))
 ],
 '110002':[
  M(1,'80001','TEXT','王强，今天的成品入库单能在下午处理吗？',t(9,32)),
  M(2,'80003','TEXT','好的，下午三点前入库',t(9,40))
 ],
 '110003':[
  M(1,'80001','SYSTEM','',t(8,0,2),{system:{action:'GROUP_CREATED',description:'你创建了群聊'}}),
  M(2,'80003','TEXT','原料仓今早到货 36 件，已上架。',t(8,40)),
  M(3,'80003','IMAGE','',t(8,55),{file:{id:'700003',name:'到货现场.jpg',size:640000,ext:'jpg',state:'READY'}})
 ],
 '110004':[M(1,'80004','FILE','',t(17,5,1),{file:{id:'700004',name:'十一月排产.xlsx',size:31200,ext:'xlsx',state:'READY'}})],
 '110005':[
  M(1,'80005','TEXT','PO202609110008 的价格差异大家看一下。',t(10,50,3)),
  M(2,'80005','SYSTEM','',t(11,20,3),{system:{action:'GROUP_DISSOLVED',description:'群主已解散该群聊，仅可查看历史'}})
 ]
};
const SYS_NOTES=[
 {title:'报工审批结果',content:'报工单 PR-1103-021 已通过审批，可查看后续成品入库单。',time:t(9,28),tag:'生产报工'},
 {title:'生产领料待办',content:'领料单 PL-1103-024 已审批，请核对物料后办理领料。',time:t(9,16),tag:'生产领料'},
 {title:'采购到货通知',content:'采购入库单 PI-1103-006 已审核，待仓库办理上架。',time:t(8,35),tag:'采购入库'}
];
