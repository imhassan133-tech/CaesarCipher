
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
updateLesson(k)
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
$('guide').onclick=()=>show('How it works','<p>Read the input on the outer ring and the result directly inside it. The highlighted pair follows the selected letter in the walkthrough.</p><p>Use the slider to set the key. Switching modes moves your result into the input so you can reverse the last step. Reset sets the key back to 3.</p><details open><summary>Follow one letter</summary><p>With a shift of 3, Z moves through A and B to C. Spaces, numbers, punctuation and letter case stay intact. Only A–Z and a–z shift.</p></details><details><summary>See the formula</summary><p>Number the letters from A = 0 to Z = 25. For letter number x and key k, use</p><code>Encrypt   (x + k) mod 26<br>Decrypt   (x − k + 26) mod 26</code><p>Modulo keeps the result between 0 and 25.</p></details><details><summary>History and uses</summary><p>Julius Caesar used a shift of three in correspondence. Today the cipher is useful for classroom demonstrations and puzzles. ROT13 is the same cipher with a shift of 13.</p></details>')
$('example').onclick=()=>{show('Try an example','<p>Choose a sample to replace the current input and key.</p>'+['HELLO WORLD','Zebra crossing!','Meet at 8:30','ROT13'].map((s,i)=>'<button data-n="'+[3,3,7,13][i]+'">'+s+' · Shift '+[3,3,7,13][i]+'</button>').join(''));document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{source.value=b.textContent.split(' ·')[0];decrypt=false;shift.value=b.dataset.n;render();$('modal').close()})}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const topics={
'About':['A fixed shift for every letter','The Caesar cipher is a monoalphabetic substitution cipher. Each letter has one replacement throughout the message. The sender and receiver agree on a single number called the key.','Julius Caesar is associated with a shift of three. With that key, CAT becomes FDW. The receiver moves each letter three places back to read CAT.'],
'Algorithm':['Count from zero','Assign A = 0, B = 1 and so on through Z = 25. To encrypt, add the key k to the input number x. To decrypt, subtract it. Modulo 26 wraps the result into the alphabet.','<code>Encrypt · (x + k) mod 26<br>Decrypt · (x − k + 26) mod 26</code><br>For example, Y has index 24. Adding 3 gives 27. The remainder after dividing by 26 is 1, which represents B.'],
'Attacks':['What could go wrong?','A passive attacker reads messages without changing them. Confidentiality is the concern here. A Caesar shift offers too little protection for private communication.','An active attacker might alter a message in transit. The cipher has no built-in way to confirm the sender or verify that the message arrived unchanged.'],
'Safety Quiz':['Check your understanding','',''],
'Countermeasures':['Protect real messages','For private conversations, use a trusted end-to-end encrypted messaging service. Verify important contacts through a second channel when their identity is in doubt.','For applications, use a maintained library with authenticated encryption such as AES-GCM. It protects content and detects tampering. Keep secret keys out of public repositories. <a href="https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html">OWASP storage guide ↗</a>'],
'Limitations':['What stays visible?','This lab changes only English letters. Spaces, punctuation, digits and other scripts stay in place. In “Room 42”, the number 42 remains visible at every shift.','A shift of zero leaves all input unchanged. Beyond 25, the same rotations repeat. A shift of 29 gives exactly the same result as a shift of 3.'],
'Applications':['Where it still fits','In a classroom, the wheel makes modular arithmetic visible. Start at Z, move one position forward and watch the alphabet wrap back to A.','In a puzzle, a designer can give players a key to reveal a clue. In programming, the same example helps test case preservation, wraparound and reversing a transformation.'],
'Variants':['ROT13 and related rotations','ROT13 always moves letters by 13 places. Applying it twice gives a full turn of 26. Try ROT13 from the examples and switch modes to see the return trip.','ROT5 shifts decimal digits by five positions. ROT18 combines ROT13 for letters and ROT5 for digits. This lab uses the 26-letter alphabet, so digits stay fixed.']
}
function openLesson(name){
 const [title,a,b]=topics[name]
 for(const btn of $('topics').children)btn.setAttribute('aria-pressed',btn.textContent===name)
 $('page').textContent='0'+(Object.keys(topics).indexOf(name)+1)+' / 08'
 $('lesson').innerHTML='<h3>'+title+'</h3><div class="columns"><p>'+a+'</p><p>'+b+'</p></div>'
 if(name==='Safety Quiz')quiz(0,0)
 if(!reduced.matches)$('lesson').animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],260)
}
for(const name of Object.keys(topics)){
 const btn=document.createElement('button')
 btn.textContent=name;btn.onclick=()=>openLesson(name);$('topics').append(btn)
}
function quiz(i,score){
 const q=[
 ['Can a shift of 25 safely protect a password?',false,'No Caesar shift is safe for passwords.'],
 ['Is 42 still visible in “Room 42” after encryption?',true,'This wheel only changes A–Z and a–z.'],
 ['Does a Caesar shift verify who sent the message?',false,'The cipher provides no sender authentication.']
 ]
 const box=$('lesson')
 if(i===q.length){
 box.innerHTML='<h3>Score · '+score+' / 3</h3><button>Try again</button>';box.querySelector('button').onclick=()=>quiz(0,0);return
 }
 const [question,answer,why]=q[i]
 box.innerHTML='<h3>'+(i+1)+' / 3 · '+question+'</h3><div class="answers"><button>Yes</button><button>No</button></div>'
 box.querySelectorAll('button').forEach((btn,j)=>btn.onclick=()=>{
 const ok=(j===0)===answer
 box.lastElementChild.innerHTML='<p>'+(ok?'Correct. ':'Incorrect. ')+why+'</p><button>'+(i===2?'See score':'Next →')+'</button>'
 box.querySelector('button').onclick=()=>quiz(i+1,score+Number(ok))
 })
}
openLesson('About')

