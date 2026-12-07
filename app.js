/* Carnet de muscu — appli perso hors ligne.
   Base : l'artefact « Carnet de muscu » (programme v9) de l'utilisateur, repris et adapté :
   données sur le téléphone uniquement, séance proposée par rotation, heure et durée,
   exception pectoraux, rappel de sauvegarde. Aucun code tiers. */
(function(){
"use strict";

/* ---------- Programme v9 ---------- */
var GROUPS={pec:"Pectoraux",dos:"Dos",trap:"Trapèze supérieur",dlat:"Deltoïde latéral",dant:"Deltoïde antérieur",dpost:"Deltoïde postérieur",bi:"Biceps",tri:"Triceps",quad:"Quadriceps",isch:"Ischio-jambiers",mol:"Mollets",abs:"Abdos",avb:"Avant-bras",add:"Adducteurs",autre:"Autre"};
var MAXSETS={pec:8}; /* séries max par muscle et par séance : 6, sauf pectoraux */
var EX={
 "incline-smith":["Développé incliné Smith (30°)","pec",0],
 "chest-press":["Chest press (siège abaissé)","pec",0],
 "pec-deck":["Pec deck (siège abaissé)","pec",1],
 "butterfly-inv":["Oiseau machine (butterfly inverse)","dpost",1],
 "militaire":["Développé militaire machine","dant",0],
 "elev-lat":["Élévations latérales poulie","dlat",1],
 "tri-oh":["Extension triceps poulie, bras au-dessus de la tête","tri",1],
 "tri-hanche":["Extension triceps poulie, à la hanche","tri",1],
 "tirage-barre":["Tirage vertical barre droite","dos",1],
 "tbar":["T-bar row","dos",0],
 "tirage-uni":["Tirage vertical unilatéral","dos",1],
 "shrug":["Shrug haltères, bras écartés ~30°","trap",0],
 "curl-incline":["Curl incliné haltères (45-60°)","bi",0],
 "curl-pupitre":["Curl pupitre","bi",0],
 "crunch":["Crunch poulie","abs",1],
 "leg-press":["Leg press orientation quadriceps","quad",0],
 "leg-ext":["Leg extension","quad",1],
 "rdl":["RDL (soulevé jambes tendues)","isch",0],
 "leg-curl":["Leg curl assis","isch",1],
 "mollets":["Extension mollets","mol",0],
 "pec-deck-serre":["Pec deck coudes rapprochés","pec",1],
 "shrug-tbar":["Shrugs T-bar (enchaînés après le T-bar)","trap",0],
 "curl-inverse":["Curl inversé barre EZ poulie (paumes vers le bas)","avb",1],
 "ext-ez-incline":["Extension triceps barre EZ, banc incliné","tri",0],
 "adducteurs":["Adducteurs machine","add",1]
};
var SES=[
 {id:"ua",label:"Upper A",day:1,focus:"Pecs et dos en tête",ex:[
  ["chest-press",3,"8-10","2/1/1",150],["tirage-barre",3,"8-10","2/1/1",150],["pec-deck",2,"10-12","1/1",90],["tirage-uni",2,"10-12","1/1",90,"Ramène le coude vers la hanche, bras tendu en haut."],["elev-lat",3,"12-20","1/1/1",60],["curl-incline",3,"8-12","1/1/1",90],["curl-inverse",3,"10-15","1/1/1",75,"Prise large, paumes vers le bas."],["tri-hanche",2,"12-15","1/1",60],["crunch",2,"12-15","1/1",60]]},
 {id:"la",label:"Lower A",day:2,focus:"RDL · haut du corps en fin de séance",ex:[
  ["rdl",2,"8-10","3/2",180,"Avec sangles. Jamais sous RIR 2."],["leg-press",3,"8-10","2/1/1",150],["leg-curl",2,"10-12","1/1",90],["adducteurs",2,"12-15","1/1",90],["mollets",2,"10-15","1/1",75],["militaire",3,"8-10","2/1/1",120],["elev-lat",3,"12-20","1/1/1",60],["butterfly-inv",3,"12-15","1/1/1",60]]},
 {id:"ub",label:"Upper B",day:4,focus:"T-bar avec shrugs intégrés",ex:[
  ["pec-deck-serre",3,"10-12","1/1/1",90],["tbar",3,"8-10","2/1/1",150,"Shrugs à l'échec enchaînés à la fin de chaque série. Dos neutre."],["chest-press",2,"8-10","1/1",150],["tirage-uni",2,"10-12","1/1",90,"Ramène le coude vers la hanche, bras tendu en haut."],["elev-lat",3,"12-20","1/1/1",60],["curl-incline",3,"8-12","1/1/1",90],["curl-inverse",3,"10-15","1/1/1",75,"Prise large, paumes vers le bas."],["ext-ez-incline",2,"10-12","1/1",90],["crunch",2,"12-15","1/1",60]]},
 {id:"lb",label:"Lower B",day:5,focus:"Sans RDL · haut du corps en fin de séance",ex:[
  ["leg-press",3,"10-12","2/1/1",150],["leg-curl",2,"10-12","1/1",90],["adducteurs",2,"12-15","1/1",90],["mollets",3,"10-15","1/1/1",75],["militaire",3,"8-10","2/1/1",120],["elev-lat",3,"12-20","1/1/1",60],["butterfly-inv",3,"12-15","1/1/1",60]]}
];
function defaultProgramme(){return {version:9,sessions:SES.map(function(s){return {id:s.id,label:s.label,day:s.day,focus:s.focus,exercises:s.ex.map(function(e){var d=EX[e[0]];return {id:e[0],name:d[0],group:d[1],plates:!!d[2],sets:e[1],reps:e[2],rir:e[3],rest:e[4],hint:e[5]||""};})};})};}

var TIPS={
 rir:"RIR = répétitions en réserve : combien tu aurais encore pu en faire. 0 = échec.",
 prog:"Double progression : quand tu atteins le haut de la fourchette sur toutes les séries, tu montes la charge et tu repars du bas de la fourchette.",
 deload:"Deload : une semaine allégée (1 série par exercice, RIR 4-5, mêmes charges) pour récupérer.",
 plates:"Machine à plaques de 5 kg : on monte d'une plaque quand toutes les séries dépassent le haut de la fourchette de 3 reps.",
 data:"Tes séances sont enregistrées sur ce téléphone uniquement, même sans réseau. Exporte un CSV chaque semaine : c'est ta sauvegarde."
};

/* ---------- Utilitaires ---------- */
var DAYS=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],MONTHS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function num(v){if(v==null||v==="")return null;var n=parseFloat(String(v).replace(",",".").replace(/[^0-9.\-]/g,""));return isFinite(n)?n:null;}
function fmt(n){return n==null?"–":String(Math.round(n*100)/100).replace(".",",");}
function range(r){var m=String(r||"").match(/(\d+)\s*[-–à]\s*(\d+)/);if(m)return [+m[1],+m[2]];var k=parseInt(r,10);return [k||0,k||0];}
function rirList(r,n){var a=String(r||"").split("/").map(function(x){return parseInt(x,10);});var out=[];for(var i=0;i<n;i++){var v=isFinite(a[i])?a[i]:(isFinite(a[a.length-1])?a[a.length-1]:1);out.push(v);}return out;}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function pISO(s){var p=s.split("-").map(Number);return new Date(p[0],p[1]-1,p[2]);}
function addDays(s,n){var d=pISO(s);d.setDate(d.getDate()+n);return iso(d);}
function weekStart(s){var d=pISO(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d);}
function fdate(s){var d=pISO(s);return DAYS[d.getDay()]+" "+d.getDate()+" "+MONTHS[d.getMonth()];}
function frDate(s){var p=s.split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function today(){return iso(new Date());}
function clone(o){return JSON.parse(JSON.stringify(o));}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\(x ?cote\)/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function slug(s){return norm(s).replace(/ /g,"-").slice(0,40)||"exercice";}
function restTxt(s){var m=Math.floor(s/60),r=s%60;return m+" min"+(r?" "+r:"");}
function hm(t){var d=new Date(t);return d.getHours()+"h"+String(d.getMinutes()).padStart(2,"0");}
function durTxt(L){if(!L.startedAt||!L.finishedAt||L.finishedAt<=L.startedAt)return "";var m=Math.round((L.finishedAt-L.startedAt)/60000);if(m<1)return "";return m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0");}
function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
var storageOk=true;
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));storageOk=true;}catch(e){storageOk=false;}}

