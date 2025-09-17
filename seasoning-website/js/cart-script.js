document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    
    // 结算按钮事件
    document.getElementById('checkout-btn').addEventListener('click', function() {
        openCheckoutModal();
    });
    
    // 关闭模态框事件
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // 提交订单表单事件
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        submitOrder();
    });
    
    // 返回购物按钮事件
    document.getElementById('back-to-shopping').addEventListener('click', function() {
        window.location.href = 'index.html';
    });
    
    // 下载收据按钮事件
    document.getElementById('download-receipt').addEventListener('click', function() {
        downloadReceipt();
    });
});

// 加载购物车内容
function loadCart() {
    const cart = getCart();
    
    if (cart.length === 0) {
        document.getElementById('empty-cart').style.display = 'block';
        document.getElementById('cart-content').style.display = 'none';
        return;
    }
    
    document.getElementById('empty-cart').style.display = 'none';
    document.getElementById('cart-content').style.display = 'flex';
    
    renderCartItems(cart);
    updateCartSummary(cart);
}

// 获取购物车数据
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

// 保存购物车数据
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// 渲染购物车商品
function renderCartItems(cart) {
    const cartItemsContainer = document.querySelector('.cart-items');
    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.setAttribute('data-id', item.id);
        
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image || 'images/default-product.jpg'}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-name-thai">${item.nameThai}</p>
                <p class="cart-item-spec">规格: ${item.spec}</p>
                <p class="cart-item-price">单价: ฿${item.price.toFixed(2)}</p>
                <div class="cart-item-controls">
                    <div class="quantity-control">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}">
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                    <button class="remove-item" data-id="${item.id}">删除</button>
                </div>
            </div>
        `;
        
        cartItemsContainer.appendChild(cartItem);
    });
    
    // 添加数量控制事件
    document.querySelectorAll('.quantity-btn.decrease').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            updateQuantity(id, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.increase').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            updateQuantity(id, 1);
        });
    });
    
    // 添加输入框数量变化事件
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const quantity = parseInt(this.value) || 1;
            setQuantity(id, quantity);
        });
    });
    
    // 添加删除商品事件
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            removeFromCart(id);
        });
    });
}

// 更新商品数量
function updateQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity < 1) {
            item.quantity = 1;
        }
        
        saveCart(cart);
        loadCart();
    }
}

// 设置商品数量
function setQuantity(productId, quantity) {
    if (quantity < 1) quantity = 1;
    
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = quantity;
        saveCart(cart);
        loadCart();
    }
}

// 从购物车移除商品
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    loadCart();
}

// 更新购物车摘要
function updateCartSummary(cart) {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    document.getElementById('total-items').textContent = totalItems;
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('total').textContent = subtotal.toFixed(2);
}

// 打开结算模态框
function openCheckoutModal() {
    document.getElementById('checkout-modal').style.display = 'block';
}

// 提交订单
function submitOrder() {
    const cart = getCart();
    if (cart.length === 0) return;
    
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;
    const notes = document.getElementById('customer-notes').value;
    
    // 创建订单对象
    const order = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        customer: { name, phone, address, notes },
        items: cart,
        total: cart.reduce((total, item) => total + (item.price * item.quantity), 0)
    };
    
    // 在实际应用中，这里应该发送订单到服务器
    // 现在我们先存储在localStorage中
    saveOrder(order);
    
    // 显示订单确认
    showOrderConfirmation(order);
    
    // 清空购物车
    localStorage.removeItem('cart');
    
    // 关闭结算模态框
    document.getElementById('checkout-modal').style.display = 'none';
}

// 保存订单
function saveOrder(order) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
}

// 显示订单确认
function showOrderConfirmation(order) {
    const orderSummary = document.getElementById('order-summary');
    
    // 生成订单摘要HTML
    let summaryHTML = `
        <p><strong>订单号:</strong> ${order.id}</p>
        <p><strong>日期:</strong> ${order.date}</p>
        <p><strong>客户:</strong> ${order.customer.name}</p>
        <p><strong>电话:</strong> ${order.customer.phone}</p>
        <p><strong>地址:</strong> ${order.customer.address}</p>
    `;
    
    if (order.customer.notes) {
        summaryHTML += `<p><strong>备注:</strong> ${order.customer.notes}</p>`;
    }
    
    summaryHTML += `
        <table class="order-table">
            <thead>
                <tr>
                    <th>商品名称</th>
                    <th>规格</th>
                    <th>数量</th>
                    <th>单价</th>
                    <th>金额</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    order.items.forEach(item => {
        summaryHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.spec}</td>
                <td>${item.quantity}</td>
                <td>฿${item.price.toFixed(2)}</td>
                <td>฿${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `;
    });
    
    summaryHTML += `
            </tbody>
        </table>
        <div class="order-total">
            总计: ฿${order.total.toFixed(2)}
        </div>
    `;
    
    orderSummary.innerHTML = summaryHTML;
    
    // 显示确认模态框
    document.getElementById('order-confirmation').style.display = 'block';
}

// 下载收据
function downloadReceipt() {
    const orderSummary = document.getElementById('order-summary');
    
    // 创建一个打印友好的版本
    const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>订单收据</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #ff9a3c; text-align: center; }
                .order-info { margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f8f4e9; }
                .total { font-weight: bold; text-align: right; font-size: 1.1em; }
                .thank-you { text-align: center; margin-top: 30px; font-style: italic; }
            </style>
        </head>
        <body>
            <h1>美味调料坊 - 订单收据</h1>
            ${orderSummary.innerHTML}
            <div class="thank-you">感谢您的惠顾！欢迎再次光临！</div>
        </body>
        </html>
    `;
    
    // 创建Blob对象
    const blob = new Blob([printContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    // 创建下载链接
    const a = document.createElement('a');
    a.href = url;
    a.download = `订单收据_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    
    // 清理
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}