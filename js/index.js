// ===== Score Counter and Coin Animation =====
let score = 0;
let coinClickEnabled = true;

function animateCoin() {
  if (!coinClickEnabled) return;

  const coin = document.getElementById("coin");
  const jumpLetter = document.querySelector(".jump-letter");
  const scoreCounter = document.querySelector(".score-counter");

  // Get position of the jumping letter
  const letterRect = jumpLetter.getBoundingClientRect();

  // Position coin above the letter
  coin.style.left = letterRect.left + letterRect.width / 2 - 37 + "px";
  coin.style.top = letterRect.top - 60 + "px";
  coin.style.display = "block";
  coin.style.opacity = "1";
  coin.style.transform = "scale(1) rotateY(0deg)";

  // Add spinning class for animation
  coin.classList.add("spinning");

  // Get score counter position
  const scoreRect = scoreCounter.getBoundingClientRect();

  // After spinning for a bit, fly to score counter
  setTimeout(() => {
    coin.classList.remove("spinning");
    coin.style.left = scoreRect.left + 20 + "px";
    coin.style.top = scoreRect.top + "px";
    coin.style.transform = "scale(0.5) rotateY(720deg)";
    coin.style.opacity = "0";

    // Update score
    setTimeout(() => {
      score++;
      document.querySelector(".score-value").textContent = score;
      coin.style.display = "none";
      coin.style.transform = "scale(1) rotateY(0deg)";
    }, 500);
  }, 600);
}

// Add click event to the jump letter
const jumpLetter = document.querySelector(".jump-letter");
if (jumpLetter) {
  jumpLetter.addEventListener("click", () => {
    if (!coinClickEnabled) return;

    // Add jumping class
    jumpLetter.classList.add("jumping");

    // Animate coin
    animateCoin();

    // Remove jumping class after animation completes
    setTimeout(() => {
      jumpLetter.classList.remove("jumping");
    }, 400);
  });
}

// ===== Carousel and Scroll Handling =====
const carousel = document.getElementById("carousel");
const mainTitle = document.getElementById("main-title");
const navOptions = document.getElementById("nav-options");
const sections = document.querySelectorAll(".carousel-section");
const navItems = document.querySelectorAll(".nav-item");

// Convert vertical scroll to horizontal with better responsiveness
carousel.addEventListener("wheel", (e) => {
  const scrollAmount = e.deltaY;
  e.preventDefault(); 
  
  carousel.scrollBy({
    left: scrollAmount,
    behavior: 'smooth'
  });
});

// Handle scroll events for title transition and nav positioning
carousel.addEventListener("scroll", () => {
  const scrollLeft = carousel.scrollLeft;
  const sectionWidth = window.innerWidth;

  // Calculate scroll progress (0 to 1) for the first section
  const scrollProgress = Math.min(scrollLeft / (sectionWidth * 0.3), 1);

  // Title minimization and nav positioning
  if (scrollProgress > 0.1) {
    mainTitle.classList.add("minimized");
    navOptions.classList.add("top-center");
    coinClickEnabled = false;
  } else {
    mainTitle.classList.remove("minimized");
    navOptions.classList.remove("top-center");
    coinClickEnabled = true;
  }

  // Detect active section
  const currentSectionIndex = Math.round(scrollLeft / sectionWidth);

  // Update active states
  sections.forEach((section, index) => {
    if (index === currentSectionIndex) {
      section.classList.add("active");
    } else {
      section.classList.remove("active");
    }
  });

  // Update nav item active state
  navItems.forEach((item, index) => {
    if (index === currentSectionIndex) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });
});

// Navigation click handlers
navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    const targetId = item.getAttribute("data-section");
    const targetSection = document.getElementById(targetId);

    if (targetSection) {
      targetSection.scrollIntoView({ behavior: "smooth" });
    }
  });
});

// Initialize first section as active
if (sections.length > 0) {
  sections[0].classList.add("active");
}

// ===== Keyboard Navigation =====
document.addEventListener("keydown", (e) => {
  const sectionWidth = window.innerWidth;

  if (e.key === "ArrowRight") {
    carousel.scrollBy({ left: sectionWidth, behavior: "smooth" });
  } else if (e.key === "ArrowLeft") {
    carousel.scrollBy({ left: -sectionWidth, behavior: "smooth" });
  }
});

// ===== Touch/Trackpad Support =====
let startX = 0;
let scrollLeftStart = 0;
let isDragging = false;

carousel.addEventListener("mousedown", (e) => {
  isDragging = true;
  startX = e.pageX - carousel.offsetLeft;
  scrollLeftStart = carousel.scrollLeft;
  carousel.style.cursor = "grabbing";
});

carousel.addEventListener("mouseleave", () => {
  isDragging = false;
  carousel.style.cursor = "default";
});

carousel.addEventListener("mouseup", () => {
  isDragging = false;
  carousel.style.cursor = "default";

  // Snap to nearest section
  const sectionWidth = window.innerWidth;
  const nearestSection = Math.round(carousel.scrollLeft / sectionWidth);
  carousel.scrollTo({
    left: nearestSection * sectionWidth,
    behavior: "smooth",
  });
});

carousel.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const x = e.pageX - carousel.offsetLeft;
  const walk = (x - startX) * 1.5;
  carousel.scrollLeft = scrollLeftStart - walk;
});

// Improved snap behavior - only snap after scrolling has truly stopped
let scrollTimeout;
let lastScrollLeft = 0;
let scrollVelocity = 0;

carousel.addEventListener("scroll", () => {
  // Calculate scroll velocity
  scrollVelocity = Math.abs(carousel.scrollLeft - lastScrollLeft);
  lastScrollLeft = carousel.scrollLeft;
  
  clearTimeout(scrollTimeout);
  
  // Wait longer before snapping, and only if velocity is very low
  scrollTimeout = setTimeout(() => {
    const sectionWidth = window.innerWidth;
    const currentScroll = carousel.scrollLeft;
    const nearestSection = Math.round(currentScroll / sectionWidth);
    const targetScroll = nearestSection * sectionWidth;
    
    // Only snap if we're not already perfectly aligned
    if (Math.abs(currentScroll - targetScroll) > 5) {
      carousel.scrollTo({
        left: targetScroll,
        behavior: "smooth",
      });
    }
  }, 300); // Longer delay to allow natural scrolling to complete
});