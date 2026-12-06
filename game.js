// A personal recreation of the final move. The original QR URL stays unchanged.
const initial = {h7:'p',d6:'r',a5:'p',b5:'p',d5:'p',e5:'R',f4:'P',g4:'k',b3:'P',c3:'P',d3:'P',g3:'P',b2:'P',g2:'K',h2:'P'};
const names={p:'pawn',r:'rook',k:'king',q:'queen',n:'knight',b:'bishop'};
const board=document.querySelector('#board'),result=document.querySelector('#result'),review=document.querySelector('#review'),hint=document.querySelector('#hint');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let selected=false,finished=false,revealTimer,moveAnimation,reviewData,reviewIndex=69,soundEnabled=false,audioContext;
function drawBoard(target,position,interactive=false){
 target.replaceChildren();
 for(let rank=8;rank>=1;rank--)for(let file=0;file<8;file++){
  const square='abcdefgh'[file]+rank,piece=position[square];
  const cell=document.createElement(interactive&&['e5','g5'].includes(square)?'button':'div');
  cell.className='square'+((file+rank)%2!==0?' dark':'');cell.dataset.square=square;
  if(cell.tagName==='BUTTON'){cell.type='button';cell.setAttribute('aria-label',square==='e5'?'Select rook on e5':'Move rook to g5');}
  if(piece){const white=piece===piece.toUpperCase();const img=document.createElement('img');img.className='piece';img.src=`assets/neo/${white?'w':'b'}${piece.toLowerCase()}.png`;img.alt='';img.draggable=false;cell.append(img);if(cell.tagName!=='BUTTON')cell.setAttribute('aria-label',`${white?'White':'Black'} ${names[piece.toLowerCase()]} on ${square}`);}
  if(file===0){const label=document.createElement('span');label.className='coord rank';label.textContent=rank;cell.append(label);}
  if(rank===1){const label=document.createElement('span');label.className='coord file';label.textContent='abcdefgh'[file];cell.append(label);}
  target.append(cell);
 }
}
function playMoveSound(){if(!soundEnabled)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type='triangle';oscillator.frequency.setValueAtTime(250,audioContext.currentTime);oscillator.frequency.exponentialRampToValueAtTime(90,audioContext.currentTime+.08);gain.gain.setValueAtTime(.12,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.1);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+.11);}catch{}}
function celebrate(){
 const king=board.querySelector('[data-square=g2]'),badge=document.createElement('span');badge.className='winner-badge';badge.textContent='♛';king.append(badge);
 if(reducedMotion.matches)return;
 const confetti=document.querySelector('#confetti');
 for(let i=0;i<32;i++){const part=document.createElement('i');part.style.setProperty('--x',`${(i*37)%100}%`);part.style.setProperty('--drift',`${(i%2?1:-1)*(15+i%50)}px`);part.style.setProperty('--delay',`${i%6*.025}s`);part.style.setProperty('--color',['#a8cf65','#f7dc6a','#fff','#81b64c'][i%4]);confetti.append(part);}
}
function showResult(){result.showModal();result.scrollTop=0;document.body.classList.add('modal-open');}
function reset(){clearTimeout(revealTimer);moveAnimation?.cancel();selected=finished=false;result.close();review.close();document.body.classList.remove('modal-open');document.querySelector('#confetti').replaceChildren();document.querySelector('#last-notation').hidden=true;document.querySelector('#share-status').textContent='';drawBoard(board,initial,true);hint.innerHTML='White to move.<br><strong>Tap the rook on e5.</strong>';board.querySelector('[data-square=e5]').focus({preventScroll:true});}
board.addEventListener('click',event=>{
 const cell=event.target.closest('[data-square]');if(!cell||finished)return;
 if(cell.dataset.square==='e5'){selected=!selected;cell.classList.toggle('selected',selected);cell.setAttribute('aria-pressed',String(selected));board.querySelector('[data-square=g5]').classList.toggle('target',selected);hint.innerHTML=selected?'One move to finish it.<br><strong>Tap g5.</strong>':'White to move.<br><strong>Tap the rook on e5.</strong>';}
 else if(cell.dataset.square==='g5'&&selected){
  finished=true;const origin=board.querySelector('[data-square=e5]'),rook=origin.querySelector('.piece');const width=cell.getBoundingClientRect().width;
  cell.classList.remove('target');cell.classList.add('last-move');origin.classList.remove('selected');origin.classList.add('last-move');cell.append(rook);playMoveSound();
  if(!reducedMotion.matches)moveAnimation=rook.animate([{transform:`translateX(${-2*width}px)`},{transform:'translateX(0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'});
  board.querySelector('[data-square=g4]').classList.add('in-check');hint.innerHTML='<strong>35. Rg5#</strong><br>Checkmate.';document.querySelector('#last-notation').hidden=false;
  celebrate();revealTimer=setTimeout(showResult,reducedMotion.matches?120:950);
 }
});
document.querySelectorAll('[data-reset],.close,#restart').forEach(button=>button.addEventListener('click',reset));
result.addEventListener('click',event=>{if(event.target===result||event.target.classList.contains('result-inner'))reset();});result.addEventListener('cancel',event=>{event.preventDefault();reset();});
document.querySelector('#sound').addEventListener('click',event=>{soundEnabled=!soundEnabled;event.currentTarget.setAttribute('aria-pressed',String(soundEnabled));event.currentTarget.setAttribute('aria-label',soundEnabled?'Disable move sound':'Enable move sound');event.currentTarget.style.color=soundEnabled?'#a8cf65':'';if(soundEnabled)playMoveSound();});
function fromFen(fen){const position={};fen.split('/').forEach((row,r)=>{let f=0;for(const c of row){if(/\d/.test(c))f+=Number(c);else position['abcdefgh'[f++]+(8-r)]=c;}});return position;}
function renderReview(){drawBoard(document.querySelector('#review-board'),fromFen(reviewData.positions[reviewIndex]));document.querySelector('#review-notation').textContent=reviewIndex?`${Math.ceil(reviewIndex/2)}${reviewIndex%2?'.':'…'} ${reviewData.moves[reviewIndex-1]}`:'Starting position';document.querySelectorAll('[data-ply]').forEach(el=>{el.classList.toggle('active',Number(el.dataset.ply)===reviewIndex);el.setAttribute('aria-current',Number(el.dataset.ply)===reviewIndex?'step':'false');});document.querySelectorAll('[data-step=start],[data-step=back]').forEach(el=>el.disabled=reviewIndex===0);document.querySelectorAll('[data-step=end],[data-step=next]').forEach(el=>el.disabled=reviewIndex===reviewData.moves.length);const active=document.querySelector('#move-list .active');if(active){const list=document.querySelector('#move-list');list.scrollTop=active.offsetTop-list.offsetTop-list.clientHeight/2;}}
async function openReview(){try{if(!reviewData){const response=await fetch('game-data.json');if(!response.ok)throw Error();reviewData=await response.json();const list=document.querySelector('#move-list');reviewData.moves.forEach((move,i)=>{if(i%2===0){const number=document.createElement('span');number.textContent=`${i/2+1}.`;list.append(number);}const b=document.createElement('button');b.dataset.ply=i+1;b.textContent=move;b.addEventListener('click',()=>{reviewIndex=i+1;renderReview();});list.append(b);});}reviewIndex=finished?69:68;review.showModal();review.scrollTop=0;document.body.classList.add('modal-open');renderReview();}catch{hint.textContent='Could not load the replay. Please try again.';document.querySelector('#share-status').textContent='Could not load the replay. Please try again.';}}
document.querySelector('#review-button').addEventListener('click',openReview);document.querySelector('#open-review').addEventListener('click',openReview);document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{reviewIndex=button.dataset.step==='start'?0:button.dataset.step==='end'?69:Math.max(0,Math.min(69,reviewIndex+(button.dataset.step==='next'?1:-1)));renderReview();}));
function closeReview(){review.close();if(!result.open)document.body.classList.remove('modal-open');}document.querySelector('#close-review').addEventListener('click',closeReview);review.addEventListener('cancel',event=>{event.preventDefault();closeReview();});
document.querySelector('.share').addEventListener('click',async()=>{const data={title:'One last move',url:location.href};try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(data.url);document.querySelector('#share-status').textContent='Link copied';}}catch(e){if(e.name!=='AbortError')document.querySelector('#share-status').textContent='Share this page using your browser’s share button.';}});
function capturedPieces(selector,side,types,advantage='') {const host=document.querySelector(selector);host.replaceChildren();for(const type of types){const img=document.createElement('img');img.src=`assets/neo/${side}${type}.png`;img.alt='';host.append(img);}if(advantage){const label=document.createElement('span');label.textContent=advantage;host.append(label);}}
capturedPieces('header.player .captured','w','pnnbbrq');
capturedPieces('footer.player .captured','b','ppppnnbbrq','+3');
drawBoard(board,initial,true);
