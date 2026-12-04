const SUBJ=["Physics","Chemistry","Biology","Maths","English"],PER=5,MINS=40;
const $=id=>document.getElementById(id);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let T=[],ans=[],i=0,stu={},tick,left=MINS*60;

function show(n){["s1","s2","s3"].forEach(x=>$(x).classList.toggle("hide",x!=="s"+n));window.scrollTo(0,0)}

$("start").onclick=()=>{
 const name=$("name").value.trim(),ph=$("phone").value.trim(),e=$("err1");
 if(name.length<2)return e.textContent="Please enter the student’s name.";
 if(!/^[6-9]\d{9}$/.test(ph))return e.textContent="Enter a valid 10-digit mobile number.";
 if(store.get("metre:"+ph))return e.textContent="This number has already been used to take the test. One attempt per number.";
 e.textContent="";
 stu={name,ph,board:$("board").value,cls:+$("cls").value};
 store.set("metre:"+ph,"started"); // locks the number as soon as the test begins
 let pool=BANK.filter(x=>(!x.c||x.c.includes(stu.cls))&&(!x.b||x.b===stu.board));
 T=[];SUBJ.forEach(s=>T.push(...shuffle(pool.filter(x=>x.s===s)).slice(0,PER)));
 T=T.map(q=>{const idx=shuffle(q.o.map((t,k)=>k));return{...q,o:idx.map(k=>q.o[k]),a:idx.indexOf(q.a)}});
 ans=T.map(()=>-1);i=0;
 $("who").textContent=name+" · "+stu.board+" Class "+stu.cls;
 show(2);render();
 tick=setInterval(()=>{left--;const m=String(Math.floor(left/60)).padStart(2,"0"),s=String(left%60).padStart(2,"0");$("timer").textContent=m+":"+s;if(left<=0)finish()},1000);
};

function drawPal(){const p=$("pal");p.innerHTML="";SUBJ.forEach(s=>{const g=document.createElement("div");g.innerHTML='<div class="pl">'+s+'</div>';const r=document.createElement("div");r.className="pr";let n=0;T.forEach((q,k)=>{if(q.s!==s)return;n++;const b=document.createElement("button");b.className="pb"+(k===i?" cur":"")+(ans[k]>=0?" done":"");b.textContent=n;b.onclick=()=>{i=k;render()};r.appendChild(b)});g.appendChild(r);p.appendChild(g)});$("subm").textContent="Submit Test ✓"}
function render(){
 armed=false;drawPal();
 const q=T[i];$("sub").textContent=q.s+" · Q"+(i+1)+"/"+T.length;$("q").textContent=q.q;
 $("pg").style.width=((i+1)/T.length*100)+"%";
 $("opts").innerHTML="";
 q.o.forEach((t,k)=>{const b=document.createElement("button");b.className="opt"+(ans[i]===k?" sel":"");b.textContent=String.fromCharCode(65+k)+".  "+t;
  b.onclick=()=>{ans[i]=k;render()};$("opts").appendChild(b)});
 $("prev").disabled=i===0;$("next").textContent=i===T.length-1?"Submit ✓":"Next →";
}
$("prev").onclick=()=>{if(i>0){i--;render()}};
let armed=false;
$("next").onclick=()=>{
 if(i<T.length-1){i++;render();return}
 if(!armed){armed=true;const un=ans.filter(a=>a<0).length;$("next").textContent=(un?un+" unanswered · ":"")+"Tap again to submit";return}
 finish();
};
$("subm").onclick=()=>{if(!armed){armed=true;const un=ans.filter(a=>a<0).length;$("subm").textContent=(un?un+" unanswered · ":"")+"Tap again to submit";return}finish()};

function finish(){
 clearInterval(tick);
 const by={};SUBJ.forEach(s=>by[s]=0);let marks=0,right=0,wrong=0,skip=0;
 T.forEach((q,k)=>{if(ans[k]<0){skip++}else if(ans[k]===q.a){right++;marks+=4;by[q.s]+=4}else{wrong++;marks-=1;by[q.s]-=1}});
 const total=T.length*4,sc=Math.max(0,marks),pct=total?sc/total*100:0,sch=Math.round(pct/2*10)/10;
 store.set("metre:"+stu.ph,JSON.stringify({name:stu.name,marks,total,right,wrong,skip,sch}));
 $("cong").textContent=(pct>=40?"🎉 Congratulations, ":"Well tried, ")+stu.name+"!";
 $("msg").textContent=pct>=80?"Outstanding performance – a true topper!":pct>=40?"Great effort – you’ve earned a scholarship!":"Good attempt – keep practising and you’ll go higher.";
 $("score").textContent=marks+" / "+total;$("pct").textContent="You scored "+pct.toFixed(0)+"% · "+right+" correct, "+wrong+" wrong, "+skip+" unanswered";
 $("sch").textContent=sch+"%";$("schmsg").textContent="scholarship on Mentors Eduserv course fees";
 $("stats").innerHTML=SUBJ.map(s=>"<div>"+s+"<b>"+by[s]+" / "+PER*4+"</b></div>").join("");
 show(3);
}
