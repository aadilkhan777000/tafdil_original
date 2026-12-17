const $ = id => document.getElementById(id);
let coins = 1000, bet = 10, best = 0, total = 0, turbo = false, busy = false;
const symbols = ["💎","🔷","🦁","🎡","👑","💚","🎁"];

function randomSymbol(){ return symbols[Math.floor(Math.random()*symbols.length)]; }
function renderReels(){
  $("reels").innerHTML = "";
  for(let c=0;c<5;c++){
    const reel=document.createElement("div"); reel.className="reel";
    for(let r=0;r<3;r++){
      const cell=document.createElement("div");
      cell.className="symbol"; cell.textContent=randomSymbol();
      reel.appendChild(cell);
    }
    $("reels").appendChild(reel);
  }
}
function update(){
  $("coins").textContent=coins.toLocaleString();
  $("homeCoins").textContent=coins.toLocaleString();
  $("bet").textContent=bet;
  $("best").textContent=best;
  $("total").textContent=total;
}
function say(text){ $("message").textContent=text; }
function showGame(){
  $("home").classList.add("hidden");
  $("game").classList.remove("hidden");
  window.scrollTo(0,0);
}
function showHome(){
  $("game").classList.add("hidden");
  $("home").classList.remove("hidden");
  window.scrollTo(0,0);
}
function spin(){
  if(busy) return;
  if(coins<bet){say("Not enough virtual coins. Claim the arcade bonus.");return;}
  busy=true; coins-=bet; update();
  $("spinButton").disabled=true;
  const cells=[...document.querySelectorAll(".symbol")];
  cells.forEach(c=>c.classList.remove("win"));
  const start=Date.now(), duration=turbo?550:1500;
  const timer=setInterval(()=>{
    cells.forEach(c=>c.textContent=randomSymbol());
    if(Date.now()-start>=duration){
      clearInterval(timer); finishSpin(cells);
      busy=false; $("spinButton").disabled=false;
    }
  },turbo?65:100);
}
function finishSpin(cells){
  const columns=[];
  for(let c=0;c<5;c++) columns.push([randomSymbol(),randomSymbol(),randomSymbol()]);
  cells.forEach((cell,i)=>{
    cell.textContent=columns[Math.floor(i/3)][i%3];
    cell.classList.toggle("win",false);
  });
  const middle=columns.map(col=>col[1]);
  const counts={};
  middle.forEach(s=>counts[s]=(counts[s]||0)+1);
  const matches=Math.max(...Object.values(counts));
  let reward=matches===5?bet*30:matches===4?bet*10:matches===3?bet*4:0;
  if(middle.includes("🦁")) reward+=bet*2;
  if(reward>0){
    coins+=reward; total+=reward; best=Math.max(best,total);
    cells.forEach(c=>c.classList.add("win"));
    say(`ROYAL MATCH! +${reward} VIRTUAL COINS`);
  }else say("No match this time. Enjoy the next virtual spin!");
  update();
}
function claimBonus(){
  if(busy)return;
  coins+=50; update(); say("Bonus claimed: +50 virtual coins!");
}
function changeBet(amount){
  if(busy)return;
  bet=Math.max(5,Math.min(100,bet+amount)); update();
}
function toggleTurbo(){
  turbo=!turbo;
  $("turboButton").textContent=`⚡ TURBO: ${turbo?"ON":"OFF"}`;
  say(turbo?"Turbo animations enabled.":"Turbo animations disabled.");
}
function paytable(){
  say("VIRTUAL PAYTABLE: 3 matches = 4× bet · 4 = 10× · 5 = 30×. Lion adds 2×.");
}
$("playButton").addEventListener("click",showGame);
$("homeButton").addEventListener("click",showHome);
$("spinButton").addEventListener("click",spin);
$("betDown").addEventListener("click",()=>changeBet(-5));
$("betUp").addEventListener("click",()=>changeBet(5));
$("turboButton").addEventListener("click",toggleTurbo);
$("bonusButton").addEventListener("click",claimBonus);
renderReels(); update();