/* ---------- État ---------- */
var S={
 prog:(function(){var p=lsGet("mc.prog",null);return p&&p.version>=9?p:defaultProgramme();})(),
 logs:lsGet("mc.logs",{}),
 lastExport:lsGet("mc.lastExport",0),
 view:"seance",date:today(),sid:null,draft:null,sel:null,timer:null,
 weekOff:0,histEx:null,pdraft:null,psid:"ua",pconfirm:false,
 imp:null,csvText:null,bubbleFor:null,hideInstall:lsGet("mc.hideInstall",false)
};
var needRender=false;

function sess(id){return S.prog.sessions.filter(function(s){return s.id===id;})[0]||S.prog.sessions[0];}
function sessLabel(L){var s=S.prog.sessions.filter(function(x){return x.id===L.session;})[0];return s?s.label:(L.label||L.session||"");}
function logId(date,sid){return date+"_"+sid;}
function sortedLogs(){return Object.keys(S.logs).map(function(k){return S.logs[k];}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(b.updatedAt||0)-(a.updatedAt||0);});}
function doneSets(ex){return (ex&&ex.sets||[]).filter(function(s){return s.done;});}
function hasWork(L){return (L.exercises||[]).some(function(e){return doneSets(e).length;});}

/* Séance proposée : celle déjà commencée ce jour-là, sinon la suivante dans la rotation */
function defaultSession(date){
 var ss=S.prog.sessions,all=sortedLogs();
 for(var i=0;i<all.length;i++){if(all[i].date===date&&sess(all[i].session).id===all[i].session)return all[i].session;}
 for(i=0;i<all.length;i++){var L=all[i];if(L.date>=date||!hasWork(L))continue;
  var k=ss.map(function(s){return s.id;}).indexOf(L.session);if(k>=0)return ss[(k+1)%ss.length].id;}
 var dow=pISO(date).getDay(),byDay=ss.slice().sort(function(a,b){return a.day-b.day;});
 for(i=0;i<byDay.length;i++)if(byDay[i].day>=dow)return byDay[i].id;
 return ss[0].id;
}

/* Dernière performance : même séance d'abord, sinon même exercice ailleurs */
function lastPerf(exId,sid,date){
 var all=sortedLogs(),same=null,any=null,id=logId(date,sid);
 for(var i=0;i<all.length;i++){var L=all[i];if(L.date>date||logId(L.date,L.session)===id)continue;
  var ex=(L.exercises||[]).filter(function(e){return e.exId===exId&&doneSets(e).length;})[0];
  if(!ex)continue;if(!any)any={log:L,ex:ex};if(L.session===sid){same={log:L,ex:ex};break;}}
 return same||any;
}
function metaOf(e){return {group:e.group,sets:e.sets,reps:e.reps,rir:e.rir,rest:e.rest,plates:!!e.plates,hint:e.hint||""};}
function makeEx(e,sid,date){
 var lp=lastPerf(e.id,sid,date),r=range(e.reps),rr=rirList(e.rir,e.sets),prev=lp?doneSets(lp.ex):[];
 var sets=[];for(var i=0;i<e.sets;i++){var p=prev[i]||prev[prev.length-1];sets.push({kg:p?p.kg:null,reps:p&&p.reps!=null?p.reps:r[0],rir:rr[i],done:false});}
 return {exId:e.id,name:e.name,meta:metaOf(e),sets:sets,note:""};
}
function buildLog(date,sid){var s=sess(sid);return {date:date,session:s.id,label:s.label,exercises:s.exercises.map(function(e){return makeEx(e,s.id,date);}),bodyweight:null,signals:{},finished:false,startedAt:0,finishedAt:0,updatedAt:0};}
function cur(){var id=logId(S.date,S.sid);if(S.logs[id])return S.logs[id];if(!S.draft||logId(S.draft.date,S.draft.session)!==id)S.draft=buildLog(S.date,S.sid);return S.draft;}
function touch(){var L=cur(),id=logId(L.date,L.session);if(!S.logs[id]){S.logs[id]=L;S.draft=null;}var now=Date.now();if(!L.startedAt)L.startedAt=now;L.updatedAt=now;persist();}
function persist(){lsSet("mc.logs",S.logs);lsSet("mc.prog",S.prog);updateStatus();}

/* Double progression */
function suggestion(ex,L){
 var lp=lastPerf(ex.exId,L.session,L.date);if(!lp)return null;
 var m=ex.meta,sets=doneSets(lp.ex),r=range(m.reps);if(sets.length<m.sets)return null;
 var need=m.plates?r[1]+3:r[1];
 for(var i=0;i<m.sets;i++){if(sets[i].reps==null||sets[i].reps<need||!sets[i].kg)return null;}
 var kg=Math.max.apply(null,sets.slice(0,m.sets).map(function(s){return s.kg;}));
 var to=m.plates?kg+5:Math.ceil((kg*1.025)/2.5-1e-9)*2.5;if(to<=kg)to=kg+2.5;
 return {from:kg,to:to,plates:m.plates,need:need};
}

/* Deload */
function weekLogs(ws){var we=addDays(ws,6);return sortedLogs().filter(function(L){return L.date>=ws&&L.date<=we;});}
function bestOf(ex){var b=null;doneSets(ex).forEach(function(s){if(s.kg!=null&&s.reps!=null){var v=s.kg*s.reps;if(b==null||v>b)b=v;}});return b;}
function rirSum(ex){var t=0,ok=true;doneSets(ex).forEach(function(s){if(s.rir==null)ok=false;else t+=s.rir;});return ok?t:null;}
function weekSignals(ws){
 var sig={},drops=0;
 weekLogs(ws).forEach(function(L){var g=L.signals||{};["sommeil","douleur","envie"].forEach(function(k){if(g[k])sig[k]=1;});
  (L.exercises||[]).forEach(function(ex){var b=bestOf(ex);if(b==null)return;var lp=lastPerf(ex.exId,L.session,L.date);if(!lp)return;var pb=bestOf(lp.ex),r1=rirSum(ex),r0=rirSum(lp.ex);if(pb!=null&&b<pb&&r1!=null&&r0!=null&&r1===r0)drops++;});});
 if(drops>=3)sig.baisse=1;return sig;
}
var SIGLBL={sommeil:"sommeil dégradé",douleur:"douleur articulaire",envie:"perte d'envie",baisse:"baisse de perf sur 3 exercices"};
function deloadAdvice(ws){var a=weekSignals(ws),b=weekSignals(addDays(ws,-7));return Object.keys(a).length>=2&&Object.keys(b).length>=2?{now:a,prev:b}:null;}

