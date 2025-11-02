// تعليق: المتغيرات العامة للتطبيق
// cart: مصفوفة تخزن منتجات سلة المشتريات
// products: مصفوفة تخزن جميع منتجات المخبز
let cart = [];
let products = [];

// تعليق: تعريف عناصر DOM الأساسية في الصفحة
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const cartModal = document.getElementById('cart-modal');
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const productsGrid = document.getElementById('products-grid');
const categoryBtns = document.querySelectorAll('.category-btn');
const contactForm = document.getElementById('contact-form');

// تعليق: تهيئة التطبيق عند اكتمال تحميل الصفحة
// - تهيئة قائمة المنتجات
// - تحميل المنتجات في الصفحة
// - إعداد مستمعات الأحداث
// - تحديث عرض السلة
document.addEventListener('DOMContentLoaded', function() {
    initializeProducts();
    loadProducts();
    setupEventListeners();
    updateCartDisplay();
});

// تعليق: بيانات المنتجات
function initializeProducts() {
    products = [
        // تعليق: مخبوزات - تم حذف جميع الفئات الأخرى بناءً على طلب المستخدم
        {
            id: 1,
            name: 'خبز فرنسي طازج',
            category: 'bread',
            price: 15,
            description: 'خبز فرنسي طازج مخبوز يوميًا بأجود أنواع الدقيق، قشرة ذهبية مقرمشة ولب طري ومتجدد الهواء',
            icon: '🥖'
        },
        {
            id: 2,
            name: 'خبز أسمر صحي',
            category: 'bread',
            price: 12,
            description: 'خبز أسمر غني بالألياف والفيتامينات، مصنوع من دقيق القمح الكامل والحبوب الطبيعية',
            icon: '🍞'
        },
        {
            id: 3,
            name: 'خبز بالحبوب المتنوعة',
            category: 'bread',
            price: 18,
            description: 'خبز مميز محشو بالحبوب المتنوعة مثل السمسم وبذور عباد الشمس واليقطين',
            icon: '🌾'
        },
    ];
}

// تعليق: تحميل وعرض المنتجات
function loadProducts(category = 'all') {
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(product => product.category === category);
    
    productsGrid.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// تعليق: إنشاء بطاقة المنتج
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card fade-in';
    
    card.innerHTML = `
        <div class="product-image">
            <span style="font-size: 4rem;">${product.icon}</span>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">${product.price} ريال</div>
            <div class="product-actions">
                <button class="btn btn-primary btn-small" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus"></i> إضافة للسلة
                </button>
                <button class="btn btn-secondary btn-small" onclick="quickOrder(${product.id})">
                    <i class="fas fa-bolt"></i> طلب سريع
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// تعليق: إعداد مستمعي الأحداث
function setupEventListeners() {
    // Mobile menu toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
    
    // Category filter buttons
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.getAttribute('data-category');
            loadProducts(category);
        });
    });
    
    // Contact form submission
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            closeCart();
        }
    });
    
    // Header scroll effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(255, 105, 180, 0.2)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 2px 20px rgba(255, 105, 180, 0.1)';
        }
    });
}

// تعليق: وظائف سلة المشتريات
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCartDisplay();
    showNotification(`تم إضافة ${product.name} إلى السلة`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
    updateCartModal();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCartDisplay();
        updateCartModal();
    }
}

function updateCartDisplay() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (totalItems > 0) {
        cartCount.style.display = 'inline';
    } else {
        cartCount.style.display = 'none';
    }
}

function updateCartModal() {
    if (!cartItems || !cartTotal) return;
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666;">السلة فارغة</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>${item.price} ريال × ${item.quantity}</p>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <button onclick="updateQuantity(${item.id}, -1)" class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)" class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;">+</button>
                </div>
                <button onclick="removeFromCart(${item.id})" class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.8rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total;
}

function openCart() {
    updateCartModal();
    cartModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function quickOrder(productId) {
    addToCart(productId);
    setTimeout(() => {
        openCart();
    }, 500);
}

function checkout() {
    if (cart.length === 0) {
        showNotification('السلة فارغة', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderDetails = cart.map(item => `${item.name} × ${item.quantity}`).join('\n');
    
    // Simulate payment process
    showNotification('جاري معالجة الطلب...', 'info');
    
    setTimeout(() => {
        // Simulate successful payment
        const orderNumber = Math.floor(Math.random() * 10000) + 1000;
        
        alert(`تم تأكيد طلبكم بنجاح!\n\nرقم الطلب: ${orderNumber}\nالمجموع: ${total} ريال\n\nسيتم التواصل معكم قريباً لتأكيد التوصيل.\n\nشكراً لاختياركم مخبز POP OF PINK!`);
        
        // Clear cart
        cart = [];
        updateCartDisplay();
        closeCart();
        
        showNotification('تم إرسال طلبكم بنجاح!', 'success');
    }, 2000);
}

// تعليق: معالج نموذج التواصل
function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Simulate form submission
    showNotification('جاري إرسال الرسالة...', 'info');
    
    setTimeout(() => {
        showNotification('تم إرسال رسالتكم بنجاح! سنتواصل معكم قريباً.', 'success');
        e.target.reset();
    }, 1500);
}

// تعليق: وظائف مساعدة
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
        font-weight: 500;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// تعليق: إضافة أنماط CSS للإشعارات
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(notificationStyles);

// تعليق: تهيئة مراقب التقاطع للتحريكات
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeIn 0.6s ease-out forwards';
        }
    });
}, observerOptions);

// تعليق: مراقبة العناصر للتحريكات
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.service-card, .feature, .contact-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
});

// تعليق: إضافة أنماط CSS لتحريكات الظهور التدريجي
const fadeInStyles = document.createElement('style');
fadeInStyles.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(fadeInStyles);

