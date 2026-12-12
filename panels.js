(() => {
 const $=id=>document.getElementById('panel-'+id);
 const panels=[
  {title:'Маршрут',body:'Через северный перевал',color:'#173b50',opacity:86,start:.4,end:7.4,points:[{at:0,x:7,y:76},{at:28,x:22,y:35},{at:64,x:20,y:29},{at:100,x:19,y:24}]},
  {title:'Ориентир',body:'Каменная арка',color:'#654638',opacity:81,start:1.15,end:8,points:[{at:0,x:93,y:73},{at:30,x:77,y:43},{at:70,x:80,y:35}]},
 ];
 const fields=['title','body','color','alpha','start','end'];
 let selected=0, pointIndex=0, time=3, animation, last;
 const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
 const item=()=>panels[selected];
 const point=()=>item().points[pointIndex];
 const format=value=>value.toFixed(2).replace('.',',');
 function position(panel){
  const progress=clamp(100*(time-panel.start)/(panel.end-panel.start),0,100);
  const next=panel.points.findIndex(p=>p.at>progress);
  if(next<1)return panel.points.at(-1);
  const a=panel.points[next-1],b=panel.points[next];
  const fraction=(progress-a.at)/(b.at-a.at);
  const ease=fraction*fraction*(3-2*fraction);
  return {x:a.x+(b.x-a.x)*ease,y:a.y+(b.y-a.y)*ease};
 }
 function paint(){
  $('time').value=time;
  $('clock').value=`${format(time)} / 8 с`;
  for(const [index,panel] of panels.entries()){
   const el=$('visuals').children[index];
   const {x,y}=position(panel);
   el.style.left=`${clamp(x,16,84)}%`;
   el.style.top=`${clamp(y,12,88)}%`;
   el.style.setProperty('--panel-color',panel.color);
   el.style.setProperty('--panel-alpha',`${panel.opacity}%`);
   el.style.opacity=clamp(Math.min((time-panel.start)/.23,(panel.end-time)/.23),0,1);
   el.firstElementChild.textContent=panel.title;
   el.lastElementChild.textContent=panel.body;
  }
 }
 function markers(){
  $('markers').replaceChildren(...item().points.map((entry,index)=>{
   const marker=document.createElement('span');
   marker.textContent=String(index+1);marker.style.left=entry.x+'%';marker.style.top=entry.y+'%';
   marker.classList.toggle('selected',index===pointIndex);
   return marker;
  }));
 }
 function loadPoint(){
  $('point').replaceChildren(...item().points.map((_,index)=>new Option(`Точка ${index+1}`,String(index))));
  $('point').value=String(pointIndex);
  for(const key of ['at','x','y'])$('point-'+key).value=point()[key];
  $('point-at').disabled=pointIndex===0;
  $('point-at').min=(item().points[pointIndex-1]?.at??-1)+1;
  $('point-at').max=(item().points[pointIndex+1]?.at??101)-1;
  $('point-add').disabled=item().points.length===6||item().points.at(-1).at===100;
  $('point-remove').disabled=pointIndex===0;
  markers();paint();
 }
 function updateSelect(){
  $('selection').replaceChildren(...panels.map((panel,index)=>new Option(panel.title||`Табличка ${index+1}`,String(index))));
  $('selection').value=String(selected);
 }
 function loadPanel(){
  updateSelect();
  $('visuals').replaceChildren(...panels.map(()=>{
   const el=document.createElement('div');el.className='floating-panel';
   el.append(document.createElement('strong'),document.createElement('span'));return el;
  }));
  for(const key of fields)$(key).value=item()[key==='alpha'?'opacity':key];
  $('alpha-value').value=`${item().opacity}%`;
  $('add').disabled=panels.length>=6;
  $('remove').disabled=panels.length===1;
  pointIndex=0;
  loadPoint();
 }
 function pause(){
  cancelAnimationFrame(animation);animation=undefined;last=undefined;
  $('play').textContent='Воспроизвести';
  $('frame').closest('.panel-editor').classList.remove('is-playing');
 }
 $('play').onclick=()=>{
  if(animation!==undefined){pause();return;}
  if(time>=7.99)time=0;
  $('play').textContent='Пауза';
  $('frame').closest('.panel-editor').classList.add('is-playing');
  function animate(timestamp){
   time=Math.min(8,time+(timestamp-(last??timestamp))/1000);
   last=timestamp;paint();
   if(time<8)animation=requestAnimationFrame(animate);
   else pause();
  }
  animation=requestAnimationFrame(animate);
 };
 $('time').oninput=()=>{pause();time=Number($('time').value);paint()};
 $('selection').onchange=()=>{selected=Number($('selection').value);loadPanel()};
 $('add').onclick=()=>{
  const right=panels.length%2===1;
  panels.push({title:`Табличка ${panels.length+1}`,body:'',color:'#29384f',opacity:82,start:0,end:8,points:[{at:0,x:right?78:22,y:65}]});
  selected=panels.length-1;loadPanel();$('title').focus();
 };
 $('remove').onclick=()=>{
  panels.splice(selected,1);selected=Math.min(selected,panels.length-1);loadPanel();
 };
 for(const key of fields){
  const input=$(key);
  if(key==='start'||key==='end'){
   input.onchange=()=>{
    const value=Number(input.value);
    item()[key]=key==='start'?clamp(value,0,item().end-.1):clamp(value,item().start+.1,8);
    input.value=item()[key];paint();
   };
  }else input.oninput=()=>{
   if(key==='alpha'){item().opacity=Number(input.value);$('alpha-value').value=input.value+'%';}
   else item()[key]=input.value;
   if(key==='title')updateSelect();
   paint();
  };
 }
 $('point').onchange=()=>{pointIndex=Number($('point').value);loadPoint()};
 for(const key of ['at','x','y'])$('point-'+key).onchange=event=>{
  const input=event.currentTarget;
  point()[key]=clamp(Math.round(Number(input.value)),Number(input.min),Number(input.max));loadPoint();
 };
 $('point-add').onclick=()=>{
  const points=item().points,lastPoint=points.at(-1);
  points.push({...lastPoint,at:Math.min(100,lastPoint.at+25)});
  pointIndex=points.length-1;loadPoint();
 };
 $('point-remove').onclick=()=>{item().points.splice(pointIndex,1);pointIndex--;loadPoint()};
 $('frame').onclick=event=>{
  pause();
  const rect=event.currentTarget.getBoundingClientRect();
  point().x=clamp(Math.round(100*(event.clientX-rect.left)/rect.width),0,100);
  point().y=clamp(Math.round(100*(event.clientY-rect.top)/rect.height),0,100);
  loadPoint();
 };
 loadPanel();
})();
