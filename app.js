const $ = id => document.getElementById(id);
const page = document.body.dataset.page;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(){ try { return sessionStorage.getItem("ok"); } catch { return "1"; } },
  set(){ try { sessionStorage.setItem("ok","1"); } catch {} }
};
if (page !== "lock" && store.get() !== "1") location.replace("index.html");

/* بلالين طايرة + كونفيتي */
const cv = $("sky"), c = cv.getContext("2d");
const colors = ["#ff5d8f","#ffc857","#4de1c1","#8c7bff"];
const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
size(); addEventListener("resize", size);
const rand = (a,b) => a + Math.random()*(b-a);
const balloons = Array.from({length:14}, (_,i) => ({x:rand(0,1), y:rand(0,innerHeight*1.3), r:rand(12,26), s:rand(.3,1), col:colors[i%4]}));
let confetti = [];
function party(){
  if (calm) return;
  for (let i=0;i<180;i++) confetti.push({x:innerWidth/2, y:innerHeight/2, vx:rand(-9,9), vy:rand(-14,4), col:colors[i%4], a:rand(0,6)});
}
function draw(){
  c.clearRect(0,0,cv.width,cv.height);
  for (const b of balloons){
    if (!calm) b.y -= b.s;
    if (b.y < -60) b.y = cv.height + 60;
    const x = b.x*cv.width + Math.sin(b.y/50)*14;
    c.globalAlpha = .55; c.fillStyle = c.strokeStyle = b.col;
    c.beginPath(); c.ellipse(x,b.y,b.r,b.r*1.25,0,0,7); c.fill();
    c.beginPath(); c.moveTo(x,b.y+b.r*1.25); c.quadraticCurveTo(x+10,b.y+b.r*2,x,b.y+b.r*3); c.stroke();
  }
  c.globalAlpha = 1;
  confetti = confetti.filter(p => p.y < cv.height+20);
  for (const p of confetti){
    p.vy += .25; p.vx *= .98; p.x += p.vx; p.y += p.vy; p.a += .2;
    c.fillStyle = p.col; c.fillRect(p.x,p.y,8,Math.sin(p.a)*10);
  }
  requestAnimationFrame(draw);
}
draw();

/* صفحة كلمة السر */
if (page === "lock"){
  const go = () => {
    if ($("pass").value.trim() === DATA.password){
      store.set(); party(); $("msg").textContent = "صح! 🎉";
      setTimeout(() => location.href = "letter.html", 1500);
    } else {
      $("msg").textContent = "غلط، جرّب تاني 😏";
      $("panel").classList.remove("shake"); void $("panel").offsetWidth; $("panel").classList.add("shake");
    }
  };
  $("enter").onclick = go;
  $("pass").onkeydown = e => { if (e.key === "Enter") go(); };
}

/* الرسالة */
if (page === "letter"){
  $("envelope").onclick = () => {
    $("envelope").classList.add("open"); $("envelope").disabled = true;
    setTimeout(() => {
      $("envelope").hidden = $("hint").hidden = true;
      $("letter").hidden = false; $("title").textContent = DATA.title; party();
      const chars = Array.from(DATA.message); let i = 0;
      const t = setInterval(() => {
        $("text").textContent = DATA.message.slice(0, chars.slice(0,++i).join("").length);
        if (i >= chars.length){ clearInterval(t); $("next").hidden = false; }
      }, calm ? 0 : 45);
    }, 1400);
  };
}

if (page === "home"){ $("hello").textContent = DATA.title; party(); }

/* الصور والفيديوهات */
function build(key, cls, isVideo){
  DATA[key].forEach((item,i) => {
    const fig = document.createElement("figure");
    fig.className = cls; fig.style.setProperty("--t", (i%2 ? 3 : -3) + "deg");
    const m = document.createElement(isVideo ? "video" : "img");
    m.src = item.file;
    if (isVideo){ m.controls = true; m.playsInline = true; m.preload = "metadata";
      m.onplay = () => document.querySelectorAll("video").forEach(v => v !== m && v.pause()); }
    else { m.alt = item.text; m.onclick = () => zoom(item.file); }
    m.onerror = () => { const d = document.createElement("div"); d.className = "empty"; d.textContent = "حط الملف هنا: " + item.file; m.replaceWith(d); };
    const cap = document.createElement("figcaption"); cap.textContent = item.text;
    fig.append(m,cap); $(key).append(fig);
  });
}
function zoom(src){
  const d = document.createElement("dialog"), img = new Image();
  img.src = src; d.append(img); d.onclick = () => d.remove();
  d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
if (page === "memories"){ build("memories","polaroid"); build("funny","polaroid wobble"); }
if (page === "chic") build("chic","story");
if (page === "videos") build("videos","story",true);

/* العناصر بتظهر مع النزول */
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("in")), {threshold:.15});
document.querySelectorAll("figure").forEach(f => seen.observe(f));
