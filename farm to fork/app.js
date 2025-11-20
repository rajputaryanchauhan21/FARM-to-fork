/* ============================================
   FARM DASH - JAVASCRIPT
   ============================================ */

// ============================================
// STATE MANAGEMENT
// ============================================

let currentUser = null;
let cart = [];
let orders = [];
let userOrders = [];
let driverDeliveries = [];

const mockProduce = [
    {
        id: 1,
        name: 'Organic Tomatoes',
        farm: 'Green Valley Farm',
        price: 4.99,
        quantity: 50,
        category: 'vegetables',
        icon: '🍅',
        certification: 'organic',
        image: '🍅'
    },
    {
        id: 2,
        name: 'Fresh Carrots',
        farm: 'Sunny Acres',
        price: 3.49,
        quantity: 75,
        category: 'vegetables',
        icon: '🥕',
        certification: 'local',
        image: '🥕'
    },
    {
        id: 3,
        name: 'Crisp Lettuce',
        farm: 'Green Valley Farm',
        price: 2.99,
        quantity: 40,
        category: 'vegetables',
        icon: '🥬',
        certification: 'organic',
        image: '🥬'
    },
    {
        id: 4,
        name: 'Red Apples',
        farm: 'Orchard Fresh',
        price: 5.99,
        quantity: 100,
        category: 'fruits',
        icon: '🍎',
        certification: 'local',
        image: '🍎'
    },
    {
        id: 5,
        name: 'Fresh Cucumbers',
        farm: 'Sunny Acres',
        price: 2.49,
        quantity: 60,
        category: 'vegetables',
        icon: '🥒',
        certification: '',
        image: '🥒'
    },
    {
        id: 6,
        name: 'Sweet Peppers',
        farm: 'Green Valley Farm',
        price: 3.99,
        quantity: 45,
        category: 'vegetables',
        icon: '🫑',
        certification: 'organic',
        image: '🫑'
    },
    {
        id: 7,
        name: 'Fresh Basil',
        farm: 'Herb Garden',
        price: 2.29,
        quantity: 30,
        category: 'herbs',
        icon: '🌿',
        certification: 'organic',
        image: '🌿'
    },
    {
        id: 8,
        name: 'Bananas',
        farm: 'Tropical Farm',
        price: 0.79,
        quantity: 200,
        category: 'fruits',
        icon: '🍌',
        certification: 'local',
        image: '🍌'
    }
];

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    setupEventListeners();
    initializeLocalStorage();
    populateMarketplace();
});

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Hamburger menu
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
    }

    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', function () {
            switchTab(this.dataset.tab);
        });
    });

    // Auth forms
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
    document.getElementById('registerForm')?.addEventListener('submit', handleRegister);

    // Marketplace
    document.getElementById('searchInput')?.addEventListener('keyup', searchProduce);
    document.querySelectorAll('.filter-group input').forEach(input => {
        input.addEventListener('change', filterProduce);
    });

    // Dashboard
    document.getElementById('addProduceForm')?.addEventListener('submit', handleAddProduce);
    document.getElementById('profileForm')?.addEventListener('submit', handleProfileUpdate);

    // Rating stars
    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', function () {
            const rating = this.dataset.value;
            updateStarRating(rating);
        });
    });
}

// ============================================
// NAVIGATION & PAGE SWITCHING
// ============================================

function handleNavigation(e) {
    e.preventDefault();
    const page = e.target.dataset.page;
    
    if (!currentUser && page !== 'home') {
        openAuthModal();
        return;
    }

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    e.target.classList.add('active');

    // Update active page
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });

    const pageId = `${page}-page`;
    const pageElement = document.getElementById(pageId);
    if (pageElement) {
        pageElement.classList.add('active');
        
        // Load page-specific content
        if (page === 'dashboard') {
            loadDashboard();
        } else if (page === 'tracking') {
            loadTracking();
        } else if (page === 'marketplace') {
            populateMarketplace();
        }
    }
}

