document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'scentstory_cart_items';

    const DEFAULT_PRICES = {
        'Amber Glow': 1999,
        'Rose Petal': 1999,
        'Midnight Scent': 2499,
        'Vanilla Dream': 1999,
        'Oud Love': 2999,
        'Jasmine Glow': 2199,
        'Musk Magic': 1799,
        'Forest Rain': 2299,
        'The Signature Gift Box': 3999
    };

    const DEFAULT_IMAGES = {
        'Amber Glow': 'images/perfume-amber.jpg',
        'Rose Petal': 'images/perfume-blush.jpg',
        'Midnight Scent': 'images/perfume-moss.jpg',
        'Vanilla Dream': 'images/hero-perfume.jpg',
        'Oud Love': 'images/perfume-oud.jpg',
        'Jasmine Glow': 'images/perfume-jasmin.jpg',
        'Musk Magic': 'images/perfume-velvet.jpg',
        'Forest Rain': 'images/perfume-foret.jpg',
        'The Signature Gift Box': 'images/gift-box.jpg'
    };

    const headerEl = document.querySelector('.site-header');
    const bagCountEls = document.querySelectorAll('.bag-count');
    const addButtons = document.querySelectorAll('.btn-add:not(.mini-toggle-btn)');
    const moodButtons = document.querySelectorAll('.mood-btn');
    const moodShopButtons = document.querySelectorAll('.mood-shop-btn');
    const productCards = document.querySelectorAll('.product-card');
    const newsletterForm = document.querySelector('.newsletter-form');

    const miniCards = document.querySelectorAll('.mini-choice-card');
    const miniCheckboxes = document.querySelectorAll('.mini-checkbox');
    const miniToggleButtons = document.querySelectorAll('.mini-toggle-btn');
    const miniMessageEl = document.getElementById('mini-builder-message');
    const miniPreviewEl = document.getElementById('mini-set-preview');
    const miniPreviewBottlesEl = document.getElementById('mini-preview-bottles');
    const addMiniSetBtn = document.getElementById('add-mini-set-btn');

    const cartCheckoutView = document.getElementById('cart-checkout-view');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalItems = document.getElementById('cart-total-items');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const openCheckoutBtn = document.getElementById('open-checkout-btn');
    const checkoutPanel = document.getElementById('checkout-form-panel');
    const checkoutForm = document.getElementById('checkout-form');

    const orderSuccessSection = document.getElementById('order-success-section');
    const confirmedOrderId = document.getElementById('confirmed-order-id');
    const confirmedCustomerName = document.getElementById('confirmed-customer-name');
    const confirmedCustomerAddress = document.getElementById('confirmed-customer-address');
    const confirmedPaymentMethod = document.getElementById('confirmed-payment-method');
    const confirmedTotalAmount = document.getElementById('confirmed-total-amount');

    function formatRs(amount) {
        return `Rs. ${Number(amount || 0).toLocaleString('en-US')}`;
    }

    function normalizeCartItems(rawList) {
        if (!Array.isArray(rawList)) {
            return [];
        }

        const grouped = [];
        rawList.forEach((entry) => {
            if (!entry) return;

            if (typeof entry === 'string') {
                const name = entry.trim() || 'ScentStory Fragrance';
                const existing = grouped.find((item) => item.name === name);
                if (existing) {
                    existing.qty += 1;
                } else {
                    grouped.push({
                        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        name,
                        price: DEFAULT_PRICES[name] || 1999,
                        image: DEFAULT_IMAGES[name] || 'images/hero-perfume.jpg',
                        qty: 1
                    });
                }
                return;
            }

            if (typeof entry === 'object') {
                const name = (entry.name || 'ScentStory Fragrance').trim();
                const price = Number(entry.price) || DEFAULT_PRICES[name] || 1999;
                const image = entry.image || DEFAULT_IMAGES[name] || 'images/hero-perfume.jpg';
                const qty = Math.max(1, Number(entry.qty) || 1);
                const existing = grouped.find((item) => item.name === name);
                if (existing) {
                    existing.qty += qty;
                } else {
                    grouped.push({
                        id: entry.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        name,
                        price,
                        image,
                        qty
                    });
                }
            }
        });

        return grouped;
    }

    function getCartItems() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            return normalizeCartItems(JSON.parse(raw));
        } catch {
            return [];
        }
    }

    function saveCartItems(items) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeCartItems(items)));
        } catch {
            // Ignore storage errors in restricted contexts
        }
    }

    function getTotalUnits(items) {
        return items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
    }

    function getTotalPrice(items) {
        return items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
    }

    function addItemToCart(name, price, image) {
        const items = getCartItems();
        const existing = items.find((item) => item.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            items.push({
                id: `${name}-${price}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                name,
                price,
                image,
                qty: 1
            });
        }
        saveCartItems(items);
        renderCartUI();
    }

    function renderCartUI() {
        const items = getCartItems();
        const totalUnits = getTotalUnits(items);
        const totalPrice = getTotalPrice(items);

        bagCountEls.forEach((el) => {
            el.textContent = String(totalUnits);
        });

        if (cartTotalItems) {
            cartTotalItems.textContent = String(totalUnits);
        }

        if (cartTotalAmount) {
            cartTotalAmount.textContent = formatRs(totalPrice);
        }

        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';

            if (items.length === 0) {
                const emptyMsg = document.createElement('p');
                emptyMsg.className = 'scent-notes';
                emptyMsg.textContent = 'Your bag is empty. Add your favourite perfumes from Home or Collections.';
                cartItemsContainer.appendChild(emptyMsg);
            } else {
                items.forEach((item, index) => {
                    const row = document.createElement('div');
                    row.className = 'cart-item-row';

                    const mediaWrap = document.createElement('div');
                    mediaWrap.className = 'cart-item-media';

                    const img = document.createElement('img');
                    img.className = 'cart-item-thumb';
                    img.src = item.image;
                    img.alt = item.name;

                    const textWrap = document.createElement('div');
                    const title = document.createElement('h4');
                    title.className = 'cart-item-title';
                    title.textContent = item.name;

                    const priceLine = document.createElement('p');
                    priceLine.className = 'cart-item-price';
                    priceLine.textContent = `${formatRs(item.price)} each · Subtotal: ${formatRs(item.price * item.qty)}`;

                    textWrap.appendChild(title);
                    textWrap.appendChild(priceLine);
                    mediaWrap.appendChild(img);
                    mediaWrap.appendChild(textWrap);

                    const controls = document.createElement('div');
                    controls.className = 'cart-item-controls';

                    const minusBtn = document.createElement('button');
                    minusBtn.type = 'button';
                    minusBtn.className = 'qty-btn';
                    minusBtn.setAttribute('aria-label', `Decrease quantity of ${item.name}`);
                    minusBtn.textContent = '-';
                    minusBtn.addEventListener('click', () => {
                        const current = getCartItems();
                        if (!current[index]) return;
                        if (current[index].qty > 1) {
                            current[index].qty -= 1;
                        } else {
                            current.splice(index, 1);
                        }
                        saveCartItems(current);
                        renderCartUI();
                    });

                    const qtySpan = document.createElement('span');
                    qtySpan.className = 'qty-value';
                    qtySpan.textContent = String(item.qty);

                    const plusBtn = document.createElement('button');
                    plusBtn.type = 'button';
                    plusBtn.className = 'qty-btn';
                    plusBtn.setAttribute('aria-label', `Increase quantity of ${item.name}`);
                    plusBtn.textContent = '+';
                    plusBtn.addEventListener('click', () => {
                        const current = getCartItems();
                        if (!current[index]) return;
                        current[index].qty += 1;
                        saveCartItems(current);
                        renderCartUI();
                    });

                    const removeBtn = document.createElement('button');
                    removeBtn.type = 'button';
                    removeBtn.className = 'remove-item-btn';
                    removeBtn.textContent = 'Remove';
                    removeBtn.addEventListener('click', () => {
                        const current = getCartItems();
                        current.splice(index, 1);
                        saveCartItems(current);
                        renderCartUI();
                    });

                    controls.appendChild(minusBtn);
                    controls.appendChild(qtySpan);
                    controls.appendChild(plusBtn);
                    controls.appendChild(removeBtn);

                    row.appendChild(mediaWrap);
                    row.appendChild(controls);
                    cartItemsContainer.appendChild(row);
                });
            }
        }
    }

    // Create Search Bar & Account Login Modal once across pages
    let searchDrawer = null;
    let searchInput = null;
    let accountModal = null;

    if (headerEl) {
        searchDrawer = document.createElement('div');
        searchDrawer.className = 'search-drawer';
        searchDrawer.hidden = true;
        searchDrawer.innerHTML = `
      <div class="container search-inner">
        <input
          type="search"
          class="search-input"
          placeholder="Search Rose, Oud, Vanilla..."
          aria-label="Search perfumes"
        />
        <button type="button" class="search-close-btn" aria-label="Close Search">&times;</button>
      </div>
    `;
        headerEl.insertAdjacentElement('afterend', searchDrawer);
        searchInput = searchDrawer.querySelector('.search-input');
        const searchCloseBtn = searchDrawer.querySelector('.search-close-btn');

        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim().toLowerCase();
            productCards.forEach((card) => {
                const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
                const notes = (card.querySelector('.scent-notes')?.textContent || '').toLowerCase();
                const matches = !query || title.includes(query) || notes.includes(query);
                card.style.display = matches ? 'flex' : 'none';
            });
        });

        searchCloseBtn.addEventListener('click', () => {
            searchInput.value = '';
            productCards.forEach((card) => {
                card.style.display = 'flex';
            });
            searchDrawer.classList.remove('open');
            searchDrawer.hidden = true;
        });
    }

    accountModal = document.createElement('div');
    accountModal.className = 'account-modal';
    accountModal.setAttribute('role', 'dialog');
    accountModal.setAttribute('aria-modal', 'true');
    accountModal.innerHTML = `
    <div class="account-box">
      <button type="button" class="account-close-x close-account-btn" aria-label="Close Account">&times;</button>
      <h3 style="font-family: 'Cormorant Garamond', serif; font-size: 1.75rem; margin-bottom: 6px;">My Account</h3>
      <p class="scent-notes" style="margin-bottom: 16px;">Login to see your orders, or create a new account.</p>

      <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px;">
        <button type="button" id="account-mode-login-btn" class="btn btn-dark" style="flex: 1;">LOGIN</button>
        <button type="button" id="account-mode-create-btn" class="btn btn-outline" style="flex: 1;">CREATE ACCOUNT</button>
      </div>

      <p id="account-mode-hint" style="font-size: 0.84rem; color: var(--ink-muted); margin-bottom: 14px;">
        Login with your email and password
      </p>

      <form id="account-auth-form" novalidate>
        <div class="form-field" style="margin-bottom: 12px;">
          <label for="account-email">Email</label>
          <input type="email" id="account-email" class="form-control" placeholder="Enter your email" required />
        </div>
        <div class="form-field" style="margin-bottom: 14px;">
          <label for="account-password">Password</label>
          <input type="password" id="account-password" class="form-control" placeholder="Enter your password" required />
        </div>
        <p id="account-form-msg" class="mini-feedback-msg" style="margin-bottom: 12px;"></p>
        <button type="submit" id="account-submit-btn" class="btn btn-dark" style="width: 100%;">LOGIN</button>
      </form>
    </div>
  `;
    document.body.appendChild(accountModal);

    const searchTrigger = document.querySelector('.icon-btn[aria-label="Search Fragrances"]');
    const userTrigger = document.querySelector('.icon-btn[aria-label="About ScentStory"]');
    const closeAccountBtn = accountModal.querySelector('.close-account-btn');
    const accountModeLoginBtn = accountModal.querySelector('#account-mode-login-btn');
    const accountModeCreateBtn = accountModal.querySelector('#account-mode-create-btn');
    const accountModeHint = accountModal.querySelector('#account-mode-hint');
    const accountSubmitBtn = accountModal.querySelector('#account-submit-btn');
    const accountAuthForm = accountModal.querySelector('#account-auth-form');
    const accountFormMsg = accountModal.querySelector('#account-form-msg');

    if (accountModeLoginBtn && accountModeCreateBtn && accountModeHint && accountSubmitBtn) {
        accountModeLoginBtn.addEventListener('click', () => {
            accountModeLoginBtn.className = 'btn btn-dark';
            accountModeCreateBtn.className = 'btn btn-outline';
            accountModeHint.textContent = 'Login with your email and password';
            accountSubmitBtn.textContent = 'LOGIN';
            if (accountFormMsg) accountFormMsg.textContent = '';
        });

        accountModeCreateBtn.addEventListener('click', () => {
            accountModeCreateBtn.className = 'btn btn-dark';
            accountModeLoginBtn.className = 'btn btn-outline';
            accountModeHint.textContent = 'Create your new account with email and password';
            accountSubmitBtn.textContent = 'CREATE ACCOUNT';
            if (accountFormMsg) accountFormMsg.textContent = '';
        });
    }

    if (accountAuthForm) {
        accountAuthForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const emailVal = (accountModal.querySelector('#account-email')?.value || '').trim();
            const passVal = (accountModal.querySelector('#account-password')?.value || '').trim();
            if (!emailVal || !passVal) {
                if (accountFormMsg) {
                    accountFormMsg.textContent = 'Please enter your email and password.';
                }
                return;
            }
            if (accountFormMsg) {
                accountFormMsg.textContent = '';
            }
            accountModal.classList.remove('open');
            accountAuthForm.reset();
        });
    }

    if (searchTrigger && searchDrawer) {
        searchTrigger.addEventListener('click', (event) => {
            event.preventDefault();
            const willOpen = !searchDrawer.classList.contains('open');
            searchDrawer.hidden = !willOpen;
            searchDrawer.classList.toggle('open', willOpen);
            if (willOpen && searchInput) {
                searchInput.focus();
            }
        });
    }

    if (userTrigger && accountModal) {
        userTrigger.addEventListener('click', (event) => {
            event.preventDefault();
            accountModal.classList.add('open');
        });
    }

    if (closeAccountBtn && accountModal) {
        closeAccountBtn.addEventListener('click', () => {
            accountModal.classList.remove('open');
        });
    }

    accountModal.addEventListener('click', (event) => {
        if (event.target === accountModal) {
            accountModal.classList.remove('open');
        }
    });

    addButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const name = (btn.dataset.name || 'ScentStory Fragrance').trim();
            const price = Number(btn.dataset.price) || DEFAULT_PRICES[name] || 1999;
            const image = btn.dataset.image || DEFAULT_IMAGES[name] || 'images/hero-perfume.jpg';

            addItemToCart(name, price, image);

            const originalText = btn.textContent;
            btn.textContent = 'Added';
            setTimeout(() => {
                btn.textContent = originalText;
            }, 1000);
        });
    });

    // Custom Build Your Own Mini Set Logic
    let selectedMinis = [];

    function syncMiniBuilderUI() {
        miniCards.forEach((card) => {
            const name = card.dataset.miniName;
            const isSelected = selectedMinis.includes(name);
            card.classList.toggle('selected', isSelected);

            const checkbox = card.querySelector('.mini-checkbox');
            if (checkbox) {
                checkbox.checked = isSelected;
            }

            const btn = card.querySelector('.mini-toggle-btn');
            if (btn) {
                btn.textContent = isSelected ? 'SELECTED' : 'SELECT';
            }
        });

        if (miniPreviewEl && miniPreviewBottlesEl) {
            if (selectedMinis.length === 3) {
                miniPreviewEl.hidden = false;
                miniPreviewBottlesEl.innerHTML = '';
                selectedMinis.forEach((miniName) => {
                    const slot = document.createElement('div');
                    slot.className = 'mini-preview-slot';

                    const img = document.createElement('img');
                    img.src = DEFAULT_IMAGES[miniName] || 'images/hero-perfume.jpg';
                    img.alt = `${miniName} 10ml`;

                    const label = document.createElement('span');
                    label.textContent = miniName;

                    slot.appendChild(img);
                    slot.appendChild(label);
                    miniPreviewBottlesEl.appendChild(slot);
                });
            } else {
                miniPreviewEl.hidden = true;
                miniPreviewBottlesEl.innerHTML = '';
            }
        }
    }

    function handleMiniToggle(miniName, sourceCheckbox) {
        const index = selectedMinis.indexOf(miniName);
        if (index > -1) {
            selectedMinis.splice(index, 1);
            if (miniMessageEl) miniMessageEl.textContent = '';
            syncMiniBuilderUI();
            return;
        }

        if (selectedMinis.length >= 3) {
            if (sourceCheckbox) sourceCheckbox.checked = false;
            if (miniMessageEl) miniMessageEl.textContent = 'You can only pick 3';
            return;
        }

        selectedMinis.push(miniName);
        if (miniMessageEl) {
            miniMessageEl.textContent = selectedMinis.length < 3 ? 'Please select 3 minis' : '';
        }
        syncMiniBuilderUI();
    }

    miniCheckboxes.forEach((checkbox) => {
        checkbox.addEventListener('change', () => {
            handleMiniToggle(checkbox.value, checkbox);
        });
    });

    miniToggleButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const miniName = btn.dataset.miniName;
            const checkbox = document.querySelector(`.mini-checkbox[value="${miniName}"]`);
            handleMiniToggle(miniName, checkbox);
        });
    });

    if (addMiniSetBtn) {
        addMiniSetBtn.addEventListener('click', () => {
            if (selectedMinis.length !== 3) {
                if (miniMessageEl) miniMessageEl.textContent = 'Please select 3 minis';
                return;
            }

            const customSetName = `Custom Mini Set (3 x 10ml): ${selectedMinis.join(', ')}`;
            const firstMiniImg = DEFAULT_IMAGES[selectedMinis[0]] || 'images/hero-perfume.jpg';
            addItemToCart(customSetName, 1499, firstMiniImg);

            if (miniMessageEl) miniMessageEl.textContent = '';
            selectedMinis = [];
            syncMiniBuilderUI();

            const originalText = addMiniSetBtn.textContent;
            addMiniSetBtn.textContent = 'ADDED TO CART';
            setTimeout(() => {
                addMiniSetBtn.textContent = originalText;
            }, 1100);
        });
    }

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            saveCartItems([]);
            renderCartUI();
        });
    }

    if (openCheckoutBtn && checkoutPanel) {
        openCheckoutBtn.addEventListener('click', () => {
            const currentItems = getCartItems();
            if (currentItems.length === 0) {
                alert('Please add at least one item to your bag before checkout.');
                return;
            }
            checkoutPanel.hidden = false;
            checkoutPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    function setFieldError(key, message) {
        const el = document.querySelector(`[data-error-for="${key}"]`);
        if (el) {
            el.textContent = message;
        }
    }

    if (checkoutForm) {
        const paymentRadios = checkoutForm.querySelectorAll('input[name="paymentMethod"]');
        const jazzcashDetails = document.getElementById('jazzcash-details');
        const bankTransferDetails = document.getElementById('bank-transfer-details');

        function togglePaymentExtraFields() {
            const selected = checkoutForm.querySelector('input[name="paymentMethod"]:checked')?.value || '';
            if (jazzcashDetails) jazzcashDetails.hidden = selected !== 'JazzCash';
            if (bankTransferDetails) bankTransferDetails.hidden = selected !== 'Bank Transfer';
            setFieldError('jazzcash-number', '');
            setFieldError('jazzcash-tid', '');
            setFieldError('bank-account-title', '');
            setFieldError('bank-reference', '');
        }

        paymentRadios.forEach((radio) => {
            radio.addEventListener('change', togglePaymentExtraFields);
        });
        togglePaymentExtraFields();

        checkoutForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const currentItems = getCartItems();
            if (currentItems.length === 0) {
                alert('Your cart is empty. Please add items before placing an order.');
                return;
            }

            const nameInput = document.getElementById('customer-name');
            const phoneInput = document.getElementById('customer-phone');
            const emailInput = document.getElementById('customer-email');
            const addressInput = document.getElementById('customer-address');
            const cityInput = document.getElementById('customer-city');
            const postalInput = document.getElementById('customer-postal');
            const paymentChecked = checkoutForm.querySelector('input[name="paymentMethod"]:checked');

            const fieldsToCheck = [
                { key: 'customer-name', input: nameInput },
                { key: 'customer-phone', input: phoneInput },
                { key: 'customer-email', input: emailInput },
                { key: 'customer-address', input: addressInput },
                { key: 'customer-city', input: cityInput },
                { key: 'customer-postal', input: postalInput }
            ];

            let isValid = true;
            let firstInvalidInput = null;

            fieldsToCheck.forEach(({ key, input }) => {
                const value = (input?.value || '').trim();
                if (!value) {
                    setFieldError(key, 'Please fill this field');
                    isValid = false;
                    if (!firstInvalidInput && input) {
                        firstInvalidInput = input;
                    }
                } else {
                    setFieldError(key, '');
                }
            });

            if (!paymentChecked) {
                setFieldError('payment-method', 'Please fill this field');
                isValid = false;
            } else {
                setFieldError('payment-method', '');
            }

            const selectedPayment = paymentChecked?.value || '';
            const jazzcashNumberInput = document.getElementById('jazzcash-number');
            const jazzcashTidInput = document.getElementById('jazzcash-tid');
            const bankTitleInput = document.getElementById('bank-account-title');
            const bankRefInput = document.getElementById('bank-reference');

            if (selectedPayment === 'JazzCash') {
                [
                    { key: 'jazzcash-number', input: jazzcashNumberInput },
                    { key: 'jazzcash-tid', input: jazzcashTidInput }
                ].forEach(({ key, input }) => {
                    if (!(input?.value || '').trim()) {
                        setFieldError(key, 'Please fill this field');
                        isValid = false;
                        if (!firstInvalidInput && input) firstInvalidInput = input;
                    } else {
                        setFieldError(key, '');
                    }
                });
            } else if (selectedPayment === 'Bank Transfer') {
                [
                    { key: 'bank-account-title', input: bankTitleInput },
                    { key: 'bank-reference', input: bankRefInput }
                ].forEach(({ key, input }) => {
                    if (!(input?.value || '').trim()) {
                        setFieldError(key, 'Please fill this field');
                        isValid = false;
                        if (!firstInvalidInput && input) firstInvalidInput = input;
                    } else {
                        setFieldError(key, '');
                    }
                });
            }

            if (!isValid) {
                if (firstInvalidInput) {
                    firstInvalidInput.focus();
                }
                return;
            }

            let paymentSummary = selectedPayment;
            if (selectedPayment === 'JazzCash') {
                paymentSummary = `JazzCash (TID: ${jazzcashTidInput.value.trim()})`;
            } else if (selectedPayment === 'Bank Transfer') {
                paymentSummary = `Bank Transfer (Reference: ${bankRefInput.value.trim()})`;
            }

            const orderTotal = getTotalPrice(currentItems);
            const randomNum = Math.floor(1000 + Math.random() * 9000);
            const orderId = `#SS-${randomNum}`;
            const fullAddress = `${addressInput.value.trim()}, ${cityInput.value.trim()} (${postalInput.value.trim()})`;

            if (confirmedOrderId) confirmedOrderId.textContent = orderId;
            if (confirmedCustomerName) confirmedCustomerName.textContent = nameInput.value.trim();
            if (confirmedCustomerAddress) confirmedCustomerAddress.textContent = fullAddress;
            if (confirmedPaymentMethod) confirmedPaymentMethod.textContent = paymentSummary;
            if (confirmedTotalAmount) confirmedTotalAmount.textContent = formatRs(orderTotal);

            saveCartItems([]);
            renderCartUI();

            if (cartCheckoutView) cartCheckoutView.hidden = true;
            if (checkoutPanel) checkoutPanel.hidden = true;
            if (orderSuccessSection) {
                orderSuccessSection.hidden = false;
                orderSuccessSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    function applyMoodFilter(selectedMood) {
        moodButtons.forEach((item) => {
            item.classList.toggle('active', item.dataset.filter === selectedMood);
        });

        productCards.forEach((card) => {
            const cardMood = card.dataset.mood;
            const shouldShow = selectedMood === 'all' || cardMood === selectedMood;
            card.style.display = shouldShow ? 'flex' : 'none';
        });
    }

    moodButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            applyMoodFilter(btn.dataset.filter);
        });
    });

    moodShopButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            applyMoodFilter(filter);
            const bestSellersSection = document.getElementById('best-sellers');
            if (bestSellersSection) {
                bestSellersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = newsletterForm.querySelector('input[type="email"]');
            if (input && input.value.trim()) {
                input.value = '';
                alert('Thank you for subscribing to ScentStory.');
            }
        });
    }

    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNavDrawer = document.getElementById('mobile-nav-drawer');

    if (mobileMenuBtn && mobileNavDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = mobileNavDrawer.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });

        mobileNavDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                mobileNavDrawer.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Custom Build Your Own Gift Box Logic
    const giftPerfumeCards = document.querySelectorAll('.gift-perfume-card');
    const giftAddCardCheckbox = document.getElementById('gift-add-card-checkbox');
    const giftCardOptions = document.getElementById('gift-card-options');
    const giftCardDesignBtns = document.querySelectorAll('.gift-card-design-btn');
    const giftCardMessageInput = document.getElementById('gift-card-message');
    const giftCardLivePreview = document.getElementById('gift-card-live-preview');
    const giftCardPreviewText = document.getElementById('gift-card-preview-text');
    const giftPreviewPerfumeSlot = document.getElementById('gift-preview-perfume-slot');
    const giftPreviewPerfumeImg = document.getElementById('gift-preview-perfume-img');
    const giftPreviewPerfumeLabel = document.getElementById('gift-preview-perfume-label');
    const giftPreviewCardSlot = document.getElementById('gift-preview-card-slot');
    const giftPreviewMiniCard = document.getElementById('gift-preview-mini-card');
    const giftPreviewMiniCardText = document.getElementById('gift-preview-mini-card-text');
    const giftPreviewCardLabel = document.getElementById('gift-preview-card-label');
    const giftPriceBreakdown = document.getElementById('gift-price-breakdown');
    const giftTotalPriceEl = document.getElementById('gift-total-price');
    const giftBuilderError = document.getElementById('gift-builder-error');
    const addCustomGiftBoxBtn = document.getElementById('add-custom-gift-box-btn');

    let selectedGiftPerfume = null;
    let selectedCardStyle = 'pink';
    let selectedCardLabel = 'Pink Floral Card';

    function syncGiftBoxUI() {
        giftPerfumeCards.forEach((card) => {
            const isSelected = selectedGiftPerfume && card.dataset.giftName === selectedGiftPerfume.name;
            card.classList.toggle('selected', Boolean(isSelected));
        });

        const includeCard = Boolean(giftAddCardCheckbox && giftAddCardCheckbox.checked);
        if (giftCardOptions) {
            giftCardOptions.hidden = !includeCard;
        }

        const msg = (giftCardMessageInput?.value || '').trim();
        if (giftCardLivePreview) {
            giftCardLivePreview.className = `gift-card-live-preview card-theme-${selectedCardStyle}`;
            const tag = giftCardLivePreview.querySelector('.gift-card-preview-tag');
            if (tag) tag.textContent = selectedCardLabel;
        }
        if (giftCardPreviewText) {
            giftCardPreviewText.textContent = msg || 'Your message will appear here...';
        }

        if (giftPreviewPerfumeSlot && giftPreviewPerfumeImg && giftPreviewPerfumeLabel) {
            if (selectedGiftPerfume) {
                giftPreviewPerfumeSlot.hidden = false;
                giftPreviewPerfumeImg.src = selectedGiftPerfume.image;
                giftPreviewPerfumeLabel.textContent = `${selectedGiftPerfume.name} (${formatRs(selectedGiftPerfume.price)})`;
            } else {
                giftPreviewPerfumeSlot.hidden = true;
            }
        }

        if (giftPreviewCardSlot && giftPreviewMiniCard && giftPreviewMiniCardText && giftPreviewCardLabel) {
            if (includeCard) {
                giftPreviewCardSlot.hidden = false;
                giftPreviewMiniCard.className = `gift-preview-mini-card card-theme-${selectedCardStyle}`;
                giftPreviewMiniCardText.textContent = msg || 'Free Card';
                giftPreviewCardLabel.textContent = selectedCardLabel;
            } else {
                giftPreviewCardSlot.hidden = true;
            }
        }

        if (giftPriceBreakdown && giftTotalPriceEl) {
            if (selectedGiftPerfume) {
                const total = selectedGiftPerfume.price + 300;
                giftPriceBreakdown.textContent = `${selectedGiftPerfume.name} (${formatRs(selectedGiftPerfume.price)}) + Gift Box (Rs. 300)`;
                giftTotalPriceEl.textContent = `Total: ${formatRs(total)}`;
            } else {
                giftPriceBreakdown.textContent = 'Choose 1 perfume to see total';
                giftTotalPriceEl.textContent = 'Total: Rs. 300';
            }
        }
    }

    giftPerfumeCards.forEach((card) => {
        card.addEventListener('click', () => {
            selectedGiftPerfume = {
                name: card.dataset.giftName,
                price: Number(card.dataset.giftPrice) || 1999,
                image: card.dataset.giftImg || 'images/gift-box.jpg'
            };
            if (giftBuilderError) giftBuilderError.textContent = '';
            syncGiftBoxUI();
        });
    });

    if (giftAddCardCheckbox) {
        giftAddCardCheckbox.addEventListener('change', syncGiftBoxUI);
    }

    giftCardDesignBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            giftCardDesignBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            selectedCardStyle = btn.dataset.cardStyle || 'pink';
            selectedCardLabel = btn.dataset.cardLabel || 'Pink Floral Card';
            syncGiftBoxUI();
        });
    });

    if (giftCardMessageInput) {
        giftCardMessageInput.addEventListener('input', syncGiftBoxUI);
    }

    if (addCustomGiftBoxBtn) {
        addCustomGiftBoxBtn.addEventListener('click', () => {
            if (!selectedGiftPerfume) {
                if (giftBuilderError) {
                    giftBuilderError.textContent = 'Please choose 1 perfume for your gift box';
                }
                return;
            }

            const includeCard = Boolean(giftAddCardCheckbox && giftAddCardCheckbox.checked);
            const msg = (giftCardMessageInput?.value || '').trim();
            let itemName = `Gift Box - ${selectedGiftPerfume.name}`;
            if (includeCard) {
                itemName += msg ? ` + Card: ${msg}` : ` + ${selectedCardLabel}`;
            }

            const totalPrice = selectedGiftPerfume.price + 300;
            addItemToCart(itemName, totalPrice, 'images/gift-box.jpg');

            if (giftBuilderError) giftBuilderError.textContent = '';
            const originalText = addCustomGiftBoxBtn.textContent;
            addCustomGiftBoxBtn.textContent = 'ADDED TO CART';
            setTimeout(() => {
                addCustomGiftBoxBtn.textContent = originalText;
            }, 1100);
        });
    }

    const contactWhatsappForm = document.getElementById('contact-whatsapp-form');
    if (contactWhatsappForm) {
        contactWhatsappForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const nameVal = (document.getElementById('contact-name')?.value || '').trim();
            const msgVal = (document.getElementById('contact-message')?.value || '').trim();
            const textParts = [];
            if (nameVal) textParts.push(`Hi ScentStory, I am ${nameVal}.`);
            if (msgVal) textParts.push(msgVal);
            if (textParts.length === 0) textParts.push('Hi ScentStory, I have a question about your perfumes.');
            const waUrl = `https://wa.me/923000000000?text=${encodeURIComponent(textParts.join(' '))}`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');
        });
    }

    renderCartUI();
    syncMiniBuilderUI();
    syncGiftBoxUI();
});
