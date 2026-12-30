const select = selector => document.querySelector(selector);
const compact = matchMedia('(max-width:1220px)');
const menu = select('button');
const nav = select('nav');
function toggleMenu(open = false) {
  menu.hidden = !compact.matches;
  nav.hidden = compact.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => toggleMenu(nav.hidden);
compact.onchange = () => toggleMenu();
nav.onclick = () => toggleMenu();
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden && !nav.hidden) {
    toggleMenu();
    menu.focus();
  }
});
toggleMenu();

// Shade a slightly asymmetric pebble with a broad window reflection and fine mineral grain.
const stone = select('canvas');
const ctx = stone.getContext('2d');
const pixels = ctx.createImageData(400,240);
for (let i=0; i<96000; i++) {
  const x = (i%400-200)/195;
  const y = (Math.floor(i/400)-120+9*x*x)/(108-10*x);
  const depth = 1-x*x-y*y;
  if (depth<=0) continue;
  const z = Math.sqrt(depth);
  const light = Math.max(0,.62*z-.35*x-.7*y);
  const gloss = Math.exp(-4*(x+.35)**2-14*(y+.47)**2);
  const shade = 15+45*light+57*gloss+16*(1-z)**4+12*(Math.random()-.5);
  pixels.data.set([shade,shade+3,shade+2,255],4*i);
}
ctx.putImageData(pixels,0,0);

const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const desktop = matchMedia('(min-width:768px)');
const fine = matchMedia('(hover:hover) and (pointer:fine)');
const book = select('.intro .book');
const steps = select('.steps');
const frames = steps.querySelectorAll('figure');
const copy = steps.querySelectorAll('div');
const hero = select('.room img');
const progress = select('#progress');
const clamp = n => Math.max(0,Math.min(1,n));
let pending = false;
function draw() {
  pending = false;
  if (reduced.matches) return;
  const amount = clamp(scrollY / hero.offsetHeight);
  const cuts = Array.from(copy, el => clamp((el.getBoundingClientRect().top/innerHeight-.35)*3));
  progress.style.transform = 'scaleX('+scrollY/(document.documentElement.scrollHeight-innerHeight)+')';
  stone.style.transform = 'translateY('+(-34*amount)+'px) rotate('+(-12+25*amount)+'deg)';
  if (!desktop.matches) return;
  hero.style.transform = 'translateY('+amount*3.6+'%)';
  frames.forEach((el,i) => {
    if (i) el.style.clipPath = 'inset('+cuts[i]*100+'% 0 0)';
  });
}
function configure() {
  [hero,stone,book,...frames].forEach(el => el.removeAttribute('style'));
  steps.classList.toggle('pin',desktop.matches && !reduced.matches);
  if (reduced.matches) document.getAnimations().forEach(animation => animation.cancel());
  draw();
}
[desktop,reduced,fine].forEach(query => query.onchange = configure);
configure();
addEventListener('scroll', () => {
  if (!pending && !reduced.matches) {
    pending = true;
    requestAnimationFrame(draw);
  }
},{passive:true});
addEventListener('resize',draw);
book.onpointermove = event => {
  if (!desktop.matches || !fine.matches || reduced.matches) return;
  const rect = book.getBoundingClientRect();
  book.style.transform = 'translate('+(event.clientX-rect.left-rect.width/2)*.07+'px,'+(event.clientY-rect.top-rect.height/2)*.1+'px)';
};
book.onpointerleave = () => book.style.transform = '';
const reveal = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting) continue;
    reveal.unobserve(target);
    if (!reduced.matches) target.animate([{opacity:.45,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
  }
});
document.querySelectorAll('#therapist figure, #reviews blockquote:first-child').forEach(el => reveal.observe(el));

// A fully clipped image may otherwise stay outside the browser's lazy-load threshold.
const prepareFrames = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  frames.forEach(frame => frame.querySelector('img').loading = 'eager');
  prepareFrames.disconnect();
}, {rootMargin:'600px'});
prepareFrames.observe(steps);