function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('active');
}

// ============================================
// AUTHENTICATION
// ============================================

function openAuthModal() {
    const modal = document.getElementById('authModal');
    modal.classList.add('active');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
    document.querySelector('.nav-menu').classList.remove('active');
}

function switchTab(tabName) {
    // Update tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update forms
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    document.getElementById(`${tabName}Form`).classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');

    if (email && password) {
        currentUser = {
            id: Math.random(),
            email: email,
            role: 'restaurant',
            name: email.split('@')[0]
        };
        
        saveUserToStorage();
        closeAuthModal();
        updateNavbar();
        showNotification('Login successful! Welcome ' + currentUser.name);
        
        // Navigate to marketplace
        setTimeout(() => {
            document.querySelector('[data-page="marketplace"]').click();
        }, 500);
    }
}

function handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const role = formData.get('role');

    if (name && email && password && role) {
        currentUser = {
            id: Math.random(),
            email: email,
            role: role,
            name: name,
            createdAt: new Date().toLocaleDateString()
        };
        
        saveUserToStorage();
        closeAuthModal();
        updateNavbar();
        showNotification(`Welcome ${name}! Account created as ${role}`);
        
        // Reset form
        e.target.reset();
        
        // Navigate based on role
        setTimeout(() => {
            document.querySelector('[data-page="marketplace"]').click();
        }, 500);
    }
}

function logout() {
    currentUser = null;
    cart = [];
    localStorage.removeItem('farmDashUser');
    localStorage.removeItem('farmDashCart');
    updateNavbar();
    showNotification('Logged out successfully');
    
    // Reset to home
    document.getElementById('home-page').classList.add('active');
    document.querySelectorAll('.page').forEach(p => {
        if (p.id !== 'home-page') p.classList.remove('active');
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector('[data-page="home"]').classList.add('active');
}

function updateNavbar() {
    const logoutBtn = document.querySelector('.logout-btn');
    if (currentUser) {
        logoutBtn.style.display = 'block';
        document.querySelector('.user-info').textContent = `Welcome, ${currentUser.name}`;
    } else {
        logoutBtn.style.display = 'none';
    }
}

// ============================================
// MARKETPLACE FUNCTIONS
// ============================================

function populateMarketplace() {
    const produceGrid = document.getElementById('produceGrid');
    if (!produceGrid) return;

    produceGrid.innerHTML = '';
    mockProduce.forEach(produce => {
        const card = createProduceCard(produce);
        produceGrid.appendChild(card);
    });
}

function createProduceCard(produce) {
    const card = document.createElement('div');
    card.className = 'produce-card';
    
    const isInCart = cart.some(item => item.id === produce.id);
    
    card.innerHTML = `
        <div class="produce-image">${produce.image}</div>
        <div class="produce-info">
            <div class="produce-name">${produce.name}</div>
            <div class="produce-farm">🌾 ${produce.farm}</div>
            <div class="produce-details">
                <span class="produce-quantity">${produce.quantity} kg available</span>
                <span class="produce-price">$${produce.price}</span>
            </div>
            <div class="produce-badges">
                ${produce.certification ? `<span class="badge">${produce.certification.charAt(0).toUpperCase() + produce.certification.slice(1)}</span>` : ''}
                <span class="badge">${produce.category}</span>
            </div>
            <button class="add-to-cart-btn ${isInCart ? 'added' : ''}" 
                    onclick="addToCart(${produce.id})">${isInCart ? '✓ In Cart' : 'Add to Cart'}</button>
        </div>
    `;
    
    return card;
}

function addToCart(produceId) {
    const produce = mockProduce.find(p => p.id === produceId);
    const existingItem = cart.find(item => item.id === produceId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...produce,
            quantity: 1,
            cartId: Math.random()
        });
    }
    
    saveCartToStorage();
    updateCartButtons();
    showNotification(`${produce.name} added to cart!`);
    populateMarketplace();
}

