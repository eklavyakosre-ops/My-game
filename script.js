const boardDiv = document.getElementById("board");
const resultDiv = document.getElementById("result");
const resultText = document.getElementById("resultText");
const difficultyDiv = document.getElementById("difficulty");

let board, currentPlayer, gameMode, gameOver=false;
let scoreX=0, scoreO=0;

const clickSound = new Audio("click.mp3");
const winSound = new Audio("win.mp3");
const drawSound = new Audio("draw.mp3");

const winPatterns=[
 [0,1,2],[3,4,5],[6,7,8],
 [0,3,6],[1,4,7],[2,5,8],
 [0,4,8],[2,4,6]
];

function showDifficulty(){
  difficultyDiv.style.display="block";
}

function startGame(mode){
  gameMode = mode;
  difficultyDiv.style.display="none";
  board=["","","","","","","","",""];
  currentPlayer="X";
  gameOver=false;
  resultDiv.style.display="none";
  createBoard();
}

function createBoard(){
  boardDiv.innerHTML="";
  board.forEach((_,i)=>{
    const cell=document.createElement("div");
    cell.className="cell";
    cell.onclick=()=>makeMove(i);
    boardDiv.appendChild(cell);
  });
}

function makeMove(i){
  if(gameOver || board[i]) return;

  clickSound.play();
  board[i]=currentPlayer;
  updateUI();

  if(checkWin(currentPlayer)){
    winSound.play();
    highlightWin();
    updateScore();
    endGame(`${currentPlayer} Wins 🎉`);
    return;
  }

  if(board.every(c=>c)){
    drawSound.play();
    endGame("Draw 😐");
    return;
  }

  currentPlayer=currentPlayer==="X"?"O":"X";

  if(gameMode!=="player" && currentPlayer==="O"){
    setTimeout(()=>{
      let move;
      if(gameMode==="easy"){
        move=randomMove();
      }else if(gameMode==="hard"){
        move=Math.random()<0.5?randomMove():minimax(board,"O").index;
      }else{
        move=minimax(board,"O").index;
      }
      makeMove(move);
    },400);
  }
}

function randomMove(){
  let empty=board.map((v,i)=>v===""?i:null).filter(v=>v!==null);
  return empty[Math.floor(Math.random()*empty.length)];
}

function updateUI(){
  document.querySelectorAll(".cell").forEach((c,i)=>{
    c.textContent=board[i];
    c.classList.remove("x","o");
    if(board[i]) c.classList.add(board[i].toLowerCase());
  });
}

function checkWin(p){
  return winPatterns.some(w=>w.every(i=>board[i]===p));
}

function highlightWin(){
  winPatterns.forEach(w=>{
    if(w.every(i=>board[i]===currentPlayer)){
      w.forEach(i=>{
        document.querySelectorAll(".cell")[i].classList.add("win");
      });
    }
  });
}

function updateScore(){
  if(currentPlayer==="X") scoreX++;
  else scoreO++;
  document.getElementById("scoreX").textContent=scoreX;
  document.getElementById("scoreO").textContent=scoreO;
}

function endGame(text){
  gameOver=true;
  resultText.textContent=text;
  resultDiv.style.display="block";
}

function restart(){
  startGame(gameMode);
}

/* ===== MINIMAX ===== */
function minimax(b,p){
  let empty=b.map((v,i)=>v===""?i:null).filter(v=>v!==null);

  if(checkWinner(b,"X")) return {score:-10};
  if(checkWinner(b,"O")) return {score:10};
  if(empty.length===0) return {score:0};

  let moves=[];
  empty.forEach(i=>{
    let move={index:i};
    b[i]=p;
    let r=minimax(b,p==="O"?"X":"O");
    move.score=r.score;
    b[i]="";
    moves.push(move);
  });

  return p==="O"
    ? moves.reduce((a,b)=>a.score>b.score?a:b)
    : moves.reduce((a,b)=>a.score<b.score?a:b);
}

function checkWinner(b,p){
  return winPatterns.some(w=>w.every(i=>b[i]===p));
}