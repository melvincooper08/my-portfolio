let score = 0;

// Function to animate coin
function animateCoin() {
    const coin = document.getElementById('coin');
    const jumpLetter = document.querySelector('.jump-letter');
    const scoreCounter = document.querySelector('.score-counter');
    
    // Get position of the jumping letter
    const letterRect = jumpLetter.getBoundingClientRect();
    
    // Position coin above the letter
    coin.style.left = letterRect.left + letterRect.width / 2 - 37 + 'px';
    coin.style.top = letterRect.top - 60 + 'px';
    coin.style.display = 'block';
    coin.style.opacity = '1';
    coin.style.transform = 'scale(1) rotateY(0deg)';
    
    // Add spinning class for animation
    coin.classList.add('spinning');
    
    // Get score counter position
    const scoreRect = scoreCounter.getBoundingClientRect();
    
    // After spinning for a bit, fly to score counter
    setTimeout(() => {
        coin.classList.remove('spinning');
        coin.style.left = scoreRect.left + 20 + 'px';
        coin.style.top = scoreRect.top + 'px';
        coin.style.transform = 'scale(0.5) rotateY(720deg)';
        coin.style.opacity = '0';
        
        // Update score
        setTimeout(() => {
            score++;
            document.querySelector('.score-value').textContent = score;
            coin.style.display = 'none';
            coin.style.transform = 'scale(1) rotateY(0deg)';
        }, 500);
    }, 600); // Spin for 600ms before flying
}

// Add click event to the jump letter
const jumpLetter = document.querySelector('.jump-letter');
jumpLetter.addEventListener('click', () => {
    // Add jumping class
    jumpLetter.classList.add('jumping');
    
    // Animate coin
    animateCoin();
    
    // Remove jumping class after animation completes
    setTimeout(() => {
        jumpLetter.classList.remove('jumping');
    }, 400);
});

// Background Animation - Swirling Dotted Lines
const canvas = document.getElementById('background-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const particleCount = 100;
const connectionDistance = 100;
const flowScale = 0.005;
const speed = 0.5;

// Resize canvas
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

// Particle class
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = 0;
        this.vy = 0;
        this.size = Math.random() * 2 + 1;
        this.history = [];
        this.maxLength = 50; // Length of the dotted trail
        this.timer = Math.random() * 100;
    }

    update() {
        this.timer++;
        
        // Simple flow field using sine/cosine based on position
        const angle = (Math.cos(this.x * flowScale) + Math.sin(this.y * flowScale)) * Math.PI * 2;
        
        // Add some swirling motion
        this.vx += Math.cos(angle) * 0.8;
        this.vy += Math.sin(angle) * 0.1;
        
        // Limit speed
        const vel = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (vel > speed) {
            this.vx = (this.vx / vel) * speed;
            this.vy = (this.vy / vel) * speed;
        }
        
        this.x += this.vx;
        this.y += this.vy;

        // Wrap around screen
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        // Store history for trail
        this.history.push({x: this.x, y: this.y});
        if (this.history.length > this.maxLength) {
            this.history.shift();
        }
    }

    draw() {
        // Draw the head
        ctx.fillStyle = '#2a2520'; // Dark beige color
        
        // Draw dotted trail
        for (let i = 0; i < this.history.length; i++) {
            if (i % 3 === 0) { // Draw every 3rd point to make it dotted
                const point = this.history[i];
                const opacity = i / this.history.length; // Fade out tail
                ctx.globalAlpha = opacity * 0.5;
                ctx.beginPath();
                ctx.arc(point.x, point.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
    }
}

// Initialize particles
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, width, height);
    
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    requestAnimationFrame(animate);
}

animate();
