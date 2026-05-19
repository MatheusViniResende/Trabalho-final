function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById('screen-' + screenId).classList.remove('hidden');
    
    if(screenId === 'profile') {
        document.getElementById('profile-points').innerText = userPoints;
    }
}

function handleLogin(event) {
    event.preventDefault();
    const emailInput = event.target.querySelector('input[type="email"]').value;
    document.getElementById('user-email-display').innerText = emailInput;
    document.getElementById('main-nav').classList.remove('hidden');
    showScreen('home');
}

function acceptLGPD() {
    document.getElementById('lgpd-banner').classList.add('hidden');
    localStorage.setItem('lgpd-accepted', 'true');
}

function loadMenu() {
    const unit = document.getElementById('unit-selector').value;
    const container = document.getElementById('menu-container');
    container.innerHTML = '';

    if (!unit) return;

    menuData[unit].forEach(item => {
        const isPromo = item.name.includes("PROMO");
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            ${isPromo ? '<span class="promo-badge">Oferta Especial</span>' : ''}
            <h4>${item.name}</h4>
            <p>R$ ${item.price.toFixed(2)}</p>
            <button onclick="addToCart(${item.id}, '${unit}')" class="btn-primary">Adicionar ao Pedido</button>
        `;
        container.appendChild(div);
    });
}

function addToCart(id, unit) {
    const item = menuData[unit].find(i => i.id === id);
    userCart.push(item);
    updateCartUI();
}

function updateCartUI() {
    document.getElementById('cart-count').innerText = userCart.length;
    const itemsDiv = document.getElementById('cart-items');
    let total = 0;
    
    if (userCart.length === 0) {
        itemsDiv.innerHTML = "<p style='color: var(--text-muted);'>Seu carrinho está vazio.</p>";
    } else {
        itemsDiv.innerHTML = userCart.map(i => {
            total += i.price;
            return `<div style="display:flex; justify-content:space-between; margin-bottom:10px; padding-bottom:5px; border-bottom:1px solid #e2dcd5;">
                        <span>${i.name}</span>
                        <strong>R$ ${i.price.toFixed(2)}</strong>
                    </div>`;
        }).join('');
    }
    
    document.getElementById('cart-total').innerText = total.toFixed(2);

    // Gerenciamento Dinâmico do Mini Carrinho Flutuante
    const existingFloatingCart = document.getElementById('mini-floating-cart');
    if (existingFloatingCart) {
        existingFloatingCart.remove();
    }

    if (userCart.length > 0) {
        const miniCart = document.createElement('div');
        miniCart.id = 'mini-floating-cart';
        miniCart.className = 'floating-cart';
        miniCart.onclick = () => showScreen('cart'); 
        
        miniCart.innerHTML = `
            <div class="floating-cart-count">${userCart.length}</div>
            <div class="floating-cart-text">Ver Carrinho ➔</div>
        `;
        
        document.body.appendChild(miniCart);
    }
}

function handlePayment() {
    if (userCart.length === 0) return alert("Adicione itens ao carrinho antes de pagar!");
    
    const btn = document.querySelector('.btn-success');
    btn.innerText = "Conectando ao Gateway de Pagamento Externo...";
    btn.disabled = true;

    setTimeout(() => {
        alert("Sucesso! Pagamento processado pela API externa.");
        const pointsEarned = userCart.reduce((acc, curr) => acc + curr.points, 0);
        userPoints += pointsEarned;
        
        document.getElementById('earned-points').innerText = pointsEarned;
        document.getElementById('total-points').innerText = userPoints;
        document.getElementById('profile-points').innerText = userPoints;
        
        userCart = [];
        const existingFloatingCart = document.getElementById('mini-floating-cart');
        if (existingFloatingCart) existingFloatingCart.remove();
        
        updateCartUI();
        showScreen('status');
        btn.innerText = "Finalizar Pagamento (Externo)";
        btn.disabled = false;
    }, 2000);
}

window.onload = () => {
    if(localStorage.getItem('lgpd-accepted')) {
        document.getElementById('lgpd-banner').classList.add('hidden');
    }
};