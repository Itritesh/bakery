const PRODUCTS = [
  {
    id: '1',
    name: 'Heritage Butter Cookies',
    price: 320,
    originalPrice: 450,
    weight: '250g',
    category: 'Cookies',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=800',
    description: 'Our signature melt-in-your-mouth butter cookies, baked using a 50-year-old family recipe.'
  },
  {
    id: '2',
    name: 'Pista Badam Biscuits',
    price: 380,
    weight: '250g',
    category: 'Biscuits',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=800',
    description: 'Crunchy biscuits loaded with premium Iranian pistachios and California almonds.'
  },
  {
    id: '3',
    name: 'Coconut Macaroons',
    price: 280,
    weight: '200g',
    category: 'Cookies',
    image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=800',
    description: 'Light, airy, and perfectly toasted coconut delights with a soft, chewy center.'
  },
  {
    id: '4',
    name: 'Dark Chocolate Chunk',
    price: 420,
    originalPrice: 550,
    weight: '300g',
    category: 'Cookies',
    image: 'https://images.unsplash.com/photo-1548365328-8c6db3220e4c?auto=format&fit=crop&q=80&w=800',
    description: 'Indulgent cookies packed with 70% dark Belgian chocolate chunks and a hint of sea salt.'
  },
  {
    id: '5',
    name: 'Oatmeal Raisin',
    price: 340,
    weight: '250g',
    category: 'Healthy',
    image: 'https://images.unsplash.com/photo-1557089753-b4e04c3561aa?auto=format&fit=crop&q=80&w=800',
    description: 'Wholesome oats blended with sweet sun-dried raisins and a touch of cinnamon.'
  },
  {
    id: '6',
    name: 'Shrewsbury Special',
    price: 450,
    weight: '400g',
    category: 'Biscuits',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
    description: 'The legendary Pune classic. Rich, buttery, and perfectly crisp biscuits.'
  }
];

let cart = [];
let currentPage = 'home';
let currentCategory = 'All';
let searchQuery = '';

// DOM Elements
const navLinks = document.querySelectorAll('.nav-links button');
const pages = document.querySelectorAll('.page');
const cartCount = document.querySelector('.cart-count');
const featuredGrid = document.querySelector('#featured-grid');
const shopGrid = document.querySelector('#shop-grid');
const filterBtns = document.querySelector('.filter-btns');
const searchInput = document.querySelector('.search-input');
const checkoutContainer = document.querySelector('.checkout-container');
const checkoutSuccess = document.querySelector('#checkout-success');

// Initialize
function init() {
  renderFeatured();
  renderShop();
  updateCartCount();
  setupEventListeners();
}

function setupEventListeners() {
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const page = link.getAttribute('data-page');
      switchPage(page);
    });
  });

  if (filterBtns) {
    filterBtns.addEventListener('click', (e) => {
      if (e.target.classList.contains('filter-btn')) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.textContent;
        renderShop();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      renderShop();
    });
  }

  document.querySelector('.cart-btn').addEventListener('click', () => {
    if (cart.length > 0) {
      switchPage('checkout');
    } else {
      alert('Your cart is empty!');
    }
  });
}

function switchPage(pageId) {
  currentPage = pageId;
  pages.forEach(page => {
    page.classList.remove('active');
    if (page.id === `${pageId}-page`) {
      page.classList.add('active');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === pageId) {
      link.classList.add('active');
    }
  });

  window.scrollTo(0, 0);

  if (pageId === 'checkout') {
    renderCheckout();
  }
}

function renderFeatured() {
  if (!featuredGrid) return;
  const featured = PRODUCTS.slice(0, 3);
  featuredGrid.innerHTML = featured.map(p => createProductCard(p)).join('');
}

function renderShop() {
  if (!shopGrid) return;
  const filtered = PRODUCTS.filter(p => {
    const matchesCategory = currentCategory === 'All' || p.category === currentCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });
  shopGrid.innerHTML = filtered.map(p => createProductCard(p)).join('');
}

function createProductCard(product) {
  return `
    <div class="product-card">
      <div class="product-img-wrapper">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <div class="product-overlay">
          <button class="add-to-box-btn" onclick="addToCart('${product.id}')">Add to Box</button>
        </div>
        <div style="position: absolute; top: 24px; left: 24px;">
          <span style="background: rgba(255,255,255,0.8); backdrop-filter: blur(10px); padding: 6px 16px; border-radius: 20px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">
            ${product.category}
          </span>
        </div>
      </div>
      <div class="product-info">
        <div class="product-details">
          <h3>${product.name}</h3>
          <p>${product.weight} • ${product.category}</p>
        </div>
        <div class="product-price">
          <span class="price-now">₹${product.price}</span>
          ${product.originalPrice ? `<span class="price-old">₹${product.originalPrice}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

window.addToCart = function(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  updateCartCount();
  showToast(`${product.name} added to cart!`);
};

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = total;
}

function renderCheckout() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const delivery = 40;
  const total = subtotal + delivery;

  const summaryHtml = `
    <h3>Order Summary</h3>
    <div class="summary-items">
      ${cart.map(item => `
        <div class="summary-item">
          <span>${item.name} x ${item.quantity}</span>
          <span>₹${item.price * item.quantity}</span>
        </div>
      `).join('')}
    </div>
    <div class="summary-item" style="margin-top: 24px; border-top: 1px solid rgba(0,0,0,0.05); padding-top: 16px;">
      <span>Subtotal</span>
      <span>₹${subtotal}</span>
    </div>
    <div class="summary-item">
      <span>Delivery</span>
      <span>₹${delivery}</span>
    </div>
    <div class="summary-item summary-total">
      <span>Total</span>
      <span>₹${total}</span>
    </div>
    <button class="pay-btn" onclick="handlePayment()">Pay ₹${total}</button>
  `;

  document.querySelector('#order-summary-content').innerHTML = summaryHtml;
}

async function handlePayment() {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 40;
  const fullName = document.querySelector('#fullName').value;
  const email = document.querySelector('#email').value;
  const phone = document.querySelector('#phone').value;
  const address = document.querySelector('#address').value;

  if (!fullName || !email || !phone || !address) {
    alert('Please fill in all delivery details');
    return;
  }

  try {
    const response = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: total })
    });

    const order = await response.json();

    const options = {
      key: window.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      amount: order.amount,
      currency: order.currency,
      name: 'Maharashtra Bakery',
      description: 'Traditional Bakery Order',
      order_id: order.id,
      handler: function (response) {
        showSuccess(order.id);
      },
      prefill: {
        name: fullName,
        email: email,
        contact: phone
      },
      theme: {
        color: '#271310'
      }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  } catch (error) {
    console.error('Payment failed:', error);
    alert('Payment initialization failed. Please try again.');
  }
}

function showSuccess(orderId) {
  document.querySelector('#checkout-page-content').style.display = 'none';
  checkoutSuccess.style.display = 'block';
  document.querySelector('#order-id-display').textContent = orderId;
  cart = [];
  updateCartCount();
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    bottom: 40px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--primary);
    color: var(--white);
    padding: 12px 32px;
    border-radius: 30px;
    font-weight: 600;
    z-index: 2000;
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    animation: slideUp 0.3s ease-out;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
  @keyframes slideUp {
    from { transform: translate(-50%, 100%); opacity: 0; }
    to { transform: translate(-50%, 0); opacity: 1; }
  }
`;
document.head.appendChild(style);

init();
