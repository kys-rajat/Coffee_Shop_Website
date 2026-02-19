
let cart = [];
let cartCount = 0;

const navbar = document.getElementById('mainNav');
const backToTopBtn = document.getElementById('backToTop');
const cartCounter = document.getElementById('cartCounter');
const toastContainer = document.querySelector('.toast-container');

function initializeApp() {
    initNavbarScroll();
    initBackToTop();
    initCart();
    initForms();
    initGallery();
    initSmoothScroll();
    initAnimations();
    
    if (window.location.pathname.includes('cart.html')) {
        initCartPage();
    }
}

function initNavbarScroll() {
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function initBackToTop() {
    if (backToTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });

        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

function initCart() {
    const savedCart = localStorage.getItem('velvetBrewCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCounter();
    }

    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const itemName = this.getAttribute('data-item');
            const itemPrice = parseFloat(this.getAttribute('data-price'));
            
            let imgSrc = '';
            const card = this.closest('.menu-card') || this.closest('.coffee-card') || this.closest('.special-card') || this.closest('.related-item-card');
            
            if (card) {
                const img = card.querySelector('img');
                if (img && img.src) {
                    
                    imgSrc = img.src;
                    console.log('Found image:', imgSrc); 
                }
            }
            
            
            if (!imgSrc) {
                imgSrc = 'https://images.unsplash.com/photo-1511920183353-f4a7c6921113?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
                console.log('Using fallback image'); 
                
            }
            
            console.log('Final image src for cart:', imgSrc); 
            addToCart(itemName, itemPrice, imgSrc);
            
            
            this.innerHTML = '<i class="fas fa-check"></i> Added!';
            this.classList.add('btn-success');
            this.classList.remove('btn-primary', 'btn-warning');
            
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
                this.classList.remove('btn-success');
                this.classList.add('btn-primary');
            }, 2000);
        });
    });
}

function addToCart(name, price, image) {
    console.log('Adding to cart:', { name, price, image }); 
    
    
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
        console.log('Updated existing item:', existingItem);
    } else {
        const newItem = {
            name: name,
            price: price,
            quantity: 1,
            image: image || ''
        };
        cart.push(newItem);
        console.log('Added new item:', newItem); 
    }
    
    updateCartCounter();
    saveCart();
    showToast(`${name} added to cart!`, 'success');
    
    console.log('Current cart:', cart); 
}

function updateCartCounter() {
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCounter) {
        cartCounter.textContent = cartCount;
        
        cartCounter.classList.add('success-animation');
        setTimeout(() => {
            cartCounter.classList.remove('success-animation');
        }, 500);
    }
}

function saveCart() {
    localStorage.setItem('velvetBrewCart', JSON.stringify(cart));
}

function initForms() {

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateContactForm()) {
                submitContactForm();
            }
        });
    }

    const reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateReservationForm()) {
                submitReservationForm();
            }
        });
    }
}

function validateContactForm() {
    const form = document.getElementById('contactForm');
    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const message = form.querySelector('#message');
    
    let isValid = true;
    
    form.querySelectorAll('.is-invalid').forEach(field => {
        field.classList.remove('is-invalid');
    });
    
    if (!name.value.trim()) {
        name.classList.add('is-invalid');
        isValid = false;
    }
    
    if (!isValidEmail(email.value)) {
        email.classList.add('is-invalid');
        isValid = false;
    }
    
    if (!message.value.trim()) {
        message.classList.add('is-invalid');
        isValid = false;
    }
    
    return isValid;
}

function validateReservationForm() {
    const form = document.getElementById('reservationForm');
    const date = form.querySelector('#resDate');
    const time = form.querySelector('#resTime');
    const guests = form.querySelector('#resGuests');
    const name = form.querySelector('#resName');
    const email = form.querySelector('#resEmail');
    const phone = form.querySelector('#resPhone');
    
    let isValid = true;
    
    form.querySelectorAll('.is-invalid').forEach(field => {
        field.classList.remove('is-invalid');
    });
    
    const requiredFields = [date, time, guests, name, email, phone];
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('is-invalid');
            isValid = false;
        }
    });
    
    if (!isValidEmail(email.value)) {
        email.classList.add('is-invalid');
        isValid = false;
    }
    
    const selectedDate = new Date(date.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        date.classList.add('is-invalid');
        isValid = false;
        showToast('Please select a future date', 'error');
    }
    
    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function submitContactForm() {
    const form = document.getElementById('contactForm');
    const formData = new FormData(form);
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="loading"></span> Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        showToast('Message sent successfully! We\'ll get back to you soon.', 'success');
        form.reset();
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        if (document.getElementById('newsletter').checked) {
            showToast('Thank you for subscribing to our newsletter!', 'info');
        }
    }, 1500);
}

