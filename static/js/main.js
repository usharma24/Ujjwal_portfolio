/* main.js - Interactive Particles, Stats Counter, and 3D Tilt Animations */

document.addEventListener('DOMContentLoaded', () => {
  initParticleCanvas();
  initMobileNavbar();
  initStatsCounter();
  initProjectAccordions();
  init3dTiltEffect();
  initSkillProgressAnimation();
  initBackToTop();
});

/* ====================================================
   PARTICLE CANVAS BACKDROP
   ==================================================== */
function initParticleCanvas() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let particlesArray = [];
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  
  const mouse = {
    x: null,
    y: null,
    radius: 120
  };
  
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  
  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });
  
  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    createParticles();
  });
  
  class Particle {
    constructor(x, y, directionX, directionY, size, color) {
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
    
    update() {
      // Bounce off borders
      if (this.x > w || this.x < 0) this.directionX = -this.directionX;
      if (this.y > h || this.y < 0) this.directionY = -this.directionY;
      
      this.x += this.directionX;
      this.y += this.directionY;
      
      // Mouse interaction (push away slightly)
      if (mouse.x !== null && mouse.y !== null) {
        let dx = this.x - mouse.x;
        let dy = this.y - mouse.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.x += Math.cos(angle) * force * 2;
          this.y += Math.sin(angle) * force * 2;
        }
      }
      
      this.draw();
    }
  }
  
  function createParticles() {
    particlesArray = [];
    // Scaling particle count based on window size to optimize performance
    const numberOfParticles = Math.min(100, Math.floor((w * h) / 15000));
    
    for (let i = 0; i < numberOfParticles; i++) {
      const size = Math.random() * 2 + 0.5;
      const x = Math.random() * (w - size * 2) + size;
      const y = Math.random() * (h - size * 2) + size;
      const directionX = (Math.random() * 0.4) - 0.2;
      const directionY = (Math.random() * 0.4) - 0.2;
      const color = Math.random() > 0.35 ? '#00ffcc' : '#0070f3';
      
      particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
  }
  
  function animateParticles() {
    ctx.clearRect(0, 0, w, h);
    
    // Ambient dark star glow backdrop
    ctx.fillStyle = 'rgba(3, 7, 18, 0.9)';
    
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
    }
    connectParticles();
    requestAnimationFrame(animateParticles);
  }
  
  function connectParticles() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 90) {
          opacityValue = 1 - (distance / 90);
          ctx.strokeStyle = `rgba(0, 255, 204, ${opacityValue * 0.12})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }
    }
  }
  
  createParticles();
  animateParticles();
}

/* ====================================================
   MOBILE RESPONSIVE NAVIGATION
   ==================================================== */
function initMobileNavbar() {
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  if (!hamburger || !navMenu) return;
  
  function toggleMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    
    if (navMenu.classList.contains('active')) {
      document.body.style.overflow = 'hidden'; // Prevent body scroll
    } else {
      document.body.style.overflow = '';
    }
  }
  
  hamburger.addEventListener('click', toggleMenu);
  
  // Close menu when clicking links
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        toggleMenu();
      }
    });
  });
  
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active') && 
        !navMenu.contains(e.target) && 
        !hamburger.contains(e.target)) {
      toggleMenu();
    }
  });
  
  // Active page indicator link highlight
  const sections = document.querySelectorAll('section, header');
  const navItems = document.querySelectorAll('.nav-link');
  
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });
    
    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href').slice(1) === current) {
        item.classList.add('active');
      }
    });
  });
}

/* ====================================================
   STATISTICS COUNTER ANIMATION
   ==================================================== */
function initStatsCounter() {
  const stats = document.querySelectorAll('.stat-number');
  
  const animateCount = (element) => {
    const target = parseFloat(element.getAttribute('data-target'));
    const isFloat = element.getAttribute('data-float') === 'true';
    let current = 0;
    const duration = 1500; // Animation timing ms
    const startTime = performance.now();
    
    const updateVal = (timestamp) => {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad formula
      const easeVal = progress * (2 - progress);
      current = easeVal * target;
      
      if (isFloat) {
        element.textContent = current.toFixed(2);
      } else {
        element.textContent = Math.floor(current) + (element.getAttribute('data-plus') === 'true' ? '+' : '');
      }
      
      if (progress < 1) {
        requestAnimationFrame(updateVal);
      } else {
        if (isFloat) {
          element.textContent = target.toFixed(2);
        } else {
          element.textContent = target + (element.getAttribute('data-plus') === 'true' ? '+' : '');
        }
      }
    };
    
    requestAnimationFrame(updateVal);
  };
  
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        obs.unobserve(entry.target); // Trigger animation once
      }
    });
  }, { threshold: 0.5 });
  
  stats.forEach(stat => observer.observe(stat));
}

/* ====================================================
   PROJECT ACCORDIONS
   ==================================================== */
function initProjectAccordions() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  
  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const accordion = trigger.parentElement;
      accordion.classList.toggle('active');
    });
  });
}

/* ====================================================
   3D TILT EFFECT FOR PROJECT CARDS
   ==================================================== */
function init3dTiltEffect() {
  const cards = document.querySelectorAll('.project-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x coordinate inside the element
      const y = e.clientY - rect.top;  // y coordinate inside the element
      
      const width = rect.width;
      const height = rect.height;
      
      // Map x/y coordinate to range -1 to 1
      const xPercent = (x / width) * 2 - 1;
      const yPercent = (y / height) * 2 - 1;
      
      const tiltX = (yPercent * 8).toFixed(2);  // Maximum angle of 8 degrees
      const tiltY = -(xPercent * 8).toFixed(2);
      
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* ====================================================
   SKILL PROGRESS FILL ANIMATION
   ==================================================== */
function initSkillProgressAnimation() {
  const progressBars = document.querySelectorAll('.skill-progress-bar');
  
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const targetPercent = bar.getAttribute('data-percent');
        bar.style.width = targetPercent + '%';
        obs.unobserve(bar);
      }
    });
  }, { threshold: 0.2 });
  
  progressBars.forEach(bar => observer.observe(bar));
}

/* ====================================================
   BACK TO TOP FLOATING BUTTON
   ==================================================== */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });
}
