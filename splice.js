(()=>{
 const el=id=>document.getElementById('splice-'+id);
 const [a,b]=document.querySelectorAll('.splice-screen img');
 const clock=el('clock'),length=el('length');
 let mode=1,frame;
 function paint(){
  const d=mode?Number(length.value):0,total=6-d,t=Number(clock.value);
  const p=d?Math.min(1,Math.max(0,(t-3+d)/d)):Number(t>=3);
  a.style.opacity=mode===2?Math.max(0,1-2*p):1;
  b.style.opacity=mode===2?Math.max(0,2*p-1):mode===1?p:mode===0?p:1;
  b.style.clipPath=mode===3?'inset(0 0 0 '+100*(1-p)+'%)':mode===5?'circle('+60*p+'% at center)':'none';
  b.style.transform=mode===4?'translateX('+100*(p-1)+'%)':'none';
  el('time').textContent=t.toFixed(2)+' / '+total.toFixed(1)+' с';
  el('value').textContent=d.toFixed(1)+' с';
  el('note').textContent='Два клипа по 3 секунды дают '+total.toFixed(1)+' с после склейки. В месте перехода звук клипов тоже смешивается.';
 }
 function reset(){
  cancelAnimationFrame(frame);length.disabled=!mode;
  clock.max=6-(mode?Number(length.value):0);
  clock.value=Number(clock.max)/2;
  [...el('options').children].forEach((button,i)=>button.setAttribute('aria-pressed',i===mode));
  paint();
 }
 ['Склейка','Растворение','Через чёрный','Шторка','Сдвиг','Круг'].forEach((name,i)=>{
  const button=document.createElement('button');button.textContent=name;
  button.onclick=()=>{mode=i;reset();};el('options').append(button);
 });
 clock.oninput=()=>{cancelAnimationFrame(frame);paint();};
 length.oninput=reset;
 el('play').onclick=()=>{
  cancelAnimationFrame(frame);
  const start=performance.now();
  function tick(now){
   const t=(now-start)/1000+Number(clock.max)-3.5;
   clock.value=t;paint();
   if(t<3.5)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 };
 reset();
})();