/* ---------- Installation, sauvegarde ---------- */
function isStandalone(){return window.navigator.standalone===true||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);}
function backupDue(){var ks=Object.keys(S.logs);if(!ks.length)return false;var since=S.lastExport||Math.min.apply(null,ks.map(function(k){return S.logs[k].startedAt||S.logs[k].updatedAt||Date.now();}));return Date.now()-since>7*864e5;}
function updateStatus(){var el=document.getElementById("st");if(!el)return;el.innerHTML=(storageOk?"Sur ce téléphone":"Stockage plein !")+' <button class="tip" data-a="tip" data-k="data" aria-label="Où sont mes données ?">?</button>';}
if(navigator.storage&&navigator.storage.persist){try{navigator.storage.persist();}catch(e){}}
if("serviceWorker" in navigator&&/^https?:/.test(location.protocol)){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}

/* ---------- Minuteur ---------- */
var actx=null;
function ensureAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();}catch(e){}}
function beep(){try{if(!actx)return;var t=actx.currentTime;[0,0.25,0.5].forEach(function(o,i){var g=actx.createGain(),os=actx.createOscillator();os.frequency.value=i===2?1175:880;g.gain.setValueAtTime(0.0001,t+o);g.gain.exponentialRampToValueAtTime(0.35,t+o+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+o+0.18);os.connect(g);g.connect(actx.destination);os.start(t+o);os.stop(t+o+0.2);});}catch(e){}}
var wake=null;
function keepAwake(){try{if(navigator.wakeLock&&!wake)navigator.wakeLock.request("screen").then(function(w){wake=w;w.addEventListener("release",function(){wake=null;});}).catch(function(){});}catch(e){}}
function startTimer(sec,label){S.timer={end:Date.now()+sec*1000,total:sec,label:label,rang:false};keepAwake();drawTimer();}
function drawTimer(){
 var el=document.getElementById("timer");if(!S.timer){el.hidden=true;el.innerHTML="";return;}
 var left=Math.round((S.timer.end-Date.now())/1000),T=S.timer;el.hidden=false;
 if(left<=0){if(!T.rang){T.rang=true;beep();T.hideAt=Date.now()+8000;}if(Date.now()>T.hideAt){S.timer=null;el.hidden=true;return;}
  el.innerHTML='<div class="tbar end" role="status"><div class="tl"><div class="tt">C\'est reparti</div><div class="ts">'+esc(T.label)+'</div></div><button data-a="tclose">OK</button></div>';return;}
 var m=Math.floor(left/60),s=left%60,pct=Math.max(0,Math.min(100,100*(1-left/T.total)));
 el.innerHTML='<div class="tbar" role="timer"><div class="tl"><div class="ts">Repos · '+esc(T.label)+'</div><div class="tt">'+m+":"+String(s).padStart(2,"0")+'</div></div><button data-a="t30">+30 s</button><button data-a="tskip">Passer</button><span class="tp" style="width:'+pct+'%"></span></div>';
}
setInterval(function(){if(S.timer)drawTimer();},250);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"){if(S.timer){wake=null;keepAwake();drawTimer();}if(S.date<today()&&!S.logs[logId(S.date,S.sid)]){S.date=today();S.sid=defaultSession(S.date);S.draft=null;safeRender();}}});

/* ---------- Rendu ---------- */
var CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function tip(k,label){return '<button class="tip" data-a="tip" data-k="'+k+'" aria-label="'+esc(label||"Explication")+'">?</button>';}
function safeRender(){var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.id!=="sdate"){needRender=true;return;}render();}
document.addEventListener("focusout",function(){setTimeout(function(){if(needRender){var a=document.activeElement;if(!a||!/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){needRender=false;render();}}},50);});

