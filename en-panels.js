(() => {
 const $=id=>document.getElementById('panel-'+id);
 const icons={
  peak:["Mountains",'M2 19 10 5l8 14H2Zm6-10 2 2 2-2m2 3 3-5 6 12h-5'],
  sun:["Sunshine",'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'],
  time:["The clock",'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2'],
  map:["Path",'M4 8a3 3 0 1 1 3-3 3 3 0 0 1-3 3Zm16 14a3 3 0 1 1 3-3 3 3 0 0 1-3 3ZM7 5h9a3.5 3.5 0 1 1 0 7H8a3.5 3.5 0 1 0 0 7h9'],
  wind:["Wind",'M2 8h11a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3'],
  pin:["Place",'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0Zm-5-1a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z'],
  camp:["Tent",'M2 20 14 3m-4 0 12 17H2m5 0 5-8 5 8'],
  flag:["Flag",'M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0'],
  water:["A drop",'M12 2Q4 12 5 16a7 7 0 0 0 14 0Q20 12 12 2ZM9 15q0 3 3 3'],
  star:["Star",'M12 2l3 7 7 .6-5 5 1 7-6-3.5-6 3.5 1-7-5-5L9 9Z'],
  none:["No badge",''],
 };
 $('icon').replaceChildren(...Object.entries(icons).map(([key,[name]])=>new Option(name,key)));
 const panels=[
  ["Altai","Aktru Valley",'pin','glass','#14505b'],
  ["+14 °C","Clear",'sun','badge','#974121'],
  ['06:30',"Departure",'time','tile','#753320'],
  ["12.4 km","Trail length",'map','metric','#193344'],
  ["2,840 m","Mountain pass",'peak','metric','#183449'],
  ["4 m/s","Wind",'wind','line','#213c54'],
  ["2 liters","Water supply",'water','line','#25485e'],
  ["Camp","Near the glacier",'camp','tile','#19564e'],
  ["8 hours","On the trail",'flag','badge','#19534f'],
  ["4.9 out of 5","Views",'star','glass','#7a3e2a'],
 ].map(([title,body,icon,kind,color],i)=>{
  const side=i%2?1:-1,row=Math.floor(i/2),x=50+side*[29,32,33,32,29][row],y=12+row*19;
  return {title,body,icon,kind,color,opacity:kind==='glass'?60:88,start:.1+i*.16,end:8-i*.09,points:[
   {at:0,x:50+side*14,y:66},{at:16,x,y},{at:65,x:x-side,y:y-1},{at:94,x:x+side*3,y:y+2},
  ]};
 });
 const fields=['title','body','color','alpha','start','end','kind','icon'];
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
  $('clock').value=`${format(time)} / 8 s`;
  for(const [index,panel] of panels.entries()){
   const el=$('visuals').children[index];
   const {x,y}=position(panel);
   el.style.left=`${clamp(x,16,84)}%`;
   el.style.top=`${clamp(y,9,91)}%`;
   el.style.setProperty('--panel-color',panel.color);
   el.style.setProperty('--panel-alpha',`${panel.opacity}%`);
   el.style.opacity=clamp(Math.min((time-panel.start)/.23,(panel.end-time)/.23),0,1);
   el.disabled=Number(el.style.opacity)===0;
  }
 }
 function decorate(){
  for(const [index,panel] of panels.entries()){
   const el=$('visuals').children[index];
   el.dataset.kind=panel.kind;
   el.dataset.icon=panel.icon;
   el.firstElementChild.firstElementChild.setAttribute('d',icons[panel.icon][1]);
   el.children[1].textContent=panel.title;
   el.lastElementChild.textContent=panel.body;
   el.setAttribute('aria-pressed',String(index===selected));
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
  $('point').replaceChildren(...item().points.map((_,index)=>new Option(`Point ${index+1}`,String(index))));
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
  $('selection').replaceChildren(...panels.map((panel,index)=>new Option(panel.title||`Card ${index+1}`,String(index))));
  $('selection').value=String(selected);
 }
 function loadPanel(){
  updateSelect();
  $('visuals').replaceChildren(...panels.map((panel,index)=>{
   const el=document.createElement('button');el.type='button';el.className='floating-panel';
   el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path/></svg>';
   el.onclick=event=>{event.stopPropagation();pause();selected=index;loadPanel();$('title').focus({preventScroll:true})};
   el.append(document.createElement('strong'),document.createElement('span'));return el;
  }));
  for(const key of fields)$(key).value=item()[key==='alpha'?'opacity':key];
  $('alpha-value').value=`${item().opacity}%`;
  decorate();
  $('count').value=panels.length+' / 12';
  $('add').disabled=panels.length>=12;
  $('remove').disabled=panels.length===1;
  pointIndex=0;
  loadPoint();
 }
 function pause(){
  cancelAnimationFrame(animation);animation=undefined;last=undefined;
  $('play').textContent="Play";
  $('frame').closest('.panel-editor').classList.remove('is-playing');
 }
 $('restart').onclick=()=>{pause();time=0;$('play').click()};
 $('path').ontoggle=()=>$('frame').classList.toggle('routing',$('path').open);
 $('play').onclick=()=>{
  if(animation!==undefined){pause();return;}
  if(time>=7.99)time=0;
  $('play').textContent="Pause";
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
  const lower=panels.length%2===1;
  panels.push({title:`Card ${panels.length+1}`,body:'',kind:'glass',icon:'star',color:'#29384f',opacity:82,start:0,end:8,points:[{at:0,x:50,y:lower?89:72}]});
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
   decorate();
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
  if(!$('path').open)return;
  pause();
  const rect=event.currentTarget.getBoundingClientRect();
  point().x=clamp(Math.round(100*(event.clientX-rect.left)/rect.width),0,100);
  point().y=clamp(Math.round(100*(event.clientY-rect.top)/rect.height),0,100);
  loadPoint();
 };
 loadPanel();
})();
