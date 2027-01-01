/* Empire Shine: pages sheet, the lights-on hero, rain, the cleaning pricer, the laundry basket, the booking page. */
(function(){
  'use strict';
  var d=document, $=function(s,r){return (r||d).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL='07873 739225', WA='447873739225';
  function ss(k,v){try{if(v===undefined)return JSON.parse(sessionStorage.getItem('es-'+k)||'null');sessionStorage.setItem('es-'+k,JSON.stringify(v))}catch(e){return null}}
  function gbp(n){return '£'+(Math.round(n*100)/100).toFixed(n%1?2:0)}
  function range(lo,hi){return gbp(lo)+'–'+gbp(hi).slice(1)}

  /* ---------- pages sheet ---------- */
  var sheet=$('.sheet');
  $$('[data-sheet]').forEach(function(b){b.addEventListener('click',function(){sheet.classList.add('open');$('.sheet .close').focus()})});
  if(sheet){sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('.close'))sheet.classList.remove('open')});
    d.addEventListener('keydown',function(e){if(e.key==='Escape')sheet.classList.remove('open')})}

  /* ---------- home: the lights come on ---------- */
  var home=$('body.home');
  if(home){
    var timers=[];
    function play(){
      timers.forEach(clearTimeout);timers=[];
      home.classList.remove('lit');$$('.bank').forEach(function(b){b.classList.remove('on')});
      if(reduce){$$('.bank').forEach(function(b){b.classList.add('on')});home.classList.add('lit');return}
      var seq=[[900,'.b1'],[1600,'.b2'],[2050,'.b3'],[2500,'.b4']];
      seq.forEach(function(s){timers.push(setTimeout(function(){$(s[1]).classList.add('on')},s[0]))});
      timers.push(setTimeout(function(){home.classList.add('lit')},3300));
    }
    if(ss('lit')&&!reduce){$$('.bank').forEach(function(b){b.classList.add('on')});home.classList.add('lit')}else{play()}
    ss('lit',1);
    var rp=$('.replay');if(rp)rp.addEventListener('click',play);

    /* rain: fine diagonal streaks, only while the page is visible */
    var cv=$('.stage canvas');
    if(cv&&!reduce){
      var cx=cv.getContext('2d'),drops=[],W=0,H=0,dpr=Math.min(2,window.devicePixelRatio||1);
      function size(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
        var n=Math.round(W*H/4200);drops=[];for(var i=0;i<n;i++)drops.push(drop(true))}
      function drop(any){return{x:Math.random()*(W+80)-40,y:any?Math.random()*H:-20,l:8+Math.random()*16,v:9+Math.random()*9,a:.08+Math.random()*.22}}
      function tick(){
        cx.clearRect(0,0,W,H);cx.lineCap='round';
        for(var i=0;i<drops.length;i++){var p=drops[i];
          cx.strokeStyle='rgba(220,228,245,'+p.a+')';cx.lineWidth=1;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.l*.18,p.y+p.l);cx.stroke();
          p.y+=p.v;p.x-=p.v*.18;if(p.y>H+20)drops[i]=drop(false)}
        if(!d.hidden)requestAnimationFrame(tick);
      }
      size();addEventListener('resize',size);requestAnimationFrame(tick);
      d.addEventListener('visibilitychange',function(){if(!d.hidden)requestAnimationFrame(tick)});
    }
  }

  /* ---------- cleaning pricer ----------
     Guide prices for Porthcawl, ours not Megan's: each range spans 15% or less, so any sum does too. */
  var P={
    eot:{name:'End of tenancy clean',by:'rooms',t:[[130,149],[150,170],[190,215],[240,270],[300,340],[360,405]]},
    deep:{name:'Deep clean',by:'rooms',t:[[95,109],[110,125],[140,160],[180,205],[225,255],[270,305]]},
    build:{name:'After-the-builders clean',by:'rooms',t:[[140,160],[165,189],[215,245],[270,305],[330,375],[390,445]]},
    let:{name:'Holiday let turnover',by:'rooms',t:[[40,45],[45,50],[55,62],[70,80],[85,97],[100,114]]},
    reg:{name:'Regular home clean',by:'hours',rate:[17,19]}
  };
  var X={oven:{n:'Oven',p:[45,50]},fridge:{n:'Fridge / freezer',p:[20,23]},win:{n:'Inside windows',p:[25,28]},blinds:{n:'Blinds',p:[15,17]},patio:{n:'Balcony or patio',p:[20,23]}};
  var ROOMS=['Studio','1 bed','2 bed','3 bed','4 bed','5 bed'];
  var pr=$('[data-pricer]');
  if(pr){
    var st=ss('clean')||{job:'eot',rooms:2,hours:3,x:{},carpets:0,linen:0};
    function calc(){
      var j=P[st.job],lo=0,hi=0;
      if(j.by==='rooms'){lo=j.t[st.rooms][0];hi=j.t[st.rooms][1]}else{lo=j.rate[0]*st.hours;hi=j.rate[1]*st.hours}
      Object.keys(st.x).forEach(function(k){if(st.x[k]){lo+=X[k].p[0];hi+=X[k].p[1]}});
      lo+=st.carpets*30;hi+=st.carpets*34;
      if(st.job==='let'){lo+=st.linen*10;hi+=st.linen*11.5}
      return[lo,hi];
    }
    function label(){var j=P[st.job];return j.name+', '+(j.by==='rooms'?ROOMS[st.rooms].toLowerCase():st.hours+' hours')}
    function draw(bump){
      $$('.job',pr).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.job===st.job)});
      var j=P[st.job];
      $('[data-rooms-row]').hidden=j.by!=='rooms';$('[data-hours-row]').hidden=j.by!=='hours';
      $('[data-linen-row]').hidden=st.job!=='let';
      $('[data-rooms]').textContent=ROOMS[st.rooms];$('[data-hours]').textContent=st.hours+' hrs';
      $('[data-carpets]').textContent=st.carpets?st.carpets+(st.carpets>1?' rooms':' room'):'None';
      $('[data-linen]').textContent=st.linen?st.linen+(st.linen>1?' beds':' bed'):'None';
      $$('[data-x]').forEach(function(t){t.setAttribute('aria-checked',!!st.x[t.dataset.x])});
      $('[data-step="rooms:-1"]').disabled=st.rooms<=0;$('[data-step="rooms:1"]').disabled=st.rooms>=5;
      $('[data-step="hours:-1"]').disabled=st.hours<=2;$('[data-step="hours:1"]').disabled=st.hours>=8;
      $('[data-step="carpets:-1"]').disabled=st.carpets<=0;$('[data-step="linen:-1"]').disabled=st.linen<=0;
      var r=calc(),v=$('[data-total]');v.textContent=range(r[0],r[1]);
      if(bump){v.classList.remove('bump');void v.offsetWidth;v.classList.add('bump')}
      $('[data-what]').textContent=label()+(j.by==='hours'?' at £17–19 an hour':'');
      var pa=$('.pill .gbtn span');if(pa)pa.textContent='Book · '+range(r[0],r[1]);
      st.label=label();st.total=range(r[0],r[1]);
      st.extras=Object.keys(st.x).filter(function(k){return st.x[k]}).map(function(k){return X[k].n.toLowerCase()});
      if(st.carpets)st.extras.push('carpets in '+st.carpets+(st.carpets>1?' rooms':' room'));
      if(st.job==='let'&&st.linen)st.extras.push('linen for '+st.linen+(st.linen>1?' beds':' bed'));
      ss('clean',st);ss('ask',{kind:'clean',text:st.label+(st.extras.length?', plus '+st.extras.join(', '):'')+'. Your guide price was '+st.total+'.'});
    }
    pr.addEventListener('click',function(e){
      var b=e.target.closest('.job');if(b){st.job=b.dataset.job;draw(true);return}
      var s=e.target.closest('[data-step]');if(s){var a=s.dataset.step.split(':');st[a[0]]+=+a[1];draw(true);return}
      var t=e.target.closest('[data-x]');if(t){st.x[t.dataset.x]=!st.x[t.dataset.x];draw(true)}
    });
    draw(false);
  }

  /* ---------- laundry basket ---------- */
  var bk=$('[data-basket]');
  if(bk){
    var items={};$$('[data-item]',bk).forEach(function(b){items[b.dataset.item]={n:b.dataset.name,lo:+b.dataset.lo,hi:+b.dataset.hi,days:+b.dataset.days}});
    var got=ss('basket')||{};
    function drawB(bump){
      var lo=0,hi=0,c=0,days=0,parts=[];
      Object.keys(got).forEach(function(k){var q=got[k];if(!q)return;var it=items[k];lo+=it.lo*q;hi+=it.hi*q;c+=q;days=Math.max(days,it.days);parts.push(q+' × '+it.n.toLowerCase())});
      $$('[data-item]',bk).forEach(function(b){var q=got[b.dataset.item]||0;b.setAttribute('aria-pressed',q>0);var o=$('em',b);if(o)o.textContent=q?'× '+q:''});
      var v=$('[data-btotal]');v.textContent=c?range(lo,hi):'£0';
      if(bump){v.classList.remove('bump');void v.offsetWidth;v.classList.add('bump')}
      $('[data-bcount]').textContent=c?c+(c>1?' items in the basket':' item in the basket'):'Tap what you’re bringing in';
      $('[data-bready]').textContent=!c?'':days<=1?'Usually ready next working day.':'Usually ready in '+days+' working days.';
      $('[data-bclear]').hidden=!c;
      var pa=$('.pill .gbtn span');if(pa)pa.textContent=c?'Book · '+range(lo,hi):'Book a drop-off';
      ss('basket',got);
      if(c)ss('ask',{kind:'laundry',text:'Laundry: '+parts.join(', ')+'. Your guide price was '+range(lo,hi)+'.'});
    }
    bk.addEventListener('click',function(e){
      var b=e.target.closest('[data-item]');if(b){var k=b.dataset.item;got[k]=(got[k]||0)+1;drawB(true);return}
      if(e.target.closest('[data-bclear]')){got={};ss('ask',null);drawB(true)}
    });
    drawB(false);
  }

  /* ---------- booking ---------- */
  var f=$('[data-book]');
  if(f){
    var ask=ss('ask'),msg=$('#esMsg'),nm=$('#esName');
    if(ask&&msg&&!msg.value)msg.value='Hi Megan, I’d like to book: '+ask.text+'\n\n';
    function body(){return (nm.value?'From '+nm.value.trim()+'. ':'')+msg.value.trim()}
    $$('[data-wa],.pill a[href="#send"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();location.href='https://wa.me/'+WA+'?text='+encodeURIComponent(body())})});
    $('[data-sms]').addEventListener('click',function(e){e.preventDefault();location.href='sms:+'+WA+'?&body='+encodeURIComponent(body())});
  }
})();
