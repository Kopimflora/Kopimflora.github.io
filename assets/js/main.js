// Global variables
let slideIndex = 0;
let slides;
let slideInterval;

// Gallery pagination state
const galleryState = {
    flower: { currentPage: 1, images: [], itemsPerPage: 6 },
    landscape: { currentPage: 1, images: [], itemsPerPage: 6 }
};

// Auto-scan images from folders
async function scanFolder(folderPath, extensions = ['jpg', 'jpeg', 'png', 'gif']) {
    const images = [];
    let index = 1;
    let consecutiveFailures = 0;
    const maxFailures = 5; // Stop after 5 consecutive failures

    while (consecutiveFailures < maxFailures) {
        let found = false;

        for (const ext of extensions) {
            const imagePath = `${folderPath}/${index}.${ext}`;

            try {
                const response = await fetch(imagePath, { method: 'HEAD' });
                if (response.ok) {
                    images.push({
                        src: imagePath,
                        alt: `Image ${index}`
                    });
                    found = true;
                    consecutiveFailures = 0;
                    break;
                }
            } catch (error) {
                // Image doesn't exist, continue
            }
        }

        if (!found) {
            consecutiveFailures++;
        }

        index++;
    }

    return images;
}

// Scan all gallery folders
async function scanAllGalleries() {
    try {
        // Scan slideshow folder
        const slideshowImages = await scanFolder('assets/images/slideshow');

        // Scan flower gallery
        galleryState.flower.images = await scanFolder('assets/images/gallery/flower');

        // Scan landscape gallery
        galleryState.landscape.images = await scanFolder('assets/images/gallery/landscape');

        return {
            slideshow: slideshowImages.length > 0 ? slideshowImages : [
                { src: 'assets/images/slideshow/flower1.jpeg', alt: 'Kopim Flora' },
                { src: 'assets/images/slideshow/tag.jpg', alt: 'Kopim Flora Tag' }
            ],
            flower: galleryState.flower.images,
            landscape: galleryState.landscape.images
        };
    } catch (error) {
        console.error('Error scanning galleries:', error);
        return null;
    }
}

// Build slideshow from images
function buildSlideshow(slideshowImages) {
    const container = document.querySelector('.slideshow-container');
    if (!container || !slideshowImages || slideshowImages.length === 0) return;

    container.innerHTML = '';

    slideshowImages.forEach((image, index) => {
        const slideDiv = document.createElement('div');
        slideDiv.className = 'slide fade';

        const img = document.createElement('img');
        img.src = image.src;
        img.alt = image.alt || 'Kopim Flora';
        // Preload first image, lazy load others
        if (index > 0) {
            img.loading = 'lazy';
        }

        slideDiv.appendChild(img);
        container.appendChild(slideDiv);
    });
}

// Build gallery page
function buildGalleryPage(galleryType) {
    const state = galleryState[galleryType];
    const container = document.getElementById(`${galleryType}-gallery`);
    if (!container) return;

    container.innerHTML = '';

    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = Math.min(startIndex + state.itemsPerPage, state.images.length);
    const pageImages = state.images.slice(startIndex, endIndex);

    pageImages.forEach((image) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'gallery-item';

        const img = document.createElement('img');
        img.src = image.src;
        img.alt = image.alt || 'Kopim Flora Design';
        img.loading = 'lazy';

        itemDiv.appendChild(img);
        container.appendChild(itemDiv);
    });

    updatePagination(galleryType);
}

// Update pagination controls
function updatePagination(galleryType) {
    const state = galleryState[galleryType];
    const totalPages = Math.ceil(state.images.length / state.itemsPerPage);

    const prevBtn = document.getElementById(`${galleryType}-prev`);
    const nextBtn = document.getElementById(`${galleryType}-next`);
    const pageInfo = document.getElementById(`${galleryType}-page-info`);

    if (prevBtn) prevBtn.disabled = state.currentPage === 1;
    if (nextBtn) nextBtn.disabled = state.currentPage === totalPages;
    if (pageInfo) pageInfo.textContent = `Page ${state.currentPage} of ${totalPages}`;

    // Hide pagination if only one page
    const pagination = document.getElementById(`${galleryType}-pagination`);
    if (pagination) {
        pagination.style.display = totalPages <= 1 ? 'none' : 'flex';
    }
}

