// UI illustration and hit areas. All objects in the play field are WebGL meshes.
const $=id=>document.getElementById(id);
const svg=(body,box='0 0 100 100')=>'<svg viewBox="'+box+'" width="100%" fill="#173b51" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const star='M0 -10 L3 -3 10 -2 5 3 6 10 0 6 -6 10 -5 3 -10 -2 -3 -3Z';
$('defs').innerHTML=`
<linearGradient id="corn" x2="0.35" y2="1"><stop stop-color="#fffc95"/><stop offset=".53" stop-color="#ffcb25"/><stop offset=".9" stop-color="#ff8e0d"/><stop offset="1" stop-color="#d45b06"/></linearGradient>
<linearGradient id="pop" x2=".32" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#fff7cd"/><stop offset="1" stop-color="#ffc361"/></linearGradient>
<g id="kernel"><path d="M-15 -12 Q-14 -20 0 -19 Q17 -18 17 -8 C17 1 10 15 3 18 Q-1 20 -6 16 Q-18 2 -15 -12Z" stroke="#853d19" stroke-width="2.8" fill="url(#corn)"/><path d="M-9 -8 Q-9 -14 0 -13" fill="none" stroke="#fffed0" stroke-width="5"/><path d="M-5 9 Q0 12 5 9 L2 16 -2 16Z" fill="#ffda86"/></g>
<g id="puff"><path d="M-10 10 Q-20 11 -18 0 Q-24 -12 -10 -13 C-8 -24 9 -24 10 -12 Q24 -11 18 3 C22 14 9 17 4 13 Q-6 21 -10 10" stroke="#ac631d" stroke-width="2.7" fill="url(#pop)"/><path d="M-6 3 Q1 -5 6 2 Q1 2 1 8" fill="#dc8432"/></g>
<path id="spark" d="M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10" fill="#fff"/> `;
const use=(id,x,y,s=1,r=0)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s}) rotate(${r})"/>`;
const pile=(id,list)=>list.map(x=>use(id,...x)).join('');
$('bucket').innerHTML=svg(`
<path d="M15 43 Q6 40 11 30 Q5 16 24 16 Q26 6 39 11 C45 0 64 2 68 13 Q83 8 85 23 Q98 29 88 43 L78 91 Q51 99 23 91Z" stroke="#173b51" stroke-width="6" fill="#fff3b1"/>
${pile('puff',[[30,28,.92,-20],[55,23,.94,15],[72,35,.92],[42,38,.96,-16],[23,39,.68]])}
<path d="M14 42 Q50 49 87 42 L77 90 Q52 96 24 90Z" fill="#ff5041" stroke="#173b51" stroke-width="3"/>
<path d="M26 46 L36 47 41 91 33 90 M64 47 L74 46 68 90 59 91" fill="#fff7df"/>
<path d="M14 42 Q51 48 87 42" stroke="#fff" stroke-width="5"/>
<path d="${star}" transform="translate(50 67) scale(1.52)" fill="#ffdc27" stroke="#9a381e" stroke-width="1.7"/>`);
const retry=svg('<path d="M22 39A31 31 0 1 1 23 66" fill="none" stroke="#173b51" stroke-width="13"/><path d="M6 14L7 46 39 44Z" stroke="#173b51" stroke-width="7"/>');
$('reset').innerHTML=retry;
function speaker(on){$('audio').innerHTML=svg('<path d="M11 36H25L48 16V84L25 64H11Z" stroke="#173b51" stroke-width="6"/><path d="'+(on?'M64 34Q78 49 64 66 M77 20Q103 50 77 80':'M64 36L90 64 M90 36L64 64')+'" fill="none" stroke="#173b51" stroke-width="9"/>');$('audio').setAttribute('aria-pressed',on)}
speaker(true);
$('aim').innerHTML=svg('<path d="M31 12 Q31 6 38 6 H62 Q69 6 69 12V45 H86 Q96 45 89 54 L57 88 Q50 95 43 88 L11 54 Q4 45 14 45 H31Z" fill="#ffbc06" stroke="#fff" stroke-width="8"/><path d="M41 18V41" stroke="#ffef81" stroke-width="8"/>');
$('grab').innerHTML=svg('<path d="M20 5L5 20 20 35 M220 5L235 20 220 35" stroke="#fff" stroke-width="9" fill="none"/>','0 0 240 40');
const heaps=[[[50,42,1.32,24]],[[47,33,.92,16],[30,48,.84,-36],[64,46,.9,40],[49,54,.78,-12]]];
for(let j=0;j<2;j++){
 const heap=[];
 for(let k=0;k<3+j*2;k++){
  const n=k+2+j;
  for(let i=0;i<n;i++) heap.push([50+(i-(n-1)*.5)*(16-6*j),27-9*j+k*(15-5*j)+Math.sin(i*5+k)*3,.61-.16*j,Math.sin(k*7+i*3.4)*70]);
 }
 heaps.push(heap)
}
const sizes=[1,100,10000,100000000];
$('amounts').innerHTML=['1','100','1万','1億'].map((label,i)=>`<button class="choice" data-size="${i}" aria-label="${label}粒"><svg viewBox="0 0 100 80"><ellipse cx="50" cy="65" rx="${[21,31,42,44][i]}" ry="6" fill="#d0812c" opacity=".27"/>${pile('kernel',heaps[i])}${i===3?use("spark",16,23,.95)+use("spark",84,15,1.4):''}</svg><b>${label}</b></button>`).join('');
const icons=[
'<path d="M30 68V55L45 48 69 54V68L55 76Z" fill="#ffde29" stroke="#8e4619" stroke-width="3"/><path d="M32 56L54 62 67 55 45 50" fill="#fffb91"/>',
'<path d="M33 61 C29 42 69 42 66 61 Q50 92 33 61" fill="#ff3345" stroke="#96332f" stroke-width="3"/><path d="M50 53L33 49 45 48 43 40 53 47 61 41 58 49 65 55" fill="#54b61b" stroke="#376a22" stroke-width="2"/><path d="M41 58l1 2 M49 65l1 2 M57 59l1 2" stroke="#fff29b" stroke-width="3"/>',
'<path d="M38 73Q25 50 67 43Q70 78 38 73" fill="#63c426" stroke="#216435" stroke-width="3"/><path d="M33 77L55 56" stroke="#216435" stroke-width="4"/>'];
const flavors=['#ffbd12','#ff5876','#7dde45'];
$('season').innerHTML=flavors.map((c,i)=>`<button data-flavor="${i}" class="choice" style="--tint:${c}" aria-label="${['バター','いちご','抹茶'][i]}">${svg(`<g transform="rotate(-22 50 50)">
<rect x="23" y="26" width="54" height="64" rx="14" stroke="#19354c" fill="${c}" stroke-width="4"/>
<path d="M30 44V71" stroke="#fff" opacity=".5" stroke-width="6"/><circle cx="50" cy="60" r="21" fill="#fff4d5"/>${icons[i]}
<path d="M25 28V18C25 4 75 4 75 18V28Q50 38 25 28Z" stroke="#19354c" stroke-width="4" fill="#90b8d5"/><ellipse cx="50" cy="17" rx="23" ry="8" fill="#e0f7ff"/><ellipse cx="40" cy="17" rx="4" ry="2.5"/><ellipse cx="59" cy="17" rx="4" ry="2.5"/><ellipse cx="50" cy="13.5" rx="3.5" ry="2"/><ellipse cx="50" cy="20" rx="3.5" ry="2"/></g>` )}</button>`).join('');