function render(){
 document.querySelectorAll("#tabs button").forEach(function(b){b.classList.toggle("on",b.dataset.v===S.view);});
 var top=document.getElementById("top"),main=document.getElementById("main");
 if(S.view==="seance"){top.innerHTML=headSeance();main.innerHTML=viewSeance();}
 else if(S.view==="semaine"){top.innerHTML=headPlain("Semaine");main.innerHTML=viewSemaine();}
 else if(S.view==="historique"){top.innerHTML=headPlain("Historique");main.innerHTML=viewHist();}
 else{top.innerHTML=headPlain("Programme");main.innerHTML=viewProg();}
 updateStatus();drawTimer();
 var si=document.getElementById("stepin");if(si&&S.sel&&S.sel.focus){si.focus();si.select();}
}
function headPlain(t){return '<div class="titlebar"><h1>'+t+'</h1><div class="status" id="st"></div></div>';}
function headSeance(){
 var ws=weekStart(S.date),wl=weekLogs(ws);
 var chips=S.prog.sessions.map(function(s){var done=wl.some(function(L){return L.session===s.id&&L.finished;});return '<button class="chip'+(s.id===S.sid?" on":"")+(done?" done":"")+'" data-a="ses" data-s="'+s.id+'">'+esc(s.label)+'</button>';}).join("");
 return '<div class="titlebar"><h1>Séance</h1><div class="status" id="st"></div></div><div class="chips">'+chips+'</div>'+
  '<div class="sub"><input type="date" id="sdate" value="'+S.date+'" aria-label="Date"><span>'+esc(sess(S.sid).focus||"")+'</span></div>';
}
function lastTxt(lp,i){if(!lp)return "–";var d=doneSets(lp.ex),s=d[i];if(!s)return "–";return fmt(s.kg)+(s.reps!=null?" × "+s.reps:" kg");}
function viewSeance(){
 var L=cur(),h="",adv=deloadAdvice(weekStart(L.date));
 if(!isStandalone()&&isIOS()&&!S.hideInstall)h+='<div class="note-box">Pour l\'installer : bouton <b>Partager</b> de Safari, puis <b>Sur l\'écran d\'accueil</b>.<div class="mini"><button class="lnk" data-a="hideinst">Compris</button></div></div>';
 if(backupDue())h+='<div class="alert"><b>Sauvegarde</b> : dernier export il y a plus de 7 jours.<div class="mini"><button class="lnk red" data-a="export">Exporter maintenant</button></div></div>';
 if(adv)h+='<div class="alert"><b>Deload conseillé</b> '+tip("deload","Qu'est-ce qu'un deload ?")+'<br>2 signaux ou plus deux semaines de suite : '+Object.keys(adv.now).map(function(k){return SIGLBL[k];}).join(", ")+'.</div>';
 L.exercises.forEach(function(ex,ei){
  var m=ex.meta,lp=lastPerf(ex.exId,L.session,L.date),sg=suggestion(ex,L),r=range(m.reps);
  h+='<section class="card"><div class="exhead"><div style="min-width:0"><div class="exname">'+(ei+1)+". "+esc(ex.name)+'</div><div class="meta">'+m.sets+" × "+esc(m.reps)+" · RIR "+esc(m.rir)+" · "+restTxt(m.rest)+'</div>'+(m.hint?'<div class="hint">'+esc(m.hint)+'</div>':"")+'</div><span class="grp">'+esc(GROUPS[m.group]||m.group)+'</span></div>';
  if(sg){var applied=ex.sets.every(function(s){return s.done||(s.kg!=null&&s.kg>=sg.to);});
   h+='<div class="prog"><span><b>Monter la charge</b> '+tip(sg.plates?"plates":"prog","Pourquoi ?")+'<br>'+fmt(sg.from)+" → "+fmt(sg.to)+" kg"+(sg.plates?" (+1 plaque)":"")+'</span>'+(applied?'<span class="small muted">Appliqué</span>':'<button class="go" data-a="apply" data-e="'+ei+'" data-kg="'+sg.to+'">Mettre '+fmt(sg.to)+' kg</button>')+'</div>';}
  h+='<div class="rows"><div class="row lbl"><span>#</span><span>Dernière fois</span><span>kg</span><span>reps</span><span>RIR '+tip("rir","Qu'est-ce que le RIR ?")+'</span><span></span></div>';
  ex.sets.forEach(function(st,si){
   var sel=S.sel&&S.sel.e===ei&&S.sel.s===si?S.sel.f:null;
   function box(f,v){return '<button class="box'+(sel===f?" sel":"")+(v==null?" empty":"")+'" data-a="field" data-e="'+ei+'" data-s="'+si+'" data-f="'+f+'" aria-label="'+({kg:"Charge",reps:"Répétitions",rir:"RIR"}[f])+" série "+(si+1)+'">'+(v==null?"–":fmt(v))+'</button>';}
   h+='<div class="row'+(st.done?" isdone":"")+'"><span class="idx">'+(si+1)+'</span><span class="last">'+lastTxt(lp,si)+'</span>'+box("kg",st.kg)+box("reps",st.reps)+box("rir",st.rir)+'<button class="check" data-a="done" data-e="'+ei+'" data-s="'+si+'" aria-label="'+(st.done?"Annuler la série ":"Valider la série ")+(si+1)+'" aria-pressed="'+(st.done?"true":"false")+'">'+CHECK+'</button></div>';
   if(sel){var v=st[sel],lab={kg:"Charge (kg)",reps:"Répétitions",rir:"RIR ressenti (0 = échec)"}[sel];
    h+='<div class="stepper"><button data-a="step" data-d="-1" aria-label="Moins">−</button><input id="stepin" inputmode="decimal" value="'+(v==null?"":fmt(v))+'" aria-label="'+lab+'"><button data-a="step" data-d="1" aria-label="Plus">+</button><div class="what">'+lab+(sel==="kg"?" · pas de "+(m.plates?"5":"2,5")+" kg":"")+(sel==="reps"?" · fourchette "+r[0]+"-"+r[1]:"")+'</div></div>';}
  });
  h+='</div><div class="mini"><button class="lnk" data-a="addset" data-e="'+ei+'">+ Série</button>'+(ex.sets.length>1&&!ex.sets[ex.sets.length-1].done?'<button class="lnk" data-a="rmset" data-e="'+ei+'">Retirer la dernière</button>':"")+'</div>'+
   '<textarea class="note" data-note="'+ei+'" rows="1" placeholder="Note" aria-label="Note pour '+esc(ex.name)+'">'+esc(ex.note||"")+'</textarea></section>';
 });
 var g=L.signals||{},when=L.startedAt?'Début '+hm(L.startedAt)+(L.finishedAt?' · fin '+hm(L.finishedAt)+' · '+durTxt(L):''):'';
 h+='<section class="card"><h2>Fin de séance</h2>'+(when?'<p class="muted small" style="margin:4px 0 0">'+when+'</p>':'')+'<div style="display:grid;gap:12px;margin-top:12px"><div class="bwline"><label for="bw" class="muted" style="flex:1">Poids du corps (kg)</label><input id="bw" class="inp" inputmode="decimal" value="'+(L.bodyweight==null?"":fmt(L.bodyweight))+'" placeholder="–"></div>'+
  '<div><div class="muted small" style="margin-bottom:6px;display:flex;gap:6px;align-items:center">Signaux de fatigue '+tip("deload","Qu'est-ce qu'un deload ?")+'</div><div class="sigs">'+
  [["sommeil","Mal dormi"],["douleur","Douleur articulaire"],["envie","Pas envie"]].map(function(x){return '<button class="sig'+(g[x[0]]?" on":"")+'" data-a="sig" data-k="'+x[0]+'" aria-pressed="'+(g[x[0]]?"true":"false")+'">'+x[1]+'</button>';}).join("")+'</div></div>'+
  '<button class="btn '+(L.finished?"":"red ")+'full" data-a="finish">'+(L.finished?"Séance terminée ✓ (rouvrir)":"Terminer la séance")+'</button></div></section>';
 return h;
}

function viewSemaine(){
 var ws=addDays(weekStart(today()),7*S.weekOff),wl=weekLogs(ws).filter(hasWork),h="";
 h+='<div class="weeknav"><button data-a="wk" data-d="-1" aria-label="Semaine précédente">‹</button><h2>Semaine du '+fdate(ws)+'</h2><button data-a="wk" data-d="1" aria-label="Semaine suivante">›</button></div>';
 var adv=deloadAdvice(ws);
 if(adv)h+='<div class="alert"><b>Deload conseillé</b> '+tip("deload","Qu'est-ce qu'un deload ?")+'<br>Cette semaine : '+Object.keys(adv.now).map(function(k){return SIGLBL[k];}).join(", ")+'. Semaine d\'avant : '+Object.keys(adv.prev).map(function(k){return SIGLBL[k];}).join(", ")+'.</div>';
 else{var sg=Object.keys(weekSignals(ws));if(sg.length)h+='<div class="note-box">Signal noté : '+sg.map(function(k){return SIGLBL[k];}).join(", ")+'. Deload conseillé si 2 signaux reviennent 2 semaines de suite.</div>';}
 h+='<section class="card"><h2>Séances ('+wl.length+')</h2><div class="sesslist" style="margin-top:10px">';
 if(!wl.length)h+='<p class="muted small" style="margin:0">Aucune séance cette semaine.</p>';
 wl.slice().reverse().forEach(function(L){var d=durTxt(L);h+='<div class="sessrow"><span style="font-weight:600">'+esc(sessLabel(L))+'</span><span class="pill'+(L.finished?" ok":"")+'">'+fdate(L.date)+(d?" · "+d:"")+(L.finished?"":" · en cours")+'</span></div>';});
 h+='</div></section>';
 /* Volume : prévu = programme × nombre de séances faites ou au moins une rotation complète */
 var plan={},done={},order=[],cnt={};wl.forEach(function(L){cnt[L.session]=(cnt[L.session]||0)+1;});
 S.prog.sessions.forEach(function(s){var k=Math.max(1,cnt[s.id]||0);s.exercises.forEach(function(e){if(!(e.group in plan)){plan[e.group]=0;order.push(e.group);}plan[e.group]+=(+e.sets||0)*k;});});
 wl.forEach(function(L){L.exercises.forEach(function(e){var g=e.meta&&e.meta.group;if(!g)return;if(!(g in plan)){plan[g]=0;order.push(g);}done[g]=(done[g]||0)+doneSets(e).length;});});
 var tp=0,td=0;order.forEach(function(g){tp+=plan[g];td+=done[g]||0;});
 h+='<section class="card"><h2>Séries par muscle</h2><p class="muted small" style="margin:4px 0 12px">Faites / prévues. Total : '+td+' / '+tp+'</p><div class="vol">';
 order.forEach(function(g){var d=done[g]||0,p=plan[g],pc=p?Math.min(100,Math.round(100*d/p)):0;h+='<div class="volrow"><span>'+esc(GROUPS[g]||g)+'</span><span style="text-align:right;font-weight:600">'+d+' / '+p+'</span><div class="bar"><i class="'+(d>=p&&p?"full":"")+'" style="width:'+pc+'%"></i></div></div>';});
 h+='</div></section>';
 var bw=sortedLogs().filter(function(L){return L.bodyweight!=null;})[0];
 if(bw)h+='<section class="card"><h2>Poids du corps</h2><p style="margin:6px 0 0"><span style="font-size:28px;font-weight:600">'+fmt(bw.bodyweight)+' kg</span> <span class="muted">le '+fdate(bw.date)+'</span></p></section>';
 return h;
}