function submitReservationForm() {
    const form = document.getElementById('reservationForm');
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="loading"></span> Booking...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        const date = form.querySelector('#resDate').value;
        const time = form.querySelector('#resTime').value;
        const guests = form.querySelector('#resGuests').value;
        
        showToast(`Reservation confirmed for ${guests} guests on ${date} at ${time}!`, 'success');
        form.reset();
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

function initGallery() {
    const modal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');
    const viewButtons = document.querySelectorAll('.view-image');
    
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const galleryCard = this.closest('.gallery-card');
            const img = galleryCard.querySelector('.gallery-img');
            
            if (modal && modalImage) {
                modalImage.src = img.src;
                modalImage.alt = img.alt;
                
                const modalInstance = new bootstrap.Modal(modal);
                modalInstance.show();
            }
        });
    });
}

function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                
                const target = document.querySelector(href);
                const offsetTop = target.offsetTop - 80;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function initAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    const animatedElements = document.querySelectorAll('.coffee-card, .menu-card, .special-card, .gallery-item, .feature-card, .team-card');
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

function showToast(message, type = 'info') {
    if (!toastContainer) return;
    
    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'primary'} border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 3000
    });
    
    toast.show();
    
    toastElement.addEventListener('hidden.bs.toast', function() {
        toastElement.remove();
    });
}


function formatPrice(price) {
    return '$' + price.toFixed(2);
}

function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString(undefined, options);
}

function formatTime(time) {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
}

document.addEventListener('keydown', function(e) {

    if (e.key === 'Escape') {
        const openModals = document.querySelectorAll('.modal.show');
        openModals.forEach(modal => {
            const modalInstance = bootstrap.Modal.getInstance(modal);
            if (modalInstance) {
                modalInstance.hide();
            }
        });
    }
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();

        showToast('Search feature coming soon!', 'info');
    }
});

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

const optimizedScroll = debounce(function() {
    
}, 10);

window.addEventListener('scroll', optimizedScroll);


window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    showToast('Something went wrong. Please refresh the page.', 'error');
});


document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        
        document.body.style.animationPlayState = 'paused';
    } else {
        
        document.body.style.animationPlayState = 'running';
    }
});


if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        
        console.log('Service Worker support detected');
    });
}


document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});


function initializeApp() {
    initNavbarScroll();
    initBackToTop();
    initCart();
    initForms();
    initGallery();
    initSmoothScroll();
    initAnimations();
    
    
    if (window.location.pathname.includes('cart.html')) {
        initCartPage();
    }
}


function initCartPage() {
    renderCart();
    updateOrderSummary();
    setupCartEventListeners();
    
    
    if (cart.length > 0) {
        showRelatedItems();
    }
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCartMessage = document.getElementById('emptyCart');
    const relatedItemsSection = document.getElementById('relatedItems');
    
    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        emptyCartMessage.style.display = 'block';
        relatedItemsSection.style.display = 'none';
        return;
    }
    
    cartItemsContainer.style.display = 'block';
    emptyCartMessage.style.display = 'none';
    relatedItemsSection.style.display = 'block';
    
    cartItemsContainer.innerHTML = cart.map((item, index) => {
        console.log('Cart item:', item); 
        
        return `
        <div class="cart-item" data-index="${index}">
            <div class="cart-item-details">
                <div class="cart-item-info">
                    <h5 class="cart-item-name">${item.name}</h5>
                    <p class="cart-item-price">${formatPrice(item.price)}</p>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="btn btn-sm btn-outline-secondary decrease-qty" data-index="${index}">-</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary increase-qty" data-index="${index}">+</button>
                    </div>
                    <button class="btn btn-sm btn-danger remove-item" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="cart-item-total">
                ${formatPrice(item.price * item.quantity)}
            </div>
        </div>
        `;
    }).join('');
}

function updateOrderSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1; 
    const delivery = cart.length > 0 ? 2.50 : 0; 
    const total = subtotal + tax + delivery;
    
    document.getElementById('subtotal').textContent = formatPrice(subtotal);
    document.getElementById('tax').textContent = formatPrice(tax);
    document.getElementById('delivery').textContent = formatPrice(delivery);
    document.getElementById('total').textContent = formatPrice(total);
}

function setupCartEventListeners() {
   
    const applyPromoBtn = document.getElementById('applyPromo');
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', applyPromoCode);
    }
    
    
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', proceedToCheckout);
    }
}