function updateCartButtons() {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        const cardId = btn.closest('.produce-card')?.querySelector('.produce-name')?.textContent;
        const isInCart = cart.some(item => item.name === cardId);
        
        if (isInCart) {
            btn.classList.add('added');
            btn.textContent = '✓ In Cart';
        } else {
            btn.classList.remove('added');
            btn.textContent = 'Add to Cart';
        }
    });
}

function searchProduce() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase();
    const filtered = mockProduce.filter(p => 
        p.name.toLowerCase().includes(searchTerm)
    );
    displayFilteredProduce(filtered);
}

function filterProduce() {
    const categories = Array.from(document.querySelectorAll('.filter-group input[type="checkbox"]:checked'))
        .map(cb => cb.value);
    const organic = document.querySelector('input[value="organic"]')?.checked;
    const maxPrice = parseInt(document.getElementById('maxPrice')?.value) || 1000;
    
    let filtered = mockProduce;
    
    if (categories.length > 0) {
        filtered = filtered.filter(p => categories.includes(p.category));
    }
    
    if (organic) {
        filtered = filtered.filter(p => p.certification === 'organic');
    }
    
    filtered = filtered.filter(p => p.price <= maxPrice);
    
    displayFilteredProduce(filtered);
}

function displayFilteredProduce(items) {
    const produceGrid = document.getElementById('produceGrid');
    if (!produceGrid) return;
    
    produceGrid.innerHTML = '';
    if (items.length === 0) {
        produceGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No produce found matching your filters.</p>';
        return;
    }
    
    items.forEach(produce => {
        produceGrid.appendChild(createProduceCard(produce));
    });
}

// ============================================
// CART FUNCTIONS
// ============================================

function openCart() {
    const cartModal = document.getElementById('cartModal');
    cartModal.classList.add('active');
    displayCartItems();
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

function displayCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalSpan = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center; padding: 1rem;">Your cart is empty</p>';
        cartTotalSpan.textContent = '0';
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.farm}</p>
            </div>
            <div>
                <p class="cart-item-price">$${itemTotal.toFixed(2)}</p>
                <p style="font-size: 0.9rem; color: #666;">Qty: ${item.quantity}</p>
                <button onclick="removeFromCart(${item.cartId})" style="background: #e53935; color: white; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer;">Remove</button>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    cartTotalSpan.textContent = total.toFixed(2);
}

function removeFromCart(cartId) {
    cart = cart.filter(item => item.cartId !== cartId);
    saveCartToStorage();
    displayCartItems();
    populateMarketplace();
    showNotification('Item removed from cart');
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Cart is empty');
        return;
    }
    
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    // Create order
    const order = {
        id: Math.random(),
        userId: currentUser.id,
        items: [...cart],
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'order-placed',
        createdAt: new Date(),
        driver: null,
        timeline: {
            placed: new Date(),
            pickedUp: null,
            inTransit: null,
            delivered: null
        }
    };
    
    userOrders.push(order);
    orders.push(order);
    
    // Simulate driver assignment
    setTimeout(() => {
        order.status = 'picked-up';
        order.timeline.pickedUp = new Date();
        order.driver = {
            name: 'John Smith',
            vehicle: 'Green Van #42',
            phone: '555-0123'
        };
    }, 2000);
    
    setTimeout(() => {
        order.status = 'in-transit';
        order.timeline.inTransit = new Date();
    }, 4000);
    
    setTimeout(() => {
        order.status = 'delivered';
        order.timeline.delivered = new Date();
    }, 6000);
    
    saveOrdersToStorage();
    cart = [];
    saveCartToStorage();
    closeCart();
    showNotification('Order placed successfully!');
    
    // Show rating modal after delivery
    setTimeout(() => {
        openRating();
    }, 6500);
}

// ============================================
// DASHBOARD FUNCTIONS
// ============================================