function exOptions(){
 var seen={},out=[];S.prog.sessions.forEach(function(s){s.exercises.forEach(function(e){if(!seen[e.id]){seen[e.id]=1;out.push([e.id,e.name]);}});});
 sortedLogs().forEach(function(L){L.exercises.forEach(function(e){if(!seen[e.exId]){seen[e.exId]=1;out.push([e.exId,e.name+" (ancien)"]);}});});
 return out;
}
function chart(points){
 if(points.length<2)return '<p class="muted small">La courbe apparaît à partir de 2 séances.</p>';
 var W=340,H=150,l=36,r=14,t=22,b=26,vals=points.map(function(p){return p.v;}),mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);
 if(mn===mx){mn-=2.5;mx+=2.5;}var pad=(mx-mn)*0.15;mn-=pad;mx+=pad;
 function X(i){return l+(W-l-r)*(i/(points.length-1));}function Y(v){return t+(H-t-b)*(1-(v-mn)/(mx-mn));}
 var g="";[mn+(mx-mn)*0.1,(mn+mx)/2,mx-(mx-mn)*0.1].forEach(function(v){g+='<line class="grid" x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text x="'+(l-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+fmt(Math.round(v*2)/2)+'</text>';});
 var path=points.map(function(p,i){return (i?"L":"M")+X(i).toFixed(1)+" "+Y(p.v).toFixed(1);}).join(" ");
 var dots=points.map(function(p,i){var lab=p.lab&&(points.length<=10||i===points.length-1)?'<text class="rl" x="'+X(i).toFixed(1)+'" y="'+(Y(p.v)-9).toFixed(1)+'" text-anchor="middle">'+esc(p.lab)+'</text>':"";return '<circle class="pt'+(i===points.length-1?" end":"")+'" cx="'+X(i).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="4"/>'+lab;}).join("");
 var dl='<text x="'+X(0)+'" y="'+(H-6)+'" text-anchor="start">'+esc(points[0].d)+'</text><text x="'+X(points.length-1)+'" y="'+(H-6)+'" text-anchor="end">'+esc(points[points.length-1].d)+'</text>';
 return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Évolution de la charge">'+g+'<path class="ln" d="'+path+'"/>'+dots+dl+'</svg>';
}
function viewHist(){
 var opts=exOptions();if(!S.histEx)S.histEx=opts[0]?opts[0][0]:"bw";
 var h='<section class="card"><div class="field"><label for="histsel">Exercice</label><select id="histsel" class="inp"><option value="bw"'+(S.histEx==="bw"?" selected":"")+'>Poids du corps</option>'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===S.histEx?" selected":"")+'>'+esc(o[1])+'</option>';}).join("")+'</select></div>';
 var all=sortedLogs();
 if(S.histEx==="bw"){
  var seen={},bw=all.filter(function(L){if(L.bodyweight==null||seen[L.date])return false;seen[L.date]=1;return true;});
  var pts=bw.slice(0,16).reverse().map(function(L){var d=pISO(L.date);return {v:L.bodyweight,d:d.getDate()+"/"+(d.getMonth()+1),lab:""};});
  h+='<div style="margin-top:12px">'+chart(pts)+'</div><div class="hist" style="margin-top:8px">'+(bw.length?bw.map(function(L){return '<div class="hrow"><span class="d">'+fdate(L.date)+'</span><span style="font-weight:600">'+fmt(L.bodyweight)+' kg</span></div>';}).join(""):'<p class="empty-state">Note ton poids en fin de séance pour le suivre ici.</p>')+'</div>';
 }else{
  var rows=[];all.forEach(function(L){L.exercises.forEach(function(e){if(e.exId===S.histEx&&doneSets(e).length)rows.push({L:L,e:e});});});
  var pts2=rows.slice(0,16).reverse().map(function(x){var best=null;doneSets(x.e).forEach(function(s){if(s.kg==null)return;if(!best||s.kg>best.kg||(s.kg===best.kg&&(s.reps||0)>(best.reps||0)))best=s;});var d=pISO(x.L.date);return best?{v:best.kg,d:d.getDate()+"/"+(d.getMonth()+1),lab:best.reps!=null?"×"+best.reps:""}:null;}).filter(Boolean);
  h+='<p class="muted small" style="margin:10px 0 0">Charge de ta meilleure série, reps au-dessus.</p><div style="margin-top:6px">'+chart(pts2)+'</div>';
  h+='<div class="hist" style="margin-top:8px">'+(rows.length?rows.map(function(x){var d=doneSets(x.e);var rir=d.map(function(s){return s.rir==null?"?":s.rir;}).join("/");return '<div class="hrow"><span class="d">'+fdate(x.L.date)+'<br>'+esc(sessLabel(x.L))+'</span><span><span style="font-weight:600">'+d.map(function(s){return fmt(s.kg)+(s.reps!=null?" × "+s.reps:"");}).join(" · ")+'</span><br><span class="muted small">RIR '+rir+(x.e.note?" · "+esc(x.e.note):"")+'</span></span></div>';}).join(""):'<p class="empty-state">Rien encore pour cet exercice.</p>')+'</div>';
 }
 h+='</section>';
 var le=S.lastExport?"Dernier export : "+fdate(iso(new Date(S.lastExport))):"Aucun export pour l'instant.";
 h+='<section class="card"><h2>Mes données</h2><p class="muted small" style="margin:6px 0 12px">Tout est sur ce téléphone. '+le+'</p><div style="display:grid;gap:8px"><button class="btn pri full" data-a="export">Exporter en CSV</button><label class="btn full" for="csvfile" style="display:flex;align-items:center;justify-content:center">Importer un CSV</label><input type="file" id="csvfile" accept=".csv,text/csv,text/plain" hidden></div>';
 if(S.imp)h+='<div class="alert" style="margin-top:10px">'+(S.imp.error?esc(S.imp.error):'<b>'+S.imp.rows+' lignes lues</b>, '+S.imp.logs+' séances.<br>Les exercices déjà notés à ces dates seront remplacés.<div class="mini"><button class="btn red" data-a="impgo">Importer</button><button class="btn" data-a="impno">Annuler</button></div>')+'</div>';
 if(S.csvText!=null)h+='<div style="margin-top:10px"><p class="small muted">Copie ce texte et colle-le dans un fichier .csv :</p><textarea class="csv" id="csvout" readonly>'+esc(S.csvText)+'</textarea><button class="btn full" data-a="copycsv" style="margin-top:6px">Copier</button></div>';
 h+='</section>';
 return h;
}

