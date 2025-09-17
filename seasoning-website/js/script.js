// 产品数据（实际应用中应从服务器获取）
const products = [
    // 这里只展示几个示例产品，实际需要根据Excel表格添加所有产品
    {
        id: 1,
        name: "海天黄豆酱",
        nameThai: "ซอสเหลืองเตียน",
        category: "海天",
        spec: "800克/6瓶",
        price: 189,
        image: "images/products/haitian_soybean_paste.jpg"
    },
    {
        id: 2,
        name: "海天海鲜酱油",
        nameThai: "ซีอิ๊วเตียน",
        category: "海天",
        spec: "1.75L/6桶",
        price: 225,
        image: "images/products/haitian_seafood_soy_sauce.jpg"
    },
    {
        id: 3,
        name: "老干妈豆豉辣椒酱",
        nameThai: "น้ำพริกเหล่าซือม่า",
        category: "老干妈",
        spec: "280克/24瓶",
        price: 240,
        image: "images/products/laoganma_chili_sauce.jpg"
    },
    // 更多产品数据需要根据Excel表格添加...
];

// 分类数据
const categories = [
    "煲汤", "鲍鱼", "醋", "调料", "粉", "粉条", "腐乳", "干货", 
    "广味源", "海天", "花椒油", "火锅底料", "火锅蘸料", "家乐", 
    "枧水", "酱油", "酒水", "辣椒", "老干妈", "李锦记", "凉粉", 
    "料酒", "零食", "梅", "面条", "食用油", "太太乐", "糖", 
    "王致和", "下饭菜", "香料", "瑶柱", "饮料", "蘸料", "纸", "其他"
];

// 初始化页面
document.addEventListener('DOMContentLoaded', function() {
    renderCategories();
    renderCategoryFilter();
    renderProducts();
    updateCartCount();
    
    // 添加搜索功能
    document.getElementById('search-input').addEventListener('input', filterProducts);
    document.getElementById('category-filter').addEventListener('change', filterProducts);
});

// 渲染分类按钮
function renderCategories() {
    const categoryList = document.getElementById('category-list');
    categoryList.innerHTML = '';
    
    categories.forEach(category => {
        const button = document.createElement('button');
        button.className = 'category-btn';
        button.textContent = category;
        button.addEventListener('click', () => filterByCategory(category));
        categoryList.appendChild(button);
    });
}

// 渲染分类筛选下拉菜单
function renderCategoryFilter() {
    const categoryFilter = document.getElementById('category-filter');
    categoryFilter.innerHTML = '<option value="all">所有分类</option>';
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// 渲染产品列表
function renderProducts(productsToRender = products) {
    const productGrid = document.getElementById('product-grid');
    productGrid.innerHTML = '';
    
    if (productsToRender.length === 0) {
        productGrid.innerHTML = '<p class="no-products">没有找到相关商品</p>';
        return;
    }
    
    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image || 'images/default-product.jpg'}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-name-thai">${product.nameThai}</p>
                <p class="product-spec">${product.spec}</p>
                <p class="product-price">฿${product.price.toFixed(2)}</p>
                <button class="add-to-cart-btn" data-id="${product.id}">加入购物车</button>
            </div>
        `;
        
        productGrid.appendChild(productCard);
    });
    
    // 添加加入购物车按钮事件
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            addToCart(productId);
        });
    });
    
    // 添加点击产品卡片显示详情事件
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.classList.contains('add-to-cart-btn')) {
                const productId = parseInt(this.querySelector('.add-to-cart-btn').getAttribute('data-id'));
                showProductDetails(productId);
            }
        });
    });
}

// 按分类筛选产品
function filterByCategory(category) {
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(product => product.category === category);
    renderProducts(filteredProducts);
}

// 综合筛选产品（分类+搜索）
function filterProducts() {
    const category = document.getElementById('category-filter').value;
    const searchText = document.getElementById('search-input').value.toLowerCase();
    
    let filteredProducts = category === 'all' 
        ? products 
        : products.filter(product => product.category === category);
    
    if (searchText) {
        filteredProducts = filteredProducts.filter(product => 
            product.name.toLowerCase().includes(searchText) || 
            product.nameThai.toLowerCase().includes(searchText)
        );
    }
    
    renderProducts(filteredProducts);
}

// 显示产品详情模态框
function showProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const modal = document.getElementById('product-modal');
    const modalDetails = document.getElementById('modal-product-details');
    
    modalDetails.innerHTML = `
        <div class="modal-product-image">
            <img src="${product.image || 'images/default-product.jpg'}" alt="${product.name}">
        </div>
        <div class="modal-product-info">
            <h3 class="modal-product-name">${product.name}</h3>
            <p class="modal-product-name-thai">${product.nameThai}</p>
            <p class="modal-product-spec">规格: ${product.spec}</p>
            <p class="modal-product-price">价格: ฿${product.price.toFixed(2)}</p>
        </div>
        <div class="quantity-selector">
            <label for="quantity">数量:</label>
            <input type="number" id="quantity" min="1" value="1">
        </div>
        <button class="modal-add-to-cart" data-id="${product.id}">加入购物车</button>
    `;
    
    // 添加模态框加入购物车按钮事件
    document.querySelector('.modal-add-to-cart').addEventListener('click', function() {
        const quantity = parseInt(document.getElementById('quantity').value);
        addToCart(productId, quantity);
        modal.style.display = 'none';
    });
    
    modal.style.display = 'block';
}

// 关闭模态框
document.querySelector('.close').addEventListener('click', function() {
    document.getElementById('product-modal').style.display = 'none';
});

// 点击模态框外部关闭
window.addEventListener('click', function(event) {
    const modal = document.getElementById('product-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// 购物车功能
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(productId, quantity = 1) {
    const cart = getCart();
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            nameThai: product.nameThai,
            spec: product.spec,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }
    
    saveCart(cart);
    updateCartCount();
    
    // 显示添加成功提示
    showNotification(`${product.name} 已添加到购物车`);
}

function updateCartCount() {
    const cart = getCart();
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const totalPrice = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    document.getElementById('cart-count').textContent = totalItems;
    document.getElementById('footer-cart-count').textContent = totalItems;
    document.getElementById('footer-cart-total').textContent = totalPrice.toFixed(2);
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 1000;
        box-shadow: 0 3px 10px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s';
        setTimeout(() => document.body.removeChild(notification), 500);
    }, 2000);
}