function loadDashboard() {
    if (!currentUser) {
        openAuthModal();
        return;
    }
    
    // Hide all dashboard sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show relevant section based on role
    const roleMap = {
        'farmer': 'farmerDash',
        'restaurant': 'restaurantDash',
        'driver': 'driverDash'
    };
    
    const dashboardId = roleMap[currentUser.role];
    if (dashboardId) {
        document.getElementById(dashboardId).classList.remove('hidden');
    }
    
    document.querySelector('.user-info').textContent = `Welcome, ${currentUser.name} (${currentUser.role})`;
    
    // Load role-specific data
    if (currentUser.role === 'restaurant') {
        loadRestaurantOrders();
    } else if (currentUser.role === 'driver') {
        loadDriverDeliveries();
    }
}

function handleAddProduce(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const newProduce = {
        id: Math.random(),
        name: formData.get('name'),
        price: parseFloat(formData.get('price')),
        quantity: parseFloat(formData.get('quantity')),
        category: formData.get('category'),
        farm: currentUser.name,
        certification: formData.get('certification') || '',
        image: '🌱'
    };
    
    mockProduce.push(newProduce);
    showNotification('Produce added to marketplace!');
    e.target.reset();
    populateMarketplace();
}

function handleProfileUpdate(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    currentUser.name = formData.get('name');
    currentUser.email = formData.get('email');
    currentUser.phone = formData.get('phone');
    currentUser.address = formData.get('address');
    
    saveUserToStorage();
    updateNavbar();
    showNotification('Profile updated successfully!');
}

function loadRestaurantOrders() {
    const orderList = document.getElementById('orderList');
    const restaurantOrders = userOrders.filter(o => o.userId === currentUser.id);
    
    if (restaurantOrders.length === 0) {
        orderList.innerHTML = '<p style="color: #666;">No orders yet</p>';
        return;
    }
    
    orderList.innerHTML = restaurantOrders.map(order => `
        <div class="order-item">
            <div class="order-info">
                <h5>Order #${Math.floor(order.id * 10000)}</h5>
                <p style="font-size: 0.9rem; color: #666;">${order.items.length} items - $${order.total.toFixed(2)}</p>
            </div>
            <span class="order-status">${order.status.replace('-', ' ').toUpperCase()}</span>
        </div>
    `).join('');
}

function loadDriverDeliveries() {
    const deliveryList = document.getElementById('deliveryList');
    
    const availableDeliveries = [
        {
            id: 1,
            pickup: 'Green Valley Farm',
            dropoff: 'Gourmet Restaurant',
            distance: '2.5 km',
            earnings: '$12.50'
        },
        {
            id: 2,
            pickup: 'Sunny Acres',
            dropoff: 'The Bistro',
            distance: '3.2 km',
            earnings: '$15.00'
        },
        {
            id: 3,
            pickup: 'Orchard Fresh',
            dropoff: 'Farm to Table Kitchen',
            distance: '1.8 km',
            earnings: '$10.00'
        }
    ];
    
    deliveryList.innerHTML = availableDeliveries.map(delivery => `
        <div class="delivery-item">
            <div class="delivery-info">
                <h5>${delivery.pickup} → ${delivery.dropoff}</h5>
                <p style="font-size: 0.9rem; color: #666;">${delivery.distance}</p>
            </div>
            <div style="text-align: right;">
                <p style="color: #ff9800; font-weight: 700;">${delivery.earnings}</p>
                <button onclick="acceptDelivery(${delivery.id})" style="background: #4caf50; color: white; border: none; padding: 0.4rem 1rem; border-radius: 6px; cursor: pointer;">Accept</button>
            </div>
        </div>
    `).join('');
}

function acceptDelivery(deliveryId) {
    showNotification('Delivery accepted! Head to pickup location.');
}

// ============================================
// TRACKING FUNCTIONS
// ============================================

