// Position immediately before 35. Rg5#, with JaydGod / White at the bottom.
const position = {h7:'p',d6:'r',a5:'p',b5:'p',d5:'p',e5:'R',f4:'P',g4:'k',b3:'P',c3:'P',d3:'P',g3:'P',b2:'P',g2:'K',h2:'P'};
const symbols = {p:'♟',r:'♜',k:'♚'};
const names = {p:'pawn',r:'rook',k:'king'};
const board = document.querySelector('#board');
const result = document.querySelector('#result');
const hint = document.querySelector('#hint');
let selected = false, finished = false, timer;
function renderBoard() {
  board.replaceChildren();
  for (let rank=8; rank>=1; rank--) for (let file=0; file<8; file++) {
    const square = 'abcdefgh'[file]+rank;
    const piece = position[square];
    const cell = document.createElement(square==='e5'||square==='g5'?'button':'div');
    cell.className='square'+((file+rank)%2===0?' dark':'');
    cell.dataset.square=square;
    if(cell.tagName==='BUTTON') cell.setAttribute('aria-label',square==='e5'?'Select rook on e5':'Move rook to g5');
    if(piece){const span=document.createElement('span');span.className='piece'+(piece===piece.toUpperCase()?' white':'');span.textContent=symbols[piece.toLowerCase()];cell.append(span);if(cell.tagName!=='BUTTON')cell.setAttribute('aria-label',`${piece===piece.toUpperCase()?'White':'Black'} ${names[piece.toLowerCase()]} on ${square}`);}
    if(file===0){const label=document.createElement('span');label.className='coord rank';label.textContent=rank;cell.append(label);}
    if(rank===1){const label=document.createElement('span');label.className='coord file';label.textContent='abcdefgh'[file];cell.append(label);}
    board.append(cell);
  }
}
function reset(){clearTimeout(timer);selected=finished=false;result.close();result.scrollTop=0;document.querySelector('.review').open=false;renderBoard();hint.textContent='White to move. Tap the rook on e5.';document.querySelector('[data-square=e5]').focus({preventScroll:true});}
board.addEventListener('click',event=>{
 const cell=event.target.closest('[data-square]');if(!cell||finished)return;
 const square=cell.dataset.square;
 if(square==='e5'){selected=true;cell.classList.add('selected');document.querySelector('[data-square=g5]').classList.add('target');hint.textContent='Now tap g5.';}
 if(square==='g5'&&selected){finished=true;const rook=document.querySelector('[data-square=e5] .piece');cell.classList.remove('target');cell.classList.add('last-move');cell.append(rook);hint.textContent='35. Rg5# · Checkmate';timer=setTimeout(()=>{result.showModal();result.scrollTop=0;},180);}
});
document.querySelectorAll('[data-reset],.close').forEach(button=>button.addEventListener('click',reset));
result.addEventListener('click',event=>{if(event.target===result||event.target.classList.contains('result-inner'))reset();});
result.addEventListener('cancel',event=>{event.preventDefault();reset();});
renderBoard();
