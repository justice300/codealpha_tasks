document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Mobile Navigation Toggle ---
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.getElementById('nav-links');
    
    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        navLinks.classList.toggle('active');
    });

    // --- 2. Image Lightbox/Modal Functionality ---
    const modal = document.getElementById('lightbox-modal');
    const modalImage = document.getElementById('modal-image');
    const captionText = document.getElementById('caption');
    const photoItems = document.querySelectorAll('.photo-item');
    const closeBtn = document.querySelector('.close-btn');

    // Open Modal when image is clicked
    photoItems.forEach(item => {
        item.addEventListener('click', function() {
            modal.style.display = 'block';
            
            const imageSrc = this.querySelector('img').src;
            const caption = this.getAttribute('data-caption');
            
            modalImage.src = imageSrc;
            captionText.innerHTML = caption;
            document.body.style.overflow = 'hidden';
        });
    });

    // Close Modal when the close button (x) is clicked
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    // Close Modal when clicking outside the image
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
});