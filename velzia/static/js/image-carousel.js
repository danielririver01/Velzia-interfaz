/**
 * Carrusel de Imágenes para Velzia
 */
class ImageCarousel {
    constructor(container) {
        this.container = container;
        this.items = container.querySelector('.image-carousel-items');
        this.slides = Array.from(container.querySelectorAll('.image-carousel-item'));
        this.prevBtn = container.querySelector('.carousel-control.prev');
        this.nextBtn = container.querySelector('.carousel-control.next');
        this.indicators = Array.from(container.querySelectorAll('.carousel-indicators button'));
        
        this.currentIndex = 0;
        this.slideCount = this.slides.length;
        this.autoplayInterval = null;
        
        this.init();
    }
    
    init() {
        this.prevBtn.addEventListener('click', () => this.goToPrev());
        this.nextBtn.addEventListener('click', () => this.goToNext());
        
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });
        
        this.container.addEventListener('touchstart', (e) => {
            this.touchStartX = e.changedTouches[0].screenX;
        });
        
        this.container.addEventListener('touchend', (e) => {
            this.touchEndX = e.changedTouches[0].screenX;
            if (this.touchStartX - this.touchEndX > 50) this.goToNext();
            else if (this.touchEndX - this.touchStartX > 50) this.goToPrev();
        });
        
        this.startAutoplay();
        
        this.container.addEventListener('mouseenter', () => this.stopAutoplay());
        this.container.addEventListener('mouseleave', () => this.startAutoplay());
    }
    
    goToSlide(index) {
        this.indicators[this.currentIndex].classList.remove('active');
        this.indicators[index].classList.add('active');
        
        this.items.style.transform = `translateX(-${index * 100}%)`;
        this.currentIndex = index;
    }
    
    goToNext() {
        const nextIndex = (this.currentIndex + 1) % this.slideCount;
        this.goToSlide(nextIndex);
    }
    
    goToPrev() {
        const prevIndex = (this.currentIndex - 1 + this.slideCount) % this.slideCount;
        this.goToSlide(prevIndex);
    }
    
    startAutoplay() {
        this.stopAutoplay();
        this.autoplayInterval = setInterval(() => this.goToNext(), 5000);
    }
    
    stopAutoplay() {
        if (this.autoplayInterval) {
            clearInterval(this.autoplayInterval);
            this.autoplayInterval = null;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const carouselContainer = document.querySelector('.image-carousel-container');
    if (carouselContainer) {
        new ImageCarousel(carouselContainer);
    }
});