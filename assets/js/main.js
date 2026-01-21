// ========================================
// Kopim Flora - Main JavaScript
// ========================================

// Global State
let slideIndex = 0;
let slides;
let slideInterval;

const galleryState = {
    flower: { currentPage: 1, images: [], itemsPerPage: 6 },
    landscape: { currentPage: 1, images: [], itemsPerPage: 6 }
};

// ========================================
// Loading Screen
// ========================================
function initLoadingScreen() {
    const loadingScreen = document.querySelector('.loading-screen');
    if (!loadingScreen) return;

    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            document.body.style.overflow = '';
        }, 800);
    });

    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        document.body.style.overflow = '';
    }, 3000);
}

// ========================================
// Load Images from JSON
// ========================================
async function loadImageData() {
    try {
        const response = await fetch('assets/data/images.json');
        const data = await response.json();

        galleryState.flower.images = data.flower.map(src => ({ src, alt: 'Kopim Flora' }));
        galleryState.landscape.images = data.landscape.map(src => ({ src, alt: 'Kopim Flora' }));

        return {
            slideshow: data.slideshow.map(src => ({ src, alt: 'Kopim Flora' })),
            flower: galleryState.flower.images,
            landscape: galleryState.landscape.images
        };
    } catch (error) {
        console.error('Error loading images:', error);
        return null;
    }
}

// ========================================
// Slideshow
// ========================================
function buildSlideshow(slideshowImages) {
    const container = document.querySelector('.slideshow-container');
    if (!container || !slideshowImages || slideshowImages.length === 0) return;

    container.innerHTML = '';

    slideshowImages.forEach((image, index) => {
        const slideDiv = document.createElement('div');
        slideDiv.className = 'slide';

        const img = document.createElement('img');
        img.src = image.src;
        img.alt = image.alt || 'Kopim Flora';

        if (index === 0) {
            img.loading = 'eager';
            img.fetchPriority = 'high';
        } else {
            img.loading = 'lazy';
        }

        img.onload = () => {
            img.classList.add('loaded');
        };

        slideDiv.appendChild(img);
        container.appendChild(slideDiv);
    });
}

function initSlideshow() {
    slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    slides[0].classList.add('active');
    if (slides.length > 1) {
        slideInterval = setInterval(nextSlide, 6000);
    }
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

// ========================================
// Gallery
// ========================================
function buildGalleryPage(galleryType) {
    const state = galleryState[galleryType];
    const container = document.getElementById(`${galleryType}-gallery`);
    if (!container) return;

    container.innerHTML = '';

    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = Math.min(startIndex + state.itemsPerPage, state.images.length);
    const pageImages = state.images.slice(startIndex, endIndex);

    pageImages.forEach((image, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'gallery-item';

        const spinner = document.createElement('div');
        spinner.className = 'spinner';
        itemDiv.appendChild(spinner);

        const img = document.createElement('img');
        img.src = image.src;
        img.alt = image.alt || 'Kopim Flora Design';
        img.loading = 'lazy';

        img.onload = () => {
            img.classList.add('loaded');
            spinner.style.display = 'none';
        };

        itemDiv.appendChild(img);
        container.appendChild(itemDiv);

        setTimeout(() => {
            itemDiv.classList.add('visible');
        }, index * 100);
    });

    updatePagination(galleryType);
}

function updatePagination(galleryType) {
    const state = galleryState[galleryType];
    const totalPages = Math.ceil(state.images.length / state.itemsPerPage);

    const prevBtn = document.getElementById(`${galleryType}-prev`);
    const nextBtn = document.getElementById(`${galleryType}-next`);
    const pageInfo = document.getElementById(`${galleryType}-page-info`);

    if (prevBtn) prevBtn.disabled = state.currentPage === 1;
    if (nextBtn) nextBtn.disabled = state.currentPage === totalPages || totalPages === 0;
    if (pageInfo) pageInfo.textContent = `${state.currentPage} / ${Math.max(totalPages, 1)}`;

    const pagination = document.getElementById(`${galleryType}-pagination`);
    if (pagination) {
        pagination.style.display = totalPages <= 1 ? 'none' : 'flex';
    }
}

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

function scrollToGallery(galleryType) {
    const section = document.getElementById(galleryType);
    if (section) {
        const navHeight = document.querySelector('.main-nav')?.offsetHeight || 0;
        const targetPosition = section.offsetTop - navHeight;
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

// ========================================
// Scroll Animations
// ========================================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.gallery-section h2, .section-description').forEach(el => {
        observer.observe(el);
    });

    document.querySelectorAll('.contact-item, .contact-logo').forEach((el, index) => {
        el.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(el);
    });

    document.querySelectorAll('.gallery-item').forEach((item, index) => {
        item.style.transitionDelay = `${(index % 6) * 0.1}s`;
        observer.observe(item);
    });
}

// ========================================
// Navigation
// ========================================
function initNavigation() {
    const nav = document.querySelector('.main-nav');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.gallery-section, .contact-section');

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        if (currentScroll > 100) {
            nav?.classList.add('scrolled');
        } else {
            nav?.classList.remove('scrolled');
        }
    });

    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;

            if (window.scrollY >= (sectionTop - 250)) {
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

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const navHeight = nav?.offsetHeight || 0;
                const targetPosition = targetSection.offsetTop - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ========================================
// Visibility Change Handler
// ========================================
function handleVisibilityChange() {
    if (document.hidden) {
        clearInterval(slideInterval);
    } else {
        if (slides && slides.length > 1) {
            slideInterval = setInterval(nextSlide, 6000);
        }
    }
}

// ========================================
// Initialize Everything
// ========================================
document.addEventListener('DOMContentLoaded', async () => {
    document.body.style.overflow = 'hidden';

    initLoadingScreen();

    const imageData = await loadImageData();

    if (imageData) {
        buildSlideshow(imageData.slideshow);

        if (imageData.flower.length > 0) {
            buildGalleryPage('flower');
            setupPagination('flower');
        }

        if (imageData.landscape.length > 0) {
            buildGalleryPage('landscape');
            setupPagination('landscape');
        }
    }

    initSlideshow();
    initNavigation();

    setTimeout(() => {
        initScrollAnimations();
    }, 100);

    document.addEventListener('visibilitychange', handleVisibilityChange);
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (!slides || slides.length <= 1) return;

    if (e.key === 'ArrowLeft') {
        prevSlide();
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 6000);
    } else if (e.key === 'ArrowRight') {
        nextSlide();
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 6000);
    }
});
