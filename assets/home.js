/* Home page: the turning globe of particles, and the days left on each grant. */
(function () {
  // Days left, counted from each data-closes date. Without this script the date itself shows.
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  document.querySelectorAll('[data-closes]').forEach(function (el) {
    var d = el.dataset.closes.split('-'), n = Math.round((new Date(d[0], d[1] - 1, d[2]) - today) / 864e5);
    if (isNaN(n)) return;
    el.textContent = n < 0 ? 'Closed' : n === 0 ? 'Today' : n + (n === 1 ? ' day' : ' days');
  });

  var canvas = document.querySelector('.globe canvas'), button = document.querySelector('.globe button');
  if (!canvas || !canvas.getContext) return;
  // One hex digit for every four particles: is each one over land? (Natural Earth, 1:110m)
  var LAND = "000001010d2048484241521300189800e046664a3bded9febea7b6f7bdb9edbd4f6a7f7f73dbbfded4f6e6a6a53bb9a999ccce5a767213f39d9c8cdce467673b3939d9cace5e7672b3b39d9c9ce4e567673b3959c9cace5e7672b393919cacece56726393159cbcacc54726233959c9c8ce4e5672a3139198ac84e4462723395989c9cc4e42627311959c8c84c5662329317908cacc565262b211949caca4e5672329394148ca4e5252629294949ca4a46545292939494aca4a52503282949414a4a54525292819494a4a0a52503090949404a4a14105292a18484ac2025650f08095940424a141012b2808414a02021650908094840428a12101080808414a02021650908094150428a92101090a08404a42821014d0a094950420292141080a084052428a001410a0a0150400282145400a0800500a82001410a2a0150400a80145400a0811500a82801400a2a0150508a80141440a021151028a8c1404a0a2150118280941442a023050128288540420a2050108280941400a023050028a801404a0a0050108280141440a0210500282801440a0a0051108288141440a2a50500288801450a0a2051100288144440a2840510288881440a222051400a88144440a2051110288085440a202051410888144042a2051010288085440a202051018888144042a2051010288084440a202051008808140042220500100000400402002000008108040060000102100000400000000000008100000020000000100000400000000020008000000020000000080000400000001000000000000020000000080000000000001000000000000000000000000000000000000000000000000000000000000000000000000001480842425262929694bca5a5ef2f29f9ebcfdf7e7af7f7ffbfff";
  var N = 5200, TURN = Math.PI * (3 - Math.sqrt(5)), cosT = Math.cos(.26), sinT = Math.sin(.26), dots = [], haze = [], i, y;
  for (i = 0; i < N; i++) {
    y = 1 - 2 * (i + .5) / N;
    dots.push({ y: y, c: Math.sqrt(1 - y * y), o: i * TURN % (2 * Math.PI), land: parseInt(LAND[i >> 2], 16) >> (3 - i % 4) & 1 });
  }
  var seed = 7, random = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
  for (i = 0; i < 260; i++) {
    y = 2 * random() - 1;
    haze.push({ y: y, c: Math.sqrt(1 - y * y), o: random() * 6.283, h: 1.03 + random() * random() * .17, r: .9 + random() * random() * 3.9 });
  }
  var ball = function (light, mid, dark) {
    var k = document.createElement('canvas'), x = k.getContext('2d'), g = x.createRadialGradient(11, 9, 0, 15, 15, 18);
    k.width = k.height = 32;
    g.addColorStop(0, light); g.addColorStop(.5, mid); g.addColorStop(1, dark);
    x.fillStyle = g; x.beginPath(); x.arc(16, 16, 15.5, 0, 7); x.fill();
    return k;
  };
  var land = [ball('#ffffff', '#d9cdf6', '#8f7cc4'), ball('#efe8ff', '#b7a5e2', '#6a569c'), ball('#a797cc', '#6f5d9c', '#382d57')];
  var sea = ['#83769f', '#5b5074', '#3a324d'], pink = ball('#fff3f5', '#f6bccb', '#b56f84');
  var ctx = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  var size = 0, yaw = -.314, frame = 0, last = 0, seen = true, spinning = true, grab = null;

  function draw() {
    if (!size) return;
    var R = size * .4, m = size / 2, u = size / 600;
    ctx.clearRect(0, 0, size, size);
    dots.forEach(function (d) {
      var a = d.o + yaw, X = d.c * Math.sin(a), q = d.c * Math.cos(a), Z = q * cosT + d.y * sinT;
      if (Z < .04) return;
      var Y = d.y * cosT - q * sinT, light = -X * .31 + Y * .38 + Z * .6, k = light > .6 ? 0 : light > .28 ? 1 : 2;
      var r = (d.land ? 5.5 : 2.3) * (.45 + .55 * Z) * u, x = m + X * R, y = m - Y * R;
      if (d.land) ctx.drawImage(land[k], x - r, y - r, 2 * r, 2 * r);
      else { ctx.fillStyle = sea[k]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    });
    haze.forEach(function (d) {
      var a = d.o + yaw * 1.35, X = d.c * Math.sin(a) * d.h, q = d.c * Math.cos(a) * d.h;
      var Z = q * cosT + d.y * d.h * sinT, Y = d.y * d.h * cosT - q * sinT, r = d.r * u;
      if (Z < 0 && Math.hypot(X, Y) < 1.01) return;
      ctx.drawImage(pink, m + X * R - r, m - Y * R - r, 2 * r, 2 * r);
    });
  }
  function resize() {
    var w = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
    if (w && w !== size) { size = canvas.width = canvas.height = w; draw(); }
  }
  function step(t) {
    frame = 0;
    if (grab === null) { yaw += Math.min(60, last ? t - last : 16) * .00009; draw(); }
    last = t; go();
  }
  function go() { if (!frame && seen && spinning && !still.matches) frame = requestAnimationFrame(step); }
  function halt() { cancelAnimationFrame(frame); frame = last = 0; }
  function motion() { button.hidden = still.matches; still.matches ? halt() : go(); }

  canvas.addEventListener('pointerdown', function (e) { grab = e.clientX; canvas.style.cursor = 'grabbing'; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) {
    if (grab === null) return;
    yaw += (e.clientX - grab) / canvas.clientWidth * 2.6; grab = e.clientX; draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { grab = null; canvas.style.cursor = ''; }); });
  button.addEventListener('click', function () { spinning = !spinning; button.textContent = spinning ? 'Pause' : 'Spin'; spinning ? go() : halt(); });
  still.addEventListener('change', motion);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else addEventListener('resize', resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; seen ? go() : halt(); }).observe(canvas);
  resize(); motion();
})();
