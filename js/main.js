
/* =========================================
   SHARED COMPONENTS
========================================= */

async function loadComponent(selector, filePath, basePath) {
    const container = document.querySelector(selector);

    if (!container) return;

    try {
        const response = await fetch(`${basePath}${filePath}`);

        if (!response.ok) {
            throw new Error(`Failed to load ${filePath}`);
        }

        container.innerHTML = await response.text();

        // Update internal links according to the current page location
        const links = container.querySelectorAll("a[href]");

        links.forEach(link => {
            const href = link.getAttribute("href");

            if (
                href &&
                !href.startsWith("#") &&
                !href.startsWith("http") &&
                !href.startsWith("mailto:") &&
                !href.startsWith("/")
            ) {
                link.setAttribute("href", `${basePath}${href}`);
            }
        });

    } catch (error) {
        console.error(error);
    }
}


/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    const basePath = document.body.dataset.basePath || "./";

    loadComponent("#header-placeholder", "components/header.html", basePath);
    loadComponent("#footer-placeholder", "components/footer.html", basePath);
});



/* =========================================
   GAMEPLAY GALLERY CAROUSEL
========================================= */

/* =========================================
   GAMEPLAY GALLERY CAROUSEL
========================================= */

function initGalleryCarousel() {
    const carousel = document.querySelector(".gallery-carousel");

    if (!carousel) return;

    const track = carousel.querySelector(".gallery-track");
    const images = track.querySelectorAll("img");
    const prevButton = carousel.querySelector(".gallery-prev");
    const nextButton = carousel.querySelector(".gallery-next");
    const indicatorsContainer = carousel.querySelector(".gallery-indicators");

    const lightbox = document.querySelector(".gallery-lightbox");

    let currentIndex = 0;

    if (!lightbox || images.length === 0) return;

    const lightboxViewport = lightbox.querySelector(".lightbox-image-viewport");
    const lightboxTrack = lightbox.querySelector(".lightbox-image-track");
    const lightboxClose = lightbox.querySelector(".lightbox-close");
    const lightboxPrev = lightbox.querySelector(".lightbox-prev");
    const lightboxNext = lightbox.querySelector(".lightbox-next");
    const lightboxIndicators = lightbox.querySelector(".lightbox-indicators");

    let isLightboxOpen = false;
    let lightboxPosition = 1;

    // Create fullscreen slides with cloned images
    const lastClone = images[images.length - 1].cloneNode();
    const firstClone = images[0].cloneNode();

    lightboxTrack.appendChild(lastClone);

    images.forEach(image => {
        lightboxTrack.appendChild(image.cloneNode());
    });

    lightboxTrack.appendChild(firstClone);

    // Create carousel indicators
    images.forEach((image, index) => {
        const indicator = document.createElement("button");

        indicator.type = "button";
        indicator.classList.add("gallery-indicator");
        indicator.setAttribute("aria-label", `Go to image ${index + 1}`);

        indicator.addEventListener("click", () => {
            showImage(index);
        });

        indicatorsContainer.appendChild(indicator);
    });

    // Create lightbox indicators
    images.forEach((image, index) => {
        const indicator = document.createElement("button");

        indicator.type = "button";
        indicator.classList.add("lightbox-indicator");
        indicator.setAttribute("aria-label", `Go to image ${index + 1}`);

        indicator.addEventListener("click", () => {
            showImage(index);
        });

        lightboxIndicators.appendChild(indicator);
    });

    const indicators = indicatorsContainer.querySelectorAll(".gallery-indicator");
    const fullscreenIndicators = lightboxIndicators.querySelectorAll(".lightbox-indicator");

    // Display the selected image
    function showImage(index, animate = true) {
        const previousIndex = currentIndex;

        currentIndex = (index + images.length) % images.length;

        // Update the small carousel
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        // Update carousel indicators
        indicators.forEach((indicator, i) => {
            indicator.classList.toggle("active", i === currentIndex);
        });

        // Update fullscreen indicators
        fullscreenIndicators.forEach((indicator, i) => {
            indicator.classList.toggle("active", i === currentIndex);
        });

        // Determine the fullscreen slide position
        if (previousIndex === images.length - 1 && currentIndex === 0 && index > previousIndex) {
            lightboxPosition = images.length + 1;
        } else if (previousIndex === 0 && currentIndex === images.length - 1 && index < previousIndex) {
            lightboxPosition = 0;
        } else {
            lightboxPosition = currentIndex + 1;
        }

        // Apply the fullscreen transition
        lightboxTrack.style.transition = animate ? "" : "none";
        lightboxTrack.style.transform = `translateX(-${lightboxPosition * 100}%)`;

        if (!animate) {
            lightboxTrack.offsetWidth;
            lightboxTrack.style.transition = "";
        }
    }

    // Reset the track position after reaching a cloned slide
    lightboxTrack.addEventListener("transitionend", () => {
        if (lightboxPosition === 0) {
            lightboxPosition = images.length;
            lightboxTrack.style.transition = "none";
            lightboxTrack.style.transform = `translateX(-${lightboxPosition * 100}%)`;
            lightboxTrack.offsetWidth;
            lightboxTrack.style.transition = "";
        } else if (lightboxPosition === images.length + 1) {
            lightboxPosition = 1;
            lightboxTrack.style.transition = "none";
            lightboxTrack.style.transform = `translateX(-${lightboxPosition * 100}%)`;
            lightboxTrack.offsetWidth;
            lightboxTrack.style.transition = "";
        }
    });

    if (images.length <= 1) {
        prevButton.hidden = true;
        nextButton.hidden = true;
        lightboxPrev.hidden = true;
        lightboxNext.hidden = true;
    }

    // Open fullscreen gallery
    function openLightbox(index) {
        showImage(index, false);

        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.classList.add("lightbox-open");

        isLightboxOpen = true;
    }

    // Close fullscreen gallery
    function closeLightbox() {
        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");

        document.body.classList.remove("lightbox-open");

        isLightboxOpen = false;
    }

    // Open lightbox when clicking an image
    images.forEach((image, index) => {
        image.style.cursor = "zoom-in";

        image.addEventListener("click", () => {
            openLightbox(index);
        });
    });

    // Carousel navigation
    prevButton.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    nextButton.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    // Lightbox navigation
    lightboxPrev.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    lightboxNext.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    // Close lightbox
    lightboxClose.addEventListener("click", closeLightbox);

    // Close when clicking the background
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener("keydown", (event) => {
        if (!isLightboxOpen) return;

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowLeft") {
            showImage(currentIndex - 1);
        }

        if (event.key === "ArrowRight") {
            showImage(currentIndex + 1);
        }
    });

    showImage(0, false);
}

document.addEventListener("DOMContentLoaded", initGalleryCarousel);
