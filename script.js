document.getElementById('year').textContent = new Date().getFullYear();

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Magnetic cursor
const cursor = document.getElementById('cursor');
let cursorVisible = false;
window.addEventListener('pointermove', (e) => {
  if (!cursorVisible) {
    cursorVisible = true;
    if (cursor) cursor.style.opacity = '1';
  }
  if (cursor) cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px) scale(.6)`;
});

// Spotlight follow
const spotlight = document.querySelector('.spotlight');
window.addEventListener('pointermove', (e) => {
  if (spotlight) {
    spotlight.style.setProperty('--spot-x', `${e.clientX}px`);
    spotlight.style.setProperty('--spot-y', `${e.clientY}px`);
  }
});

// Virtual dog with simple state machine
const pet = document.getElementById('pet');
const dogRoot = pet ? pet.querySelector('.dog-root') : null;
const dogTail = pet ? pet.querySelector('.tail') : null;
const dogHead = pet ? pet.querySelector('.head') : null;
const blinkL = pet ? pet.querySelector('.blink.left') : null;
const blinkR = pet ? pet.querySelector('.blink.right') : null;
const eyeL = pet ? pet.querySelector('.eye.left') : null;
const eyeR = pet ? pet.querySelector('.eye.right') : null;
const collar = pet ? pet.querySelector('.collar') : null;
const tag = pet ? pet.querySelector('.tag') : null;
const legBack = pet ? pet.querySelector('.leg.back') : null;
const legFront = pet ? pet.querySelector('.leg.front') : null;

let petX = window.innerWidth * 0.5;
let petY = window.innerHeight * 0.65;
let petTX = petX;
let petTY = petY;
let lastMove = Date.now();
let state = 'idle'; // idle | walk | sleep | happy

function setPet(x, y) {
  if (!pet) return;
  pet.style.left = `${x}px`;
  pet.style.top = `${y}px`;
}

function faceTowards(x, y) {
  if (!dogRoot) return;
  const dx = x - petX;
  const angle = Math.atan2(0, dx) * 180 / Math.PI; // left/right only
  const flip = dx < 0 ? -1 : 1;
  dogRoot.style.transform = `scaleX(${flip})`;
}

window.addEventListener('pointermove', (e) => {
  lastMove = Date.now();
  petTX = e.clientX;
  petTY = e.clientY;
  petX = petTX; // snap for precision
  petY = petTY;
  setPet(petX, petY);
  state = 'walk';
  faceTowards(e.clientX, e.clientY);
  // Eye tracking
  if (eyeL && eyeR) {
    const ex = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
    const ey = (e.clientY / window.innerHeight - 0.5) * 2;
    const dx = Math.max(-1, Math.min(1, ex)) * 1.1;
    const dy = Math.max(-1, Math.min(1, ey)) * 1.1;
    eyeL.setAttribute('cx', String(11 + dx));
    eyeL.setAttribute('cy', String(12 + dy));
    eyeR.setAttribute('cx', String(24 + dx));
    eyeR.setAttribute('cy', String(12 + dy));
  }
  // Paw trail
  const trail = document.getElementById('paw-trails');
  if (trail) {
    const dot = document.createElement('div');
    dot.className = 'paw';
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
    trail.appendChild(dot);
    requestAnimationFrame(() => { dot.classList.add('fade'); });
    setTimeout(() => { dot.remove(); }, 650);
  }
});

if (pet) setPet(petX, petY);

// Blinking
function scheduleBlink() {
  if (!blinkL || !blinkR) return;
  const delay = 1200 + Math.random() * 2500;
  setTimeout(() => {
    blinkL.setAttribute('height', '6');
    blinkR.setAttribute('height', '6');
    setTimeout(() => {
      blinkL.setAttribute('height', '0.1');
      blinkR.setAttribute('height', '0.1');
      scheduleBlink();
    }, 120);
  }, delay);
}
scheduleBlink();

// Tail wag and gait using GSAP if available
function animateDog() {
  if (!window.gsap || prefersReduced) return;
  const { gsap } = window;
  if (dogTail) gsap.to(dogTail, { rotation: 18, transformOrigin: '0 0', yoyo: true, repeat: -1, duration: .25, ease: 'sine.inOut' });
  // Collar hue shift
  if (collar) gsap.to(collar, { duration: 6, repeat: -1, ease: 'none', onUpdate: function() {
    const t = (Date.now() % 6000) / 6000;
    const hue = Math.floor(t * 360);
    collar.setAttribute('fill', `hsl(${hue} 100% 65%)`);
  }});
  // Ear twitches
  const earL = pet.querySelector('.ear.left');
  const earR = pet.querySelector('.ear.right');
  if (earL && earR) {
    gsap.to(earL, { rotation: -8, yoyo: true, repeat: -1, duration: 2.2, ease: 'sine.inOut' });
    gsap.to(earR, { rotation: 8, yoyo: true, repeat: -1, duration: 2.7, ease: 'sine.inOut' });
  }
}
animateDog();

function petLoop() {
  const idleTooLong = Date.now() - lastMove > 2200;
  if (idleTooLong && state !== 'sleep') {
    state = 'idle';
  }

  if (state === 'idle') {
    // No drift in cursor mode
  }

  // Approach target (snappier for cursor behavior)
  const speed = state === 'walk' ? 1 : 0.3;
  petX += (petTX - petX) * speed;
  petY += (petTY - petY) * speed;
  setPet(petX, petY);

  // Gait swing when walking
  if (window.gsap && state === 'walk' && !prefersReduced) {
    const { gsap } = window;
    if (!legBack._walkingTween) {
      legBack._walkingTween = gsap.to(legBack, { rotation: 10, yoyo: true, repeat: -1, duration: .25, ease: 'sine.inOut' });
    }
    if (!legFront._walkingTween) {
      legFront._walkingTween = gsap.to(legFront, { rotation: -10, yoyo: true, repeat: -1, duration: .25, ease: 'sine.inOut' });
    }
  } else {
    if (window.gsap) {
      const { gsap } = window;
      gsap.to([legBack, legFront], { rotation: 0, duration: .3 });
    }
  }

  requestAnimationFrame(petLoop);
}
petLoop();

// Click interaction: happy wag burst
if (pet) {
  pet.addEventListener('click', () => {
    if (!window.gsap || prefersReduced) return;
    const { gsap } = window;
    state = 'happy';
    if (dogTail) gsap.fromTo(dogTail, { rotation: -22 }, { rotation: 22, repeat: 6, yoyo: true, duration: .12, ease: 'sine.inOut', onComplete: () => { state = 'idle'; } });
    // Jump
    gsap.fromTo(pet, { y: -6 }, { y: 0, duration: .35, ease: 'power2.out' });
  });
}

// Cursor mode: hide system cursor and our old dot, use pet as pointer
document.body.classList.add('hide-cursor', 'cursor-pet');

// Greeting bubble on first load
const bubble = pet ? pet.querySelector('.pet-bubble') : null;
if (bubble) {
  setTimeout(() => { bubble.classList.add('show'); }, 400);
  setTimeout(() => { bubble.classList.remove('show'); }, 4200);
}

// Three.js particle background
(function initThree() {
  if (prefersReduced || !window.THREE) return;
  const canvas = document.getElementById('webgl');
  if (!canvas) return;
  const THREE = window.THREE;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 60;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const count = 800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 200;
    positions[i + 1] = (Math.random() - 0.5) * 120;
    positions[i + 2] = (Math.random() - 0.5) * 200;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x7c5cff, size: 1.6, sizeAttenuation: true, transparent: true, opacity: 0.6 });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  function animate() {
    points.rotation.y += 0.0008;
    points.rotation.x += 0.0004;
    camera.position.x += (mouseX * 10 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 6 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // Theme-reactive color
  const root = document.documentElement;
  const observer = new MutationObserver(() => {
    const theme = root.getAttribute('data-active-theme') || 'violet';
    const colors = { teal: 0x00d4ff, rose: 0xff6b9e, violet: 0x7c5cff };
    material.color.setHex(colors[theme] || 0x7c5cff);
  });
  observer.observe(root, { attributes: true, attributeFilter: ['data-active-theme'] });
})();

// Subtle 3D section tilt on scroll
(function initTilt() {
  if (prefersReduced || !window.gsap) return;
  const { gsap } = window;
  document.querySelectorAll('.tiltable').forEach((sec) => {
    gsap.fromTo(sec, { rotateX: 4, rotateY: -3, transformPerspective: 800 }, {
      rotateX: 0, rotateY: 0, ease: 'power3.out', duration: 1.2,
      scrollTrigger: window.ScrollTrigger ? { trigger: sec, start: 'top 80%' } : undefined
    });
  });
})();

// Performance guard: pause WebGL when tab hidden
document.addEventListener('visibilitychange', () => {
  const canvas = document.getElementById('webgl');
  if (!canvas) return;
  canvas.style.opacity = document.hidden ? '0' : '1';
});

function enableMagnet(selector = '.magnet', strength = 0.25, radius = 120) {
  const items = document.querySelectorAll(selector);
  items.forEach((el) => {
    const bounds = () => el.getBoundingClientRect();
    let raf = null;
    function onMove(e) {
      const b = bounds();
      const centerX = b.left + b.width / 2;
      const centerY = b.top + b.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const mx = dx * strength;
        const my = dy * strength;
        if (!raf) raf = requestAnimationFrame(() => {
          el.style.transform = `translate(${mx}px, ${my}px)`;
          raf = null;
        });
      } else if (!raf) {
        raf = requestAnimationFrame(() => {
          el.style.transform = 'translate(0,0)';
          raf = null;
        });
      }
    }
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', () => { el.style.transform = 'translate(0,0)'; });
  });
}

enableMagnet();

// Floating blob follows pointer subtly
const blob = document.querySelector('.blob');
let blobX = window.innerWidth * 0.6;
let blobY = window.innerHeight * 0.3;
let targetX = blobX;
let targetY = blobY;
window.addEventListener('pointermove', (e) => {
  targetX = e.clientX * 0.9;
  targetY = e.clientY * 0.7;
});
function tick() {
  blobX += (targetX - blobX) * 0.06;
  blobY += (targetY - blobY) * 0.06;
  if (blob) blob.style.transform = `translate3d(${blobX - 300}px, ${blobY - 300}px, 0)`;
  requestAnimationFrame(tick);
}
tick();

// GSAP animations
if (!prefersReduced && window.gsap) {
  const { gsap } = window;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  gsap.set('.split', { display: 'inline-block' });
  gsap.from('.title .split', {
    yPercent: 120,
    rotate: 8,
    opacity: 0,
    ease: 'expo.out',
    duration: 1.1,
    stagger: 0.08,
    delay: .1
  });
  gsap.from('.subtitle', { y: 20, opacity: 0, duration: .8, delay: .2 });
  gsap.from('.cta-row .btn', { y: 16, opacity: 0, duration: .8, stagger: .08, delay: .3 });

  document.querySelectorAll('.reveal').forEach((el) => {
    const anim = { y: 0, opacity: 1, duration: .9, ease: 'power3.out' };
    if (window.ScrollTrigger) {
      anim.scrollTrigger = { trigger: el, start: 'top 85%' };
      gsap.fromTo(el, { y: 30, opacity: 0 }, anim);
    } else {
      gsap.fromTo(el, { y: 30, opacity: 0 }, anim);
    }
  });

  // 3D tilt on project cards
  document.querySelectorAll('.projects .card').forEach((card) => {
    const bounds = () => card.getBoundingClientRect();
    function onMove(e) {
      const b = bounds();
      const px = (e.clientX - b.left) / b.width - 0.5; // -0.5..0.5
      const py = (e.clientY - b.top) / b.height - 0.5;
      const tiltX = (+py) * 10; // rotateX
      const tiltY = (-px) * 10; // rotateY
      gsap.to(card, { rotateX: tiltX, rotateY: tiltY, duration: 0.3, transformPerspective: 700, ease: 'power2.out' });
    }
    function onLeave() {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power3.out' });
    }
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
  });

  // Page transition reveal
  const transition = document.getElementById('transition');
  if (transition) {
    // Keep overlay permanently off-screen to avoid covering content
    transition.style.transform = 'translateY(-100%)';
  }

  // Hero parallax layers
  const layers = document.querySelectorAll('.hero-layers .layer');
  window.addEventListener('pointermove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    layers.forEach((layer) => {
      const depth = parseFloat(layer.getAttribute('data-depth')) || 0.2;
      gsap.to(layer, { x: dx * 40 * depth, y: dy * 40 * depth, duration: .6, ease: 'power3.out' });
    });
  });

  // Section-based theme shifts via CSS var
  if (window.ScrollTrigger) {
    document.querySelectorAll('section[data-theme]').forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 60%',
        onEnter: () => document.documentElement.setAttribute('data-active-theme', section.getAttribute('data-theme')),
        onEnterBack: () => document.documentElement.setAttribute('data-active-theme', section.getAttribute('data-theme'))
      });
    });
  }

  // Active nav link
  const navLinks = document.querySelectorAll('.nav a[href^="#"]');
  if (window.ScrollTrigger) {
    navLinks.forEach((link) => {
      const id = link.getAttribute('href');
      const target = document.querySelector(id);
      if (!target) return;
      ScrollTrigger.create({
        trigger: target,
        start: 'top 40%',
        end: 'bottom 40%',
        onToggle: (self) => {
          if (self.isActive) {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
          }
        }
      });
    });
  }

  // Scroll progress bar
  const progress = document.getElementById('progress');
  if (window.ScrollTrigger && progress) {
    ScrollTrigger.create({
      start: 0, end: document.body.scrollHeight - window.innerHeight,
      onUpdate: (self) => {
        const p = Math.round(self.progress * 100);
        progress.style.width = `${p}%`;
      }
    });
  }

  // Project grid subtle parallax
  if (window.ScrollTrigger) {
    document.querySelectorAll('.projects .card img').forEach((img) => {
      gsap.to(img, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }
}

// Smooth anchor scroll
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  });
});