function progWarnings(s){
 var w=[],cnt={};s.exercises.forEach(function(e){cnt[e.group]=(cnt[e.group]||0)+(+e.sets||0);var r=rirList(e.rir,+e.sets||1);if(r[0]===0&&e.id!=="shrug-tbar")w.push(e.name+" : RIR 0 sur la première série, échec interdit.");if(e.id==="rdl"&&r[0]<2)w.push("RDL : RIR 2 minimum sur les premières séries.");});
 Object.keys(cnt).forEach(function(g){var max=MAXSETS[g]||6;if(cnt[g]>max)w.push((GROUPS[g]||g)+" : "+cnt[g]+" séries, maximum "+max+" par séance.");});
 return w;
}
function viewProg(){
 if(!S.pdraft)S.pdraft=clone(S.prog);
 var s=psess(),tot=0;s.exercises.forEach(function(e){tot+=+e.sets||0;});
 var h='<div class="chips">'+S.pdraft.sessions.map(function(x){return '<button class="chip'+(x.id===s.id?" on":"")+'" data-a="pses" data-s="'+x.id+'">'+esc(x.label)+'</button>';}).join("")+'</div>';
 h+='<section class="card"><div class="exhead"><h2>'+esc(s.label)+'</h2><span class="grp">'+tot+' séries</span></div>';
 var w=progWarnings(s);if(w.length)h+='<div class="warnlist">'+w.map(function(x){return "<span>"+esc(x)+"</span>";}).join("")+'</div>';
 s.exercises.forEach(function(e,i){
  var gsel=Object.keys(GROUPS).map(function(g){return '<option value="'+g+'"'+(g===e.group?" selected":"")+'>'+GROUPS[g]+'</option>';}).join("");
  var rests=[45,60,75,90,120,150,180,240];if(rests.indexOf(+e.rest)<0)rests.push(+e.rest);
  h+='<div class="pex"><div class="field"><label for="pn'+i+'">Exercice '+(i+1)+'</label><input id="pn'+i+'" class="inp" data-pf="name" data-i="'+i+'" value="'+esc(e.name)+'"></div>'+
   '<div class="pgrid"><div class="field"><label for="ps'+i+'">Séries</label><input id="ps'+i+'" class="inp" inputmode="numeric" data-pf="sets" data-i="'+i+'" value="'+esc(e.sets)+'"></div><div class="field"><label for="pr'+i+'">Reps</label><input id="pr'+i+'" class="inp" data-pf="reps" data-i="'+i+'" value="'+esc(e.reps)+'"></div><div class="field"><label for="pi'+i+'">RIR</label><input id="pi'+i+'" class="inp" data-pf="rir" data-i="'+i+'" value="'+esc(e.rir)+'"></div></div>'+
   '<div class="pgrid2"><div class="field"><label for="pt'+i+'">Repos</label><select id="pt'+i+'" class="inp" data-pf="rest" data-i="'+i+'">'+rests.sort(function(a,b){return a-b;}).map(function(r){return '<option value="'+r+'"'+(r===+e.rest?" selected":"")+'>'+restTxt(r)+'</option>';}).join("")+'</select></div><div class="field"><label for="pg'+i+'">Muscle</label><select id="pg'+i+'" class="inp" data-pf="group" data-i="'+i+'">'+gsel+'</select></div></div>'+
   '<div class="pact"><label class="chk" style="margin-right:auto"><input type="checkbox" data-pf="plates" data-i="'+i+'"'+(e.plates?" checked":"")+'> Plaques de 5 kg</label><button data-a="pup" data-i="'+i+'" aria-label="Monter">↑</button><button data-a="pdown" data-i="'+i+'" aria-label="Descendre">↓</button><button data-a="pdel" data-i="'+i+'" aria-label="Retirer">✕</button></div></div>';
 });
 h+='<button class="lnk red" data-a="padd" style="margin-top:10px">+ Ajouter un exercice</button></section>';
 var dirty=JSON.stringify(S.pdraft)!==JSON.stringify(S.prog);
 h+='<div style="display:grid;gap:8px"><button class="btn '+(dirty?"red":"")+' full" data-a="psave">'+(dirty?"Enregistrer le programme":"Programme à jour")+'</button>'+(dirty?'<button class="btn full" data-a="pcancel">Annuler mes changements</button>':"")+
  '<button class="btn full" data-a="preset">'+(S.pconfirm?"Confirmer : revenir au programme v9":"Revenir au programme v9")+'</button></div><p class="muted small">Les séances déjà notées ne changent pas. Garde le même nom d\'exercice pour garder son historique.</p>';
 return h;
}

/* ---------- CSV (même format que l'artefact) ---------- */
function csvCell(v){v=v==null?"":String(v);return /[;"\n,]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function setTxt(s){return s?fmt(s.kg)+(s.reps!=null?" x "+s.reps:""):"";}
function toCSV(){
 var out=[["Date","Séance","Exercice","S1 (kg x reps)","S2 (kg x reps)","S3 (kg x reps)","RIR ressenti","Notes"]];
 sortedLogs().slice().reverse().forEach(function(L){var first=true;
  L.exercises.forEach(function(e){var d=doneSets(e);if(!d.length)return;var notes=[];if(e.note)notes.push(e.note);if(d.length>3)notes.push("Séries suivantes : "+d.slice(3).map(setTxt).join(", "));
   if(first){if(L.bodyweight!=null)notes.push("Poids du corps : "+fmt(L.bodyweight)+" kg");var g=Object.keys(L.signals||{}).filter(function(k){return L.signals[k];});if(g.length)notes.push("Signaux : "+g.map(function(k){return SIGLBL[k];}).join(", "));if(L.startedAt)notes.push("Horaire : "+hm(L.startedAt)+(L.finishedAt?" - "+hm(L.finishedAt):""));first=false;}
   out.push([frDate(L.date),sessLabel(L),e.name,setTxt(d[0]),setTxt(d[1]),setTxt(d[2]),d.map(function(s){return s.rir==null?"?":s.rir;}).join(" / "),notes.join(" | ")]);});});
 return out.map(function(r){return r.map(csvCell).join(";");}).join("\r\n")+"\r\n";
}
function parseCSV(text){
 text=text.replace(/^﻿/,"");var first=text.split(/\r?\n/)[0]||"",delim=(first.split(";").length>=first.split(",").length)?";":",";
 var rows=[],row=[],f="",q=false;
 for(var i=0;i<text.length;i++){var c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
  else if(c==='"')q=true;else if(c===delim){row.push(f);f="";}else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f="";}else f+=c;}
 if(f!==""||row.length){row.push(f);rows.push(row);}
 return rows;
}
function parseSet(s){s=String(s||"").trim();if(!s||s==="-")return null;var m=s.match(/^([\d.,]+)\s*(?:kg)?\s*(?:[x×*]\s*(\d+))?/i);if(!m)return null;return {kg:num(m[1]),reps:m[2]?parseInt(m[2],10):null};}
function parseDate(s){s=String(s||"").trim();var m=s.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/);if(m){var y=m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):new Date().getFullYear();var d=new Date(y,+m[2]-1,+m[1]);if(!m[3]&&d>new Date())d.setFullYear(y-1);return iso(d);}m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[0]:null;}
function sessFromLabel(lbl){var n=norm(lbl),ss=S.prog.sessions;for(var i=0;i<ss.length;i++){var l=norm(ss[i].label);if(n===l||n===ss[i].id||n.indexOf(l)>=0)return ss[i];}
 var map={lun:"push",mar:"pull",jeu:"legs",ven:"upper",sam:"lower",push:"push",pull:"pull",legs:"legs",leg:"legs",upper:"upper",lower:"lower"};var w=n.split(" ");for(i=0;i<w.length;i++){var k=w[i].slice(0,5);for(var key in map)if(k.indexOf(key)===0)return {id:map[key],label:String(lbl).trim(),exercises:[]};}return null;}