function updateQuantity(index, change) {
    const newQuantity = cart[index].quantity + change;
    if (newQuantity < 1) return;
    
    cart[index].quantity = newQuantity;
    saveCart();
    updateCartCounter();
    renderCart();
    updateOrderSummary();
}

function setQuantity(index, value) {
    const quantity = parseInt(value);
    if (quantity < 1) return;
    
    cart[index].quantity = quantity;
    saveCart();
    updateCartCounter();
    renderCart();
    updateOrderSummary();
}

function removeFromCart(index) {
    const item = cart[index];
    cart.splice(index, 1);
    saveCart();
    updateCartCounter();
    renderCart();
    updateOrderSummary();
    
    showToast(`${item.name} removed from cart`, 'info');
    
    
    if (cart.length === 0) {
        document.getElementById('relatedItems').style.display = 'none';
    }
}

function applyPromoCode() {
    const promoInput = document.getElementById('promoCode');
    const promoMessage = document.getElementById('promoMessage');
    const code = promoInput.value.trim().toUpperCase();
    
    if (!code) {
        promoMessage.innerHTML = '<div class="promo-error">Please enter a promo code</div>';
        return;
    }
    
    
    const promoCodes = {
        'COFFEE10': 0.1, 
        'VELVET15': 0.15, 
        'BREW20': 0.2 
    };
    
    if (promoCodes[code]) {
        const discount = promoCodes[code];
        promoMessage.innerHTML = `<div class="promo-success">Promo code applied! ${discount * 100}% off</div>`;
        showToast('Promo code applied successfully!', 'success');
        
        
        recalculateTotalsWithDiscount(discount);
    } else {
        promoMessage.innerHTML = '<div class="promo-error">Invalid promo code</div>';
        showToast('Invalid promo code', 'error');
    }
}

function recalculateTotalsWithDiscount(discount) {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const discountedSubtotal = subtotal * (1 - discount);
    const tax = discountedSubtotal * 0.1;
    const delivery = cart.length > 0 ? 2.50 : 0;
    const total = discountedSubtotal + tax + delivery;
    
    document.getElementById('subtotal').textContent = formatPrice(discountedSubtotal);
    document.getElementById('tax').textContent = formatPrice(tax);
    document.getElementById('delivery').textContent = formatPrice(delivery);
    document.getElementById('total').textContent = formatPrice(total);
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }
    
    showToast('Proceeding to checkout...', 'success');
    setTimeout(() => {
        showToast('Checkout functionality coming soon!', 'info');
    }, 1500);
}

function showRelatedItems() {
    const relatedItems = [
        { 
            name: 'Velvet Cappuccino', 
            price: 4.50, 
            image: 'https://tse1.mm.bing.net/th/id/OIP.55Nxtiy7YWTFdYiCiYq4swHaEK?pid=Api&P=0&h=180'
        },
        { 
            name: 'Chocolate Mocha', 
            price: 5.50, 
            image: 'https://static.vecteezy.com/system/resources/previews/043/345/503/large_2x/delightful-mocha-on-transparent-background-png.png'
        },
        { 
            name: 'Iced Coffee', 
            price: 4.25, 
            image: 'https://tse4.mm.bing.net/th/id/OIP.MPKKM7PuLUoDR0Lni-qEFAHaEJ?pid=Api&P=0&h=180'
        },
        { 
            name: 'Vanilla Latte', 
            price: 5.25, 
            image: 'https://tse1.mm.bing.net/th/id/OIP.55Nxtiy7YWTFdYiCiYq4swHaEK?pid=Api&P=0&h=180'
        }
    ];
    
    const relatedItemsGrid = document.getElementById('relatedItemsGrid');
    if (relatedItemsGrid) {
        relatedItemsGrid.innerHTML = relatedItems.map(item => `
            <div class="col-md-6 col-lg-3">
                <div class="related-item-card">
                    <img src="${item.image}" alt="${item.name}" class="card-img-top related-item-img"
                         onerror="this.src='https://images.unsplash.com/photo-1511920183353-f4a7c6921113?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'">
                    <div class="related-item-body">
                        <h6 class="related-item-title">${item.name}</h6>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="related-item-price">${formatPrice(item.price)}</span>
                            <button class="btn btn-primary btn-sm add-to-cart" onclick="addToCart('${item.name}', ${item.price}, '${item.image}')">
                                <i class="fas fa-cart-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

window.VelvetBrew = {
    cart: cart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQuantity: updateQuantity,
    showToast: showToast,
    formatPrice: formatPrice,
    formatDate: formatDate,
    formatTime: formatTime
};
