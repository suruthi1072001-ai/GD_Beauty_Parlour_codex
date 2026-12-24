(function () {
  'use strict';
  var cartKey = 'gdBeautyCart';
  var memoryCart = [];
  var toastTimer;
  var cartMessages = window.gdBeautyResources.cartMessages;
  var controlLabels = window.gdBeautyResources.controlLabels;

  function localizeControls() {
    var language = 'en';
    try { language = localStorage.getItem('gdBeautyLanguage') || 'en'; } catch (error) { /* Use English when storage is unavailable. */ }
    var labels = controlLabels[language] || controlLabels.en;
    document.querySelectorAll('[data-quantity-action="decrease"]').forEach(function (button) { button.setAttribute('aria-label', labels[0]); });
    document.querySelectorAll('[data-quantity-action="increase"]').forEach(function (button) { button.setAttribute('aria-label', labels[1]); });
  }

  function readCart() {
    try {
      var cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
      if (!Array.isArray(cart)) return [];
      var changed = false;
      cart.forEach(function (item) {
        var canonical = canonicalServiceName(item.name);
        if (canonical !== item.name) { item.name = canonical; changed = true; }
      });
      if (changed) localStorage.setItem(cartKey, JSON.stringify(cart));
      memoryCart = cart;
      return cart;
    } catch (error) { return memoryCart; }
  }

  function writeCart(cart) {
    memoryCart = cart;
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch (error) { /* Keep this page usable when storage is unavailable. */ }
  }

  function feedback(message) {
    var toast = document.querySelector('.cart-feedback');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'cart-feedback';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2200);
  }

  function formatPrice(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  }

  function translateUi(key) {
    var language = 'en';
    try { language = localStorage.getItem('gdBeautyLanguage') || 'en'; } catch (error) { /* Use English when storage is unavailable. */ }
    var resources = window.gdBeautyResources || {};
    return ((resources.textTranslations || {})[language] || {})[key] || ((resources.extraTranslations || {})[language] || {})[key] || key;
  }

  function canonicalServiceName(name) {
    var resources = window.gdBeautyResources || {};
    var languageMaps = [resources.textTranslations || {}, resources.extraTranslations || {}, resources.serviceNamesForWhatsApp || {}];
    var languages = ['ta', 'hi'];
    for (var i = 0; i < languageMaps.length; i += 1) {
      for (var j = 0; j < languages.length; j += 1) {
        var map = languageMaps[i][languages[j]] || {};
        var englishName = Object.keys(map).find(function (key) { return map[key] === name; });
        if (englishName) return englishName;
      }
    }
    return name;
  }

  function localizedServiceName(name) {
    var resources = window.gdBeautyResources || {};
    var language = 'en';
    try { language = localStorage.getItem('gdBeautyLanguage') || 'en'; } catch (error) { /* Use English when storage is unavailable. */ }
    var canonical = canonicalServiceName(name);
    var maps = [resources.textTranslations || {}, resources.extraTranslations || {}, resources.serviceNamesForWhatsApp || {}];
    for (var i = 0; i < maps.length; i += 1) {
      var translated = ((maps[i][language] || {})[canonical]);
      if (translated) return translated;
    }
    return canonical;
  }

  function localizedDuration(duration) {
    var raw = String(duration || '');
    var minutes = raw.match(/\d+/);
    if (minutes && (/^\d+$/.test(raw) || /min|நிமிட|मिनट/i.test(raw))) return minutes[0] + ' ' + translateUi('min');
    return raw || translateUi('Duration varies');
  }

  function refreshCartUI() {
    var cart = readCart();
    var quantity = cart.reduce(function (sum, item) { return sum + (Number(item.quantity) || 0); }, 0);
    document.querySelectorAll('.cart-count').forEach(function (badge) {
      badge.textContent = quantity;
      badge.hidden = quantity === 0;
    });
    var list = document.getElementById('cartItems');
    if (!list) return;
    var total = cart.reduce(function (sum, item) { return sum + (Number(item.price) || 0) * (Number(item.quantity) || 0); }, 0);
    var itemCount = document.getElementById('cartItemCount');
    var totalLabel = document.getElementById('cartTotal');
    var checkout = document.getElementById('cartCheckout');
    if (itemCount) itemCount.textContent = quantity;
    if (totalLabel) totalLabel.textContent = formatPrice(total);
    if (checkout) { checkout.classList.toggle('is-disabled', quantity === 0); checkout.disabled = quantity === 0; }
    list.replaceChildren();
    if (!cart.length) {
      var empty = document.createElement('div');
      empty.className = 'cart-empty';
      empty.innerHTML = '<i class="bi bi-bag"></i><h3>' + translateUi('Your cart is waiting') + '</h3><p>' + translateUi('Add a service to see its price and total here.') + '</p><a class="button-outline wine-outline" href="services.html">' + translateUi('Explore services') + '</a>';
      list.appendChild(empty);
      return;
    }
    cart.forEach(function (item, index) {
      var row = document.createElement('article');
      row.className = 'cart-line-item';
      var details = document.createElement('div'); details.className = 'cart-line-details';
      var name = document.createElement('h3'); name.textContent = localizedServiceName(item.name);
      var meta = document.createElement('p'); meta.textContent = formatPrice(item.price) + ' ' + translateUi('each') + ' · ' + localizedDuration(item.duration);
      details.append(name, meta);
      var controls = document.createElement('div'); controls.className = 'cart-line-controls';
      var stepper = document.createElement('div'); stepper.className = 'quantity-stepper';
      var down = document.createElement('button'); down.type='button'; down.className='quantity-button'; down.textContent='−'; down.setAttribute('aria-label','Decrease quantity'); down.dataset.cartPageAction='decrease'; down.dataset.index=index;
      var count = document.createElement('span'); count.className='quantity-value'; count.textContent=item.quantity;
      var up = document.createElement('button'); up.type='button'; up.className='quantity-button'; up.textContent='+'; up.setAttribute('aria-label','Increase quantity'); up.dataset.cartPageAction='increase'; up.dataset.index=index;
      stepper.append(down,count,up);
      var subtotal=document.createElement('strong'); subtotal.className='cart-line-subtotal'; subtotal.textContent=formatPrice(item.price*item.quantity);
      var remove=document.createElement('button'); remove.type='button'; remove.className='cart-remove-button'; remove.textContent=translateUi('Remove'); remove.dataset.cartPageAction='remove'; remove.dataset.index=index;
      controls.append(stepper,subtotal,remove); row.append(details,controls); list.appendChild(row);
    });
  }

  document.addEventListener('click', function (event) {
    var cartAction = event.target.closest('[data-cart-page-action]');
    if (cartAction) {
      var cart = readCart(); var index = Number(cartAction.dataset.index);
      if (cartAction.dataset.cartPageAction === 'remove') cart.splice(index, 1);
      else if (cart[index]) {
        cart[index].quantity += cartAction.dataset.cartPageAction === 'increase' ? 1 : -1;
        if (cart[index].quantity <= 0) cart.splice(index, 1);
      }
      writeCart(cart); refreshCartUI(); return;
    }
    if (event.target.closest('#cartClear')) { writeCart([]); refreshCartUI(); return; }
    if (event.target.closest('#cartCheckout')) { event.preventDefault(); return; }
    var quantityButton = event.target.closest('[data-quantity-action]');
    if (quantityButton) {
      var card = quantityButton.closest('.facial-service-card');
      var value = card.querySelector('.quantity-value');
      var addButton = card.querySelector('[data-cart-action="add"]');
      var quantity = Number(value.textContent) || 0;
      quantity = quantityButton.getAttribute('data-quantity-action') === 'increase' ? quantity + 1 : Math.max(0, quantity - 1);
      value.textContent = quantity;
      card.querySelector('[data-quantity-action="decrease"]').disabled = quantity === 0;
      addButton.disabled = quantity === 0;
      return;
    }

    var addButton = event.target.closest('[data-cart-action="add"]');
    if (!addButton || addButton.disabled) return;
    var serviceCard = addButton.closest('.facial-service-card');
    var serviceName = canonicalServiceName(serviceCard.querySelector('h3').textContent.trim());
    var quantity = Number(serviceCard.querySelector('.quantity-value').textContent) || 0;
    var price = Number(serviceCard.querySelector('.facial-service-meta strong').textContent.replace(/[^0-9]/g, '')) || 0;
    var durationText = serviceCard.querySelectorAll('.facial-service-meta strong')[1].textContent;
    var cart = readCart();
    var existingItem = cart.find(function (item) { return canonicalServiceName(item.name) === serviceName; });
    if (existingItem) existingItem.quantity += quantity;
    else cart.push({ name: serviceName, price: price, duration: (durationText.match(/\d+/) || [''])[0], quantity: quantity });
    writeCart(cart);
    refreshCartUI();
    var language = 'en';
    try { language = localStorage.getItem('gdBeautyLanguage') || 'en'; } catch (error) { /* Use English when storage is unavailable. */ }
    feedback((cartMessages[language] || cartMessages.en).replace('{name}', localizedServiceName(serviceName)).replace('{quantity}', quantity));
    serviceCard.querySelector('.quantity-value').textContent = '0';
    serviceCard.querySelector('[data-quantity-action="decrease"]').disabled = true;
    addButton.disabled = true;
  });

  var checkoutStartX=0,checkoutStartY=0,checkoutDragging=false;
  var checkout=document.getElementById('cartCheckout');
  if(checkout){
    checkout.addEventListener('pointerdown',function(event){
      if(!readCart().length||!event.target.closest('.swipe-checkout-thumb')||(event.pointerType==='mouse'&&event.button!==0))return;
      checkoutDragging=true;checkoutStartX=event.clientX;checkoutStartY=event.clientY;
      checkout.classList.add('is-swiping');
      if(event.cancelable)event.preventDefault();
      if(checkout.setPointerCapture)checkout.setPointerCapture(event.pointerId);
    });
    checkout.addEventListener('pointermove',function(event){
      if(!checkoutDragging)return;
      var dx=Math.max(0,event.clientX-checkoutStartX),dy=Math.abs(event.clientY-checkoutStartY);
      if(dy>dx+12){checkoutDragging=false;checkout.classList.remove('is-swiping');checkout.style.removeProperty('--swipe-progress');return;}
      var max=checkout.clientWidth-checkout.querySelector('.swipe-checkout-thumb').offsetWidth-8;
      var progress=Math.min(dx,Math.max(0,max));
      checkout.style.setProperty('--swipe-progress',progress+'px');
      if(event.cancelable)event.preventDefault();
    });
    function finishCheckoutSwipe(event){
      if(!checkoutDragging)return;
      checkoutDragging=false;checkout.classList.remove('is-swiping');
      var dx=event.clientX-checkoutStartX;
      var thumb=checkout.querySelector('.swipe-checkout-thumb');
      var max=Math.max(0,checkout.clientWidth-thumb.offsetWidth-8);
      if(dx>=max*.82&&readCart().length){checkout.style.setProperty('--swipe-progress',max+'px');checkout.classList.add('is-complete');window.setTimeout(function(){window.location.href='booking.html';},220);}
      else checkout.style.removeProperty('--swipe-progress');
    }
    checkout.addEventListener('pointerup',finishCheckoutSwipe);
    checkout.addEventListener('pointercancel',function(){checkoutDragging=false;checkout.classList.remove('is-swiping');checkout.style.removeProperty('--swipe-progress');});
    checkout.addEventListener('keydown',function(event){if((event.key==='Enter'||event.key===' ')&&readCart().length){event.preventDefault();window.location.href='booking.html';}});
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-cart-action="add"]').forEach(function (button) { button.disabled = true; });
    localizeControls();
    refreshCartUI();
  });
  document.addEventListener('gdBeautyLanguageChanged', function () { localizeControls(); refreshCartUI(); });
  window.addEventListener('storage', function (event) { if (event.key === cartKey) refreshCartUI(); });
}());
