
const $=id=>document.getElementById(id),icons={lock:'M6 10V7a6 6 0 0 1 12 0v3 M4 10h16v12H4z M12 15v2',unlock:'M6 10V7a6 6 0 0 1 12 0 M4 10h16v12H4z M12 15v2',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',team:'M2 21v-2a7 6 0 0 1 14 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4q6 3 0 7m1 3q5 1 4 7',x:'M6 6l12 12M18 6 6 18',copy:'M9 9h12v13H9zM5 16H3V3h12v2',reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[b.dataset.icon]+'"/></svg>'))
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ',step=360/26,source=$('source'),output=$('output'),shift=$('shift'),wheel=$('wheel')
let decrypt=false,angle=0,copyTimer
function ring(r,inner){return [...letters].map((l,i)=>'<text class="'+(inner?'inner':'outer')+'" transform="rotate('+i*step+') translate(0 '+(-r)+')">'+l+'</text>').join('')}
wheel.innerHTML='<defs><radialGradient id="g"><stop stop-color="#5adabc" stop-opacity=".31"/><stop offset="1" stop-color="#0f2730" stop-opacity=".7"/></radialGradient></defs><circle r="176" fill="url(#g)" stroke="#c2faed55"/>'+[171,139,106,77,71].map(r=>'<circle r="'+r+'" stroke="#d6fcf344" stroke-width="1"/>').join('')+Array.from({length:104},(_,i)=>'<path transform="rotate('+i*step/4+')" d="M0 -103v'+(i%4?5:13)+'" stroke="'+(i%4?'#b1f9e866':'#bcfaec')+'"/>').join('')+'<rect x="-16" y="-170" width="32" height="64" rx="14" fill="#65f8d3" stroke="#c1faed" style="filter:drop-shadow(0 0 8px #66f4d399)"/>'+ring(155,false)+'<g id="rotor">'+ring(122,true)+'</g><text y="-24" class="small">SHIFT</text><text y="12" class="key" id="key"></text>'
function convert(s,k){return s.replace(/[a-z]/gi,c=>{let a=c<'a'?65:97;return String.fromCharCode(a+(c.charCodeAt(0)-a+k+26)%26)})}
function render(){
// Brief circuit pulse when the wheel changes position.
let n=+shift.value,k=decrypt?-n:n
if(wheel.dataset.last!==String(k)){
  document.querySelectorAll('.signal').forEach(path=>path.getAnimations().forEach(a=>{a.currentTime=0;a.play()}))
  wheel.dataset.last=k
}
output.value=convert(source.value,k)
$('count').textContent=[...source.value].length+' chars'
$('key').textContent=(k>0?'+':k<0?'−':'')+n
shift.style.setProperty('--v',4*n+'%')
document.querySelectorAll(".inner").forEach((el,i)=>el.classList.toggle("on",i===(k+26)%26));angle+=((-k-angle)%26+39)%26-13
$('rotor').style.transform='rotate('+angle*step+'deg)'
wheel.setAttribute('aria-label','A maps to '+convert('A',k)+' with shift '+k)
$('from').textContent=decrypt?'Ciphertext':'Plaintext'
$('to').textContent=decrypt?'Plaintext':'Ciphertext'
$('enc').setAttribute('aria-pressed',!decrypt)
$('dec').setAttribute('aria-pressed',decrypt)
$('copy').lastChild.textContent='Copy'
$('copy').disabled=!output.value
}
function mode(d){if(d===decrypt)return;source.value=output.value;decrypt=d;render();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)output.animate([{opacity:.3,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],230)}
$('enc').onclick=()=>mode(false)
$('dec').onclick=()=>mode(true)
source.oninput=shift.oninput=render
$('minus').onclick=()=>{shift.value=(+shift.value+25)%26;render()}
$('plus').onclick=()=>{shift.value=(+shift.value+1)%26;render()}
$('reset').onclick=()=>{shift.value=3;render()}
$('clear').onclick=()=>{source.value='';render();source.focus()}
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(output.value)}catch{output.select();try{ok=document.execCommand('copy')}catch{ok=false}}$('copy').lastChild.textContent=ok?'Copied!':'Select & copy';clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('copy').lastChild.textContent='Copy',1700)}
function show(title,html){$('title').textContent=title;$('content').innerHTML=html;$('modal').showModal()}
$('closeBox').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal')&&!e.target.closest('#content')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}}
$('team').onclick=()=>show('Project team','<p>Information Security · Instructor Ms. Aneeza</p>'+['Fatima Nasir|086','Mustaqeem Khan|155','Hassan|133','Hafsaa|142'].map(s=>'<div class="row member">'+s.split('|').join('<code>')+'</code></div>').join(''))
$('guide').onclick=()=>show('How it works','<p>Read the input on the outer ring and the result directly inside it. The highlighted pair shows where A lands.</p><p>Use the slider to set the key. Switching modes moves your result into the input so you can reverse the last step. Reset sets the key back to 3.</p><details open><summary>Follow one letter</summary><p>With a shift of 3, Z moves through A and B to C. Spaces, numbers, punctuation and letter case stay intact. Only A–Z and a–z shift.</p></details><details><summary>See the formula</summary><p>Number the letters from A = 0 to Z = 25. For letter number x and key k, use</p><code>Encrypt   (x + k) mod 26<br>Decrypt   (x − k + 26) mod 26</code><p>Modulo keeps the result between 0 and 25.</p></details><details><summary>History and uses</summary><p>Julius Caesar used a shift of three in correspondence. Today the cipher is useful for classroom demonstrations and puzzles. ROT13 is the same cipher with a shift of 13.</p></details>')
$('example').onclick=()=>{show('Try an example','<p>Choose a sample to replace the current input and key.</p>'+['HELLO WORLD','Zebra crossing!','Meet at 8:30','ROT13'].map((s,i)=>'<button data-n="'+[3,3,7,13][i]+'">'+s+' · Shift '+[3,3,7,13][i]+'</button>').join(''));document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{source.value=b.textContent.split(' ·')[0];decrypt=false;shift.value=b.dataset.n;render();$('modal').close()})}
render()