function findEx(name,s){var n=norm(name),cand=null;(s?[s]:[]).concat(S.prog.sessions).some(function(ss){return ss.exercises.some(function(e){if(norm(e.name)===n){cand={e:e,s:ss};return true;}return false;});});
 if(!cand){S.prog.sessions.some(function(ss){return ss.exercises.some(function(e){var a=norm(e.name);if(a.indexOf(n)>=0||n.indexOf(a)>=0){cand={e:e,s:ss};return true;}return false;});});}return cand;}
function buildImport(text){
 var rows=parseCSV(text),out={},count=0;
 rows.forEach(function(r){if(r.length<4)return;var date=parseDate(r[0]);if(!date)return;var s=sessFromLabel(r[1]);if(!s)return;var name=String(r[2]||"").trim();if(!name)return;
  var sets=[r[3],r[4],r[5]].map(parseSet).filter(Boolean);var rir=String(r[6]||"").split("/").map(function(x){var v=parseInt(x,10);return isFinite(v)?v:null;});
  var notes=String(r[7]||"");var extra=notes.match(/S(?:é|e)ries suivantes : ([^|]+)/);if(extra)extra[1].split(",").map(parseSet).filter(Boolean).forEach(function(x){sets.push(x);});
  if(!sets.length)return;sets.forEach(function(x,i){x.rir=rir[i]!=null?rir[i]:null;x.done=true;});
  var id=logId(date,s.id);var L=out[id]||(out[id]={date:date,session:s.id,label:s.label,exercises:[],bodyweight:null,signals:{},finished:true,startedAt:0,finishedAt:0,updatedAt:0});
  var bw=notes.match(/Poids du corps : ([\d.,]+)/);if(bw)L.bodyweight=num(bw[1]);
  var hr=notes.match(/Horaire : (\d{1,2})h(\d{2})(?: - (\d{1,2})h(\d{2}))?/);if(hr){var b=pISO(date);L.startedAt=new Date(b.getFullYear(),b.getMonth(),b.getDate(),+hr[1],+hr[2]).getTime();if(hr[3])L.finishedAt=new Date(b.getFullYear(),b.getMonth(),b.getDate(),+hr[3],+hr[4]).getTime();}
  ["sommeil","douleur","envie"].forEach(function(k){if(notes.indexOf(SIGLBL[k])>=0)L.signals[k]=true;});
  var clean=notes.split(" | ").filter(function(x){return !/^(Poids du corps|Signaux|Horaire|S(é|e)ries suivantes)/.test(x);}).join(" | ");
  var f=findEx(name,s),ex={exId:f?f.e.id:slug(name),name:f?f.e.name:name,meta:f?metaOf(f.e):{group:"autre",sets:sets.length,reps:"",rir:"",rest:90,plates:false,hint:""},sets:sets,note:clean};
  L.exercises=L.exercises.filter(function(e){return e.exId!==ex.exId;});L.exercises.push(ex);count++;});
 return {rows:count,data:out};
}
function markExported(){S.lastExport=Date.now();lsSet("mc.lastExport",S.lastExport);}
function doExport(){
 var csv=toCSV(),name="suivi_charges_"+today()+".csv";
 try{
  var file=new File(["﻿"+csv],name,{type:"text/csv"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   navigator.share({files:[file],title:name}).then(function(){markExported();render();toast("Sauvegarde exportée");}).catch(function(e){if(e&&e.name==="AbortError")return;S.csvText=csv;render();});
   return;
  }
  var url=URL.createObjectURL(file),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},2000);
  markExported();render();toast("Fichier CSV téléchargé");
 }catch(e){S.csvText=csv;markExported();render();}
}