function loadTracking() {
    const trackingList = document.getElementById('trackingList');
    
    if (userOrders.length === 0) {
        trackingList.innerHTML = '<p style="text-align: center; padding: 2rem; color: #666;">No active orders</p>';
        return;
    }
    
    trackingList.innerHTML = userOrders.map(order => `
        <div class="tracking-card" onclick="showTrackingDetail(${order.id})">
            <h4>Order #${Math.floor(order.id * 10000)}</h4>
            <p>Total: $${order.total.toFixed(2)} | Items: ${order.items.length}</p>
            <p style="font-size: 0.9rem; color: #666; margin-top: 0.5rem;">Status: <strong>${order.status.toUpperCase()}</strong></p>
        </div>
    `).join('');
}

function showTrackingDetail(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    document.getElementById('trackingList').style.display = 'none';
    const trackingDetail = document.getElementById('trackingDetail');
    trackingDetail.classList.remove('hidden');
    
    document.getElementById('orderId').textContent = Math.floor(order.id * 10000);
    document.getElementById('placedTime').textContent = new Date(order.timeline.placed).toLocaleString();
    document.getElementById('pickedupTime').textContent = order.timeline.pickedUp ? new Date(order.timeline.pickedUp).toLocaleString() : 'Pending';
    document.getElementById('inTransitTime').textContent = order.timeline.inTransit ? new Date(order.timeline.inTransit).toLocaleString() : 'Pending';
    document.getElementById('deliveredTime').textContent = order.timeline.delivered ? new Date(order.timeline.delivered).toLocaleString() : 'Pending';
    
    // Update timeline
    document.querySelectorAll('.timeline-item').forEach(item => item.classList.remove('completed'));
    document.querySelector('.timeline-item').classList.add('completed');
    
    if (order.timeline.pickedUp) {
        document.getElementById('pickedupItem').classList.add('completed');
    }
    if (order.timeline.inTransit) {
        document.getElementById('inTransitItem').classList.add('completed');
    }
    if (order.timeline.delivered) {
        document.getElementById('deliveredItem').classList.add('completed');
    }
    
    // Driver info
    if (order.driver) {
        document.getElementById('driverName').textContent = order.driver.name;
        document.getElementById('vehicleInfo').textContent = order.driver.vehicle;
        document.getElementById('driverPhone').textContent = order.driver.phone;
    }
}

function closeTracking() {
    document.getElementById('trackingList').style.display = 'flex';
    document.getElementById('trackingDetail').classList.add('hidden');
}

// ============================================
// RATING FUNCTIONS
// ============================================

function openRating() {
    document.getElementById('ratingModal').classList.add('active');
}

function closeRating() {
    document.getElementById('ratingModal').classList.remove('active');
}

function updateStarRating(rating) {
    document.querySelectorAll('.star').forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function submitRating() {
    const ratingValue = document.querySelectorAll('.star.active').length;
    const reviewText = document.getElementById('reviewText').value;
    
    if (ratingValue === 0) {
        showNotification('Please select a rating');
        return;
    }
    
    showNotification(`Thank you! ${ratingValue} star rating submitted`);
    closeRating();
    
    document.getElementById('reviewText').value = '';
    document.querySelectorAll('.star').forEach(star => star.classList.remove('active'));
}

function deleteAccount() {
    if (confirm('Are you sure? This action cannot be undone.')) {
        logout();
        showNotification('Account deleted');
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// LOCAL STORAGE FUNCTIONS
// ============================================

function saveUserToStorage() {
    localStorage.setItem('farmDashUser', JSON.stringify(currentUser));
}

function saveCartToStorage() {
    localStorage.setItem('farmDashCart', JSON.stringify(cart));
}

function saveOrdersToStorage() {
    localStorage.setItem('farmDashOrders', JSON.stringify(userOrders));
}

function initializeLocalStorage() {
    const savedUser = localStorage.getItem('farmDashUser');
    const savedCart = localStorage.getItem('farmDashCart');
    const savedOrders = localStorage.getItem('farmDashOrders');
    
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateNavbar();
    }
    
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    
    if (savedOrders) {
        userOrders = JSON.parse(savedOrders);
    }
}

// ============================================
// ANIMATIONS
// ============================================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
