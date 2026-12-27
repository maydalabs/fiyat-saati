'use strict';
(() => {
  const {scenarios,grade,replay,tape,prices,hm}=Fiyat;
  const el=id=>document.getElementById(id);
  const counter=n=>String(n+1).padStart(2,'0');
  let selected=0,full=true;
  const icons=[
    '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M7 21h10m-5-4v4"/>',
    '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
  ];
  function spark(series,id) {
    const low=Math.min(...series), range=Math.max(...series)-low;
    const pts=series.map((n,i)=>[4+Math.round(i*240/(series.length-1)),66-Math.round((n-low)*51/range)]);
    const d='M'+pts.join(' L'),y=pts[pts.length-1][1];
    return '<svg class="chart" viewBox="0 0 256 84" aria-hidden="true" focusable="false">'+
      '<defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
      '<path d="M4 16H248 M4 43H248 M4 70H248" stroke="#dfe5ee" stroke-dasharray="3 4"/>'+
      '<path d="'+d+' L244 82H4Z" fill="url(#'+id+')"/><path d="'+d+'" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'+
      '<circle cx="244" cy="'+y+'" r="9" fill="currentColor" opacity=".14"/><circle cx="244" cy="'+y+'" r="4.8" fill="currentColor" stroke="white" stroke-width="1.5"/></svg>';
  }
  function card(s,k) {
    const data=k?s.b:s.a,time=s.times[k];
    return '<div class="quote"><h3><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'+icons[k]+'</svg>'+(k?'Uygulama':'Web')+'</h3>'+
      '<p class="price">'+prices(data[data.length-1]).replace(' TL',' <small>TL</small>')+'</p>'+
      '<div class="tag">'+(k?(s.closed?'Piyasa kapalı':'Örnek fiyat'):'En az 15 dk gecikmeli')+'</div>'+spark(data,'fill'+k)+
      '<div class="stamp">'+(full?(time?'<span>Son işlem</span><b>'+time+' UTC</b>':'<span>Son işlem</span><b class="unknown">İşlem saati bilinmiyor</b>'):'')+'</div></div>';
  }
  function answer(n) {
    const r=grade(selected,full,n);
    const q=el('answers');
    q.innerHTML='';
    el('result').innerHTML='<div class="feedback"><strong>'+(r.correct?'Doğru!':'Cevabı incele')+'</strong><h3>'+r.answer+'</h3><p>'+r.why+'</p></div>'+
      '<button id="next">'+(selected===3?'Zaman çizelgesine geç ↓':'Sonraki örnek →')+'</button>'+
      '<button id="retry">Tekrar dene</button>';
    el('next').onclick=()=>{
      if(selected<3) setCase(selected+1,true);
      else {el('zaman').scrollIntoView();el('scrubber').focus({preventScroll:true});}
    };
    el('retry').onclick=()=>draw(true);
    el('next').focus({preventScroll:true});
  }
  function setCase(i,scroll=false) {
    selected=i;
    draw();
    if(scroll){
      el('steps').children[i].focus({preventScroll:true});
      el('ornek').scrollIntoView({block:'start'});
    }
  }
  function draw(moveFocus=false) {
    const s=scenarios[selected];
    Array.from(el('steps').children).forEach((button,n)=>button.setAttribute('aria-pressed',String(n===selected)));
    el('number').textContent='SORU '+counter(selected)+' / 04';
    el('progress').innerHTML=scenarios.map((_,i)=>'<i class="'+(i===selected?'active':'')+'"></i>').join('');
    el('now').textContent=s.now;
    el('variantA').setAttribute('aria-pressed',String(!full));
    el('variantB').setAttribute('aria-pressed',String(full));
    el('quotes').innerHTML=card(s,0)+card(s,1);
    el('question').innerHTML='<h2 id="qTitle">'+s.question+'</h2>';
    el('answers').replaceChildren();
    el('result').replaceChildren();
    s.answers.forEach((label,i)=>{
      const btn=document.createElement('button');
      btn.innerHTML='<span aria-hidden="true">'+String.fromCharCode(65+i)+'</span>'+label;
      btn.onclick=()=>answer(i);
      el('answers').append(btn);
    });
    if(moveFocus)el('answers').firstElementChild.focus({preventScroll:true});
  }
  scenarios.forEach((item,n)=>{
    const button=document.createElement('button');
    button.innerHTML='<span>'+counter(n)+'</span>'+item.tab;
    button.onclick=()=>setCase(n);
    el('steps').append(button);
  });
  for(const mode of [false,true])el(mode?'variantB':'variantA').onclick=()=>{
    if(mode!==full){full=mode;draw();}
  };
  const range=el('scrubber');
  function update(time) {
    const r=replay(time);
    range.value=r.minute;
    range.setAttribute('aria-valuetext',hm(time)+' UTC');
    el('screenTime').textContent=hm(time);
    el('cutoff').textContent=hm(r.cutoff);
    el('last').textContent=hm(r.time);
    el('minus').disabled=time===30;
    el('plus').disabled=time===50;
    el('events').innerHTML=tape.map(([t,price],j)=>'<div class="'+(j===r.k?'on':j>r.k?'later':'seen')+'" aria-label="'+hm(t)+' UTC, '+prices(price)+(j>r.k?', henüz gösterilmiyor':j===r.k?', ekranda':', geçmiş işlem')+'"><i></i><span>'+hm(t)+'</span></div>').join('');
    el('summary').innerHTML='Webde <strong>'+prices(r.price)+'</strong> görünüyor. Bu fiyat <b>'+r.age+' dakika</b> önceki işleme ait. '+(r.k<tape.length-1?'Bir sonraki fiyatı görmek için saati '+hm(tape[r.k+1][0]+15)+' UTC’ye getir.':'Örnekte daha yeni bir işlem yok.');
  }
  range.oninput=()=>update(+range.value);
  el('minus').onclick=()=>update(+range.value-1);
  el('plus').onclick=()=>update(+range.value+1);
  el('reset').onclick=()=>{full=true;update(30);setCase(0,true);};
  draw();update(30);
})();