/* ---------- Actions ---------- */
function toast(t){var el=document.getElementById("toast");el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true;},2600);}
function stepOf(f,ex){return f==="kg"?(ex.meta.plates?5:2.5):1;}
/* Une charge saisie remplit aussi les séries suivantes encore vides */
function fillNext(ex,si){var kg=ex.sets[si].kg;if(kg==null)return;for(var i=si+1;i<ex.sets.length;i++){if(!ex.sets[i].done&&ex.sets[i].kg==null)ex.sets[i].kg=kg;}}
function setField(st,f,v){if(f==="kg")st.kg=v==null?null:Math.max(0,Math.round(v*100)/100);else if(f==="reps")st.reps=v==null?null:Math.max(0,Math.round(v));else st.rir=v==null?null:Math.max(0,Math.min(5,Math.round(v)));}
function psess(){return S.pdraft.sessions.filter(function(x){return x.id===S.psid;})[0]||S.pdraft.sessions[0];}
var A={
 tab:function(t){S.view=t.dataset.v;S.sel=null;if(S.view!=="programme"){S.pdraft=null;S.pconfirm=false;}render();window.scrollTo(0,0);},
 ses:function(t){S.sid=t.dataset.s;S.sel=null;S.draft=null;render();window.scrollTo(0,0);},
 field:function(t){closeStep();var e=+t.dataset.e,s=+t.dataset.s,f=t.dataset.f;S.sel=S.sel&&S.sel.e===e&&S.sel.s===s&&S.sel.f===f?null:{e:e,s:s,f:f};render();},
 step:function(t){if(!S.sel)return;var L=cur(),ex=L.exercises[S.sel.e],st=ex.sets[S.sel.s],f=S.sel.f,v=st[f];if(v==null)v=f==="kg"?0:f==="reps"?range(ex.meta.reps)[0]:1;setField(st,f,v+(+t.dataset.d)*stepOf(f,ex));if(f==="kg")fillNext(ex,S.sel.s);touch();render();},
 done:function(t){closeStep();var L=cur(),ei=+t.dataset.e,si=+t.dataset.s,ex=L.exercises[ei],st=ex.sets[si];
  if(!st.done&&st.kg==null){S.sel={e:ei,s:si,f:"kg",focus:true};render();toast("Indique d'abord la charge");return;}
  ensureAudio();st.done=!st.done;S.sel=null;touch();
  if(st.done){var last=si===ex.sets.length-1;startTimer(ex.meta.rest,last?(L.exercises[ei+1]?"ensuite : "+L.exercises[ei+1].name:"dernier exercice fini"):ex.name+" · série "+(si+2));}
  render();},
 addset:function(t){var L=cur(),ex=L.exercises[+t.dataset.e],p=ex.sets[ex.sets.length-1]||{kg:null,reps:range(ex.meta.reps)[0],rir:1};ex.sets.push({kg:p.kg,reps:p.reps,rir:p.rir,done:false});touch();render();},
 rmset:function(t){var L=cur(),ex=L.exercises[+t.dataset.e];if(ex.sets.length>1&&!ex.sets[ex.sets.length-1].done){ex.sets.pop();S.sel=null;touch();render();}},
 apply:function(t){var L=cur(),ex=L.exercises[+t.dataset.e],kg=+t.dataset.kg,r=range(ex.meta.reps)[0];ex.sets.forEach(function(s){if(!s.done){s.kg=kg;s.reps=r;}});touch();render();toast("Charge mise à "+fmt(kg)+" kg, reps au bas de la fourchette");},
 sig:function(t){var L=cur();L.signals=L.signals||{};L.signals[t.dataset.k]=!L.signals[t.dataset.k];touch();render();},
 finish:function(){var L=cur();L.finished=!L.finished;if(L.finished)L.finishedAt=Date.now();touch();render();if(L.finished){S.timer=null;drawTimer();toast("Séance enregistrée");}},
 t30:function(){if(S.timer){S.timer.end+=30000;S.timer.total+=30;drawTimer();}},
 tskip:function(){S.timer=null;drawTimer();},tclose:function(){S.timer=null;drawTimer();},
 wk:function(t){S.weekOff+=+t.dataset.d;render();},
 hideinst:function(){S.hideInstall=true;lsSet("mc.hideInstall",true);render();},
 tip:function(t){var b=document.getElementById("bubble"),k=t.dataset.k;if(!b.hidden&&S.bubbleFor===t){b.hidden=true;S.bubbleFor=null;return;}b.textContent=TIPS[k]||"";b.hidden=false;S.bubbleFor=t;var r=t.getBoundingClientRect(),bw=Math.min(270,window.innerWidth-24);b.style.width=bw+"px";b.style.left=Math.max(12,Math.min(window.innerWidth-bw-12,r.left-bw/2))+"px";var top=r.bottom+8;if(top+120>window.innerHeight)top=Math.max(12,r.top-8-b.offsetHeight);b.style.top=top+"px";},
 export:doExport,
 copycsv:function(){var ta=document.getElementById("csvout");try{navigator.clipboard.writeText(S.csvText).then(function(){toast("Copié");},function(){ta.select();});}catch(e){ta.select();}},
 impgo:function(){var d=S.imp&&S.imp.data;if(!d)return;Object.keys(d).forEach(function(id){var n=d[id],L=S.logs[id];if(L){n.exercises.forEach(function(ex){L.exercises=L.exercises.filter(function(e){return e.exId!==ex.exId;});L.exercises.push(ex);});if(n.bodyweight!=null)L.bodyweight=n.bodyweight;Object.keys(n.signals).forEach(function(k){L.signals=L.signals||{};L.signals[k]=true;});L.updatedAt=Date.now();}else{n.updatedAt=Date.now();S.logs[id]=n;}});
  var c=S.imp.rows;S.imp=null;S.draft=null;persist();S.sid=defaultSession(S.date);render();toast(c+" lignes importées");},
 impno:function(){S.imp=null;render();},
 pses:function(t){S.psid=t.dataset.s;render();},
 pup:function(t){var s=psess(),i=+t.dataset.i;if(i>0){var x=s.exercises.splice(i,1)[0];s.exercises.splice(i-1,0,x);render();}},
 pdown:function(t){var s=psess(),i=+t.dataset.i;if(i<s.exercises.length-1){var x=s.exercises.splice(i,1)[0];s.exercises.splice(i+1,0,x);render();}},
 pdel:function(t){psess().exercises.splice(+t.dataset.i,1);render();},
 padd:function(){psess().exercises.push({id:"ex-"+Date.now().toString(36),name:"Nouvel exercice",group:"autre",plates:false,sets:2,reps:"10-12",rir:"1/0",rest:90,hint:""});render();setTimeout(function(){var n=document.querySelectorAll('[data-pf="name"]');var l=n[n.length-1];if(l){l.focus();l.select();}},30);},
 psave:function(){if(!S.pdraft)return;var byName={};S.prog.sessions.concat(S.pdraft.sessions).forEach(function(s){s.exercises.forEach(function(e){if(!/^ex-/.test(e.id))byName[norm(e.name)]=e.id;});});
  S.pdraft.sessions.forEach(function(s){s.exercises.forEach(function(e){e.sets=Math.max(1,parseInt(e.sets,10)||1);e.rest=+e.rest||90;var k=norm(e.name);if(/^ex-/.test(e.id))e.id=byName[k]||slug(e.name);});});
  S.prog=clone(S.pdraft);S.pdraft=null;S.draft=null;persist();render();toast("Programme enregistré");},
 pcancel:function(){S.pdraft=null;render();},
 preset:function(){if(!S.pconfirm){S.pconfirm=true;render();return;}S.pdraft=defaultProgramme();S.pconfirm=false;render();toast("Programme v9 chargé : enregistre pour valider");}
};
document.addEventListener("click",function(e){var t=e.target.closest("[data-a]");var b=document.getElementById("bubble");if(!t||t.dataset.a!=="tip"){if(!b.hidden){b.hidden=true;S.bubbleFor=null;}}if(!t)return;var f=A[t.dataset.a];if(f){e.preventDefault();f(t,e);}});
var noteT=null;
document.addEventListener("input",function(e){var t=e.target;
 if(t.id==="stepin"&&S.sel){var L=cur(),st=L.exercises[S.sel.e].sets[S.sel.s];setField(st,S.sel.f,num(t.value));var bx=document.querySelector(".box.sel");if(bx)bx.textContent=t.value===""?"–":t.value;clearTimeout(noteT);noteT=setTimeout(touch,500);}
 else if(t.dataset.note!=null){cur().exercises[+t.dataset.note].note=t.value;clearTimeout(noteT);noteT=setTimeout(touch,700);}
 else if(t.dataset.pf&&S.pdraft&&t.type!=="checkbox"&&t.tagName!=="SELECT"){psess().exercises[+t.dataset.i][t.dataset.pf]=t.value;}
});
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="sdate"&&t.value){S.date=t.value;S.sid=defaultSession(t.value);S.draft=null;S.sel=null;render();}
 else if(t.id==="bw"){cur().bodyweight=num(t.value);touch();}
 else if(t.id==="histsel"){S.histEx=t.value;render();}
 else if(t.id==="csvfile"&&t.files&&t.files[0]){var r=new FileReader();r.onload=function(){var res=buildImport(String(r.result||""));S.imp=res.rows?{rows:res.rows,logs:Object.keys(res.data).length,data:res.data}:{error:"Aucune ligne reconnue. Colonnes attendues : Date, Séance, Exercice, S1, S2, S3, RIR, Notes."};render();};r.readAsText(t.files[0]);t.value="";}
 else if(t.dataset.pf&&S.pdraft){var ex=psess().exercises[+t.dataset.i];ex[t.dataset.pf]=t.type==="checkbox"?t.checked:t.value;if(t.dataset.pf==="rest")ex.rest=+t.value;render();}
});
function closeStep(){if(S.sel&&S.sel.f==="kg"){var ex=cur().exercises[S.sel.e];if(ex){fillNext(ex,S.sel.s);touch();}}}
document.addEventListener("keydown",function(e){if(e.target.id==="stepin"&&e.key==="Enter"){e.preventDefault();closeStep();S.sel=null;render();}});

S.sid=defaultSession(S.date);
window.__carnet={S:S,A:A,defaultSession:defaultSession,toCSV:toCSV,buildImport:buildImport,cur:cur,suggestion:suggestion,render:render};
render();
})();