// Setup pagination buttons
function setupPagination(galleryType) {
    const prevBtn = document.getElementById(`${galleryType}-prev`);
    const nextBtn = document.getElementById(`${galleryType}-next`);

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (galleryState[galleryType].currentPage > 1) {
                galleryState[galleryType].currentPage--;
                buildGalleryPage(galleryType);
                scrollToGallery(galleryType);
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(galleryState[galleryType].images.length / galleryState[galleryType].itemsPerPage);
            if (galleryState[galleryType].currentPage < totalPages) {
                galleryState[galleryType].currentPage++;
                buildGalleryPage(galleryType);
                scrollToGallery(galleryType);
            }
        });
    }
}

// Scroll to gallery section when changing pages
function scrollToGallery(galleryType) {
    const section = document.getElementById(galleryType);
    if (section) {
        const navHeight = document.querySelector('.main-nav').offsetHeight;
        const targetPosition = section.offsetTop - navHeight;
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

// Slideshow Functionality
function initSlideshow() {
    slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    slides[0].classList.add('active');
    slideInterval = setInterval(nextSlide, 5000);
}

function nextSlide() {
    if (!slides || slides.length === 0) return;
    slides[slideIndex].classList.remove('active');
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add('active');
}

function prevSlide() {
    if (!slides || slides.length === 0) return;
    slides[slideIndex].classList.remove('active');
    slideIndex = (slideIndex - 1 + slides.length) % slides.length;
    slides[slideIndex].classList.add('active');
}

// Navigation Active State
function updateActiveNav() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.gallery-section, .contact-section');

    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;

            if (window.scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// Smooth Scroll for Navigation Links
function initSmoothScroll() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const navHeight = document.querySelector('.main-nav').offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Scroll Indicator Click
function initScrollIndicator() {
    const scrollIndicator = document.querySelector('.scroll-indicator');

    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const firstSection = document.querySelector('.gallery-section');
            if (firstSection) {
                const navHeight = document.querySelector('.main-nav').offsetHeight;
                const targetPosition = firstSection.offsetTop - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    }
}

// Intersection Observer for Fade-in Animation
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(item);
    });
}

// Pause slideshow when user is not viewing the page
function handleVisibilityChange() {
    if (document.hidden) {
        clearInterval(slideInterval);
    } else {
        if (slides && slides.length > 0) {
            slideInterval = setInterval(nextSlide, 5000);
        }
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    // Scan and load images from folders
    const scannedImages = await scanAllGalleries();

    if (scannedImages) {
        // Build slideshow
        buildSlideshow(scannedImages.slideshow);

        // Build galleries
        if (scannedImages.flower.length > 0) {
            buildGalleryPage('flower');
            setupPagination('flower');
        }

        if (scannedImages.landscape.length > 0) {
            buildGalleryPage('landscape');
            setupPagination('landscape');
        }
    }

    // Initialize slideshow
    initSlideshow();

    // Initialize navigation and animations
    updateActiveNav();
    initSmoothScroll();

    // Wait a bit for DOM to fully render gallery items
    setTimeout(() => {
        initScrollAnimations();
    }, 100);

    // Pause/resume slideshow based on page visibility
    document.addEventListener('visibilitychange', handleVisibilityChange);
});

// Keyboard navigation for slideshow
document.addEventListener('keydown', (e) => {
    if (!slides || slides.length === 0) return;

    if (e.key === 'ArrowLeft') {
        prevSlide();
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 5000);
    } else if (e.key === 'ArrowRight') {
        nextSlide();
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 5000);
    }
});