// The pointer follows the chosen letter on both concentric alphabets.
const pointer=wheel.querySelector('rect')
pointer.setAttribute('id','pointer')
wheel.insertAdjacentHTML('beforeend','<g id="orbit"><circle r="84" stroke="#57ffdb" stroke-dasharray="22 242" stroke-width="2"/><circle cx="84" r="3" fill="#bdffef" stroke="none"/></g><text id="pair" y="48"></text>')
let timer,position=0,turn=0,preview=[],delta=3
function pause(){clearInterval(timer);timer=null;$('play').textContent='▶ Play'}
function focusPair(index){
 position=index
 const a=preview[index]||'A',b=convert(a,delta),x=letters.indexOf(a.toUpperCase()),y=letters.indexOf(b.toUpperCase())
 turn+=((x-turn)%26+39)%26-13
 pointer.style.transform='rotate('+turn*step+'deg)'
 wheel.querySelectorAll('.outer').forEach((e,i)=>e.classList.toggle('active',i===x))
 wheel.querySelectorAll('.inner').forEach((e,i)=>e.classList.toggle('on',i===y))
 $('pair').textContent=a+' → '+b
 wheel.setAttribute('aria-label',a+' maps to '+b+' with shift '+delta)
 const tiles=$('strip').children
 for(let i=0;i<tiles.length;i++)tiles[i].setAttribute('aria-pressed',i===index)
 if(tiles[index]){
 const strip=$('strip')
 strip.scrollTo({left:tiles[index].offsetLeft-strip.clientWidth/2+23,behavior:reduced.matches?'instant':'smooth'})
 }
 $('math').textContent=preview.length?a+' → ('+x+(decrypt?' − '+Math.abs(delta)+' + 26':' + '+delta)+') mod 26 = '+y+' → '+b:''
}
function updateLesson(k){
 pause();delta=k
 const chars=[...source.value],alpha=source.value.match(/[a-z]/gi)||[]
 const percent=chars.length?100*alpha.length/chars.length:0
 $('pct').textContent=chars.length?Math.round(percent)+'%':'—'
 $('arc').style.strokeDashoffset=100-percent
 $('stats').textContent='Shift '+shift.value+' · '+alpha.length+' of '+chars.length+' letters'
 preview=alpha.slice(0,24)
 $('hint').textContent=!preview.length?'Enter English letters to start.':(alpha.length>24?'First 24 letters. ':'')+'Select a pair to follow it on the wheel.'
 $('play').disabled=!preview.length
 $('strip').replaceChildren()
 preview.forEach((a,i)=>{
 const btn=document.createElement('button')
 btn.innerHTML=a+'<small>↓</small><b>'+convert(a,k)+'</b>'
 btn.onclick=()=>{pause();focusPair(i)}
 $('strip').append(btn)
 })
 focusPair(0)
}
$('play').onclick=()=>{
 if(timer){pause();return}
 focusPair(0);$('play').textContent='Ⅱ Pause'
 timer=setInterval(()=>position+1>=preview.length?pause():focusPair(position+1),1050)
}
render()
