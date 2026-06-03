let currentResults = [];

let map = null;
let pharmacyMarkers = [];

const drugInput        = document.getElementById('drugInput');
const citySelect       = document.getElementById('citySelect');
const stockToggle      = document.getElementById('stockToggle');
const autocompleteList = document.getElementById('autocompleteList');
const resultsSection   = document.getElementById('resultsSection');
const resultsGrid      = document.getElementById('resultsGrid');
const resultsTitle     = document.getElementById('resultsTitle');
const resultsCount     = document.getElementById('resultsCount');
const loader           = document.getElementById('loader');
const emptyState       = document.getElementById('emptyState');
const sortSelect       = document.getElementById('sortSelect');

window.addEventListener('scroll', () => {
  const header = document.getElementById('header');
  if (window.scrollY > 20) {
    header.classList.add('scrolled');   
  } else {
    header.classList.remove('scrolled');
  }
});


document.getElementById('hamburger').addEventListener('click', () => {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('open');
});

function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
}


function scrollToSearch() {
  document.getElementById('search-section').scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });

  setTimeout(() => drugInput.focus(), 400);
}


let debounceTimer = null;  
drugInput.addEventListener('input', () => {
  const query = drugInput.value.trim();

  clearTimeout(debounceTimer);

  if (query.length < 2) {
    hideAutocomplete();
    return;
  }

  debounceTimer = setTimeout(() => fetchSuggestions(query), 300);
});

async function fetchSuggestions(query) {
  try {
    const response = await fetch(`/api/drugs/suggest?q=${encodeURIComponent(query)}`);

    const suggestions = await response.json();

    renderAutocomplete(suggestions);
  } catch (err) {
    console.error('Autocomplete error:', err);
  }
}

function renderAutocomplete(suggestions) {
  if (suggestions.length === 0) {
    hideAutocomplete();
    return;
  }

  autocompleteList.innerHTML = suggestions
    .map(drug => `<li onclick="selectSuggestion('${drug}')">${drug}</li>`)
    .join('');

  autocompleteList.classList.add('open');
}

function selectSuggestion(drug) {
  drugInput.value = drug; 
  hideAutocomplete();
  performSearch();
}

function hideAutocomplete() {
  autocompleteList.classList.remove('open');
  autocompleteList.innerHTML = '';
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-input-wrap')) {
    hideAutocomplete();
  }
});

drugInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    hideAutocomplete();
    performSearch();
  }
});


async function performSearch() {
  const drug     = drugInput.value.trim();
  const city     = citySelect.value;
  const inStock  = stockToggle.checked;

  if (!drug) {
    drugInput.focus();
    drugInput.style.border = '2px solid var(--red)';
    setTimeout(() => drugInput.style.border = '', 1200);
    return;
  }

  hideAutocomplete();

  resultsSection.style.display = 'block';

  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

  loader.style.display = 'block';
  emptyState.style.display = 'none';
  resultsGrid.innerHTML = '';
  resultsTitle.textContent = `Results for "${drug}"`;

  let url = `/api/search?drug=${encodeURIComponent(drug)}`;
  if (city)    url += `&city=${encodeURIComponent(city)}`;
  if (inStock) url += `&in_stock=true`;

  try {
    const response = await fetch(url);
    const data     = await response.json();

    loader.style.display = 'none';

    if (!data.results || data.results.length === 0) {
      emptyState.style.display = 'block';
      resultsCount.textContent = '0 pharmacies found';
      return;
    }

    currentResults = data.results;

    resultsCount.textContent = `${data.count} pharmacy match${data.count !== 1 ? 'es' : ''} found`;

    renderResultCards(currentResults);

  } catch (err) {
    loader.style.display = 'none';
    console.error('Search error:', err);
    resultsGrid.innerHTML = `<p style="color:var(--red)">Something went wrong. Please try again.</p>`;
  }
}

function renderResultCards(results) {
  resultsGrid.innerHTML = results.map((r, index) => `
    <div class="result-card ${r.in_stock ? '' : 'out-of-stock'}"
         style="animation-delay: ${index * 60}ms">

      <div class="card-top">
        <div>
          <div class="card-pharmacy-name">${r.pharmacy_name}</div>
          <div class="card-address">📍 ${r.address}</div>
        </div>
        <div class="card-rating">⭐ ${r.rating}</div>
      </div>

      <div class="card-drug-info">
        <div>
          <div class="drug-label">Drug</div>
          <div class="drug-value">${r.drug_name}</div>
          <div class="drug-brand">${r.drug_brand}</div>
        </div>
        <div class="drug-price">₦${r.price.toLocaleString()}</div>
      </div>

      <span class="stock-badge ${r.in_stock ? 'in' : 'out'}">
        ${r.in_stock ? '✓ In Stock' : '✗ Out of Stock'}
      </span>

      <div class="card-meta">
        <span>🕐 ${r.hours}</span>
        <span>${r.open_now
          ? '<span style="color:var(--green)">● Open Now</span>'
          : '<span style="color:var(--red)">● Closed</span>'}</span>
      </div>

      <div class="card-actions">
        <button class="btn-call" onclick="callPharmacy('${r.phone}')">
          📞 Call
        </button>
        <button class="btn-reserve"
                ${r.in_stock ? '' : 'disabled'}
                onclick="openReserveModal(${r.pharmacy_id}, '${r.drug_name}', '${r.pharmacy_name}', ${r.price})">
          ${r.in_stock ? 'Reserve' : 'Unavailable'}
        </button>
      </div>
    </div>
  `).join('');
}


function sortResults() {
  if (currentResults.length === 0) return;

  const sortBy = sortSelect.value;

  const sorted = currentResults.slice().sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.price - b.price;          
      case 'price_desc':
        return b.price - a.price;          
      case 'rating':
        return b.rating - a.rating;        
      case 'stock':
      default:
        return (b.in_stock ? 1 : 0) - (a.in_stock ? 1 : 0) || b.rating - a.rating;
    }
  });

  renderResultCards(sorted);
}


function quickSearch(drugName) {
  drugInput.value = drugName;
  scrollToSearch();
  setTimeout(performSearch, 300); 
}


function callPharmacy(phone) {
  window.location.href = `tel:${phone}`;
}


function openReserveModal(pharmacyId, drugName, pharmacyName, price) {
  document.getElementById('reserveDrugName').value   = drugName;
  document.getElementById('reservePharmacyId').value = pharmacyId;

  document.getElementById('modalDrugInfo').textContent =
    `${drugName} at ${pharmacyName} — ₦${price.toLocaleString()}`;

  document.getElementById('reserveName').value  = '';
  document.getElementById('reservePhone').value = '';
  document.getElementById('reservationSuccess').style.display = 'none';

  document.getElementById('reserveModal').style.display = 'flex';
  document.body.style.overflow = 'hidden'; 
}

function closeReserveModal() {
  document.getElementById('reserveModal').style.display = 'none';
  document.body.style.overflow = '';
}


async function submitReservation() {
  const name        = document.getElementById('reserveName').value.trim();
  const phone       = document.getElementById('reservePhone').value.trim();
  const drugName    = document.getElementById('reserveDrugName').value;
  const pharmacyId  = parseInt(document.getElementById('reservePharmacyId').value);

  if (!name || !phone) {
    alert('Please fill in your name and phone number.');
    return;
  }

  try {
    const response = await fetch('/api/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ name, phone, drug_name: drugName, pharmacy_id: pharmacyId })
    });

    const data = await response.json();

    if (data.success) {
      document.getElementById('successMessage').textContent = data.message;
      document.getElementById('reservationSuccess').style.display = 'block';

      setTimeout(closeReserveModal, 3000);
    } else {
      alert('Something went wrong. Please try again.');
    }
  } catch (err) {
    console.error('Reservation error:', err);
    alert('Network error. Please try again.');
  }
}


function openJoinModal() {
  document.getElementById('joinModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeJoinModal() {
  document.getElementById('joinModal').style.display = 'none';
  document.body.style.overflow = '';
}

async function submitJoinRequest() {
  const pharmacyName  = document.getElementById('joinPharmacyName').value.trim();
  const contactName   = document.getElementById('joinContactName').value.trim();
  const phone         = document.getElementById('joinPhone').value.trim();

  if (!pharmacyName || !contactName || !phone) {
    alert('Please fill in all fields.');
    return;
  }

  document.getElementById('joinSuccess').style.display = 'block';
  setTimeout(closeJoinModal, 3000);
}


function closeModal(event) {
  if (event.target === event.currentTarget) {
    closeReserveModal();
    closeJoinModal();
  }
}


function initMap() {
  map = L.map('map').setView([6.5244, 3.3792], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 18
  }).addTo(map);

  loadPharmacyMarkers();
}

async function loadPharmacyMarkers() {
  try {
    const response  = await fetch('/api/pharmacies');
    const pharmacies = await response.json();

    pharmacies.forEach(pharmacy => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="
          background: var(--green, #00b87a);
          color: white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          width: 36px; height: 36px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem;
          box-shadow: 0 4px 12px rgba(0,184,122,0.4);
          border: 2px solid white;
        ">💊</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -40]
      });

      const marker = L.marker([pharmacy.lat, pharmacy.lng], { icon })
        .addTo(map);

      marker.bindPopup(`
        <div style="font-family: 'DM Sans', sans-serif; min-width: 200px; padding: 4px">
          <strong style="font-size: 1rem; color: #0d1b2a">${pharmacy.name}</strong><br/>
          <span style="color: #94a3b8; font-size: 0.82rem">📍 ${pharmacy.address}</span><br/><br/>
          <span style="color: ${pharmacy.open_now ? '#00b87a' : '#ef4444'}; font-weight: 600">
            ${pharmacy.open_now ? '● Open Now' : '● Closed'}
          </span>
          &nbsp;·&nbsp;
          <span style="color: #f59e0b">⭐ ${pharmacy.rating}</span><br/>
          <span style="font-size: 0.82rem; color: #94a3b8">${pharmacy.hours}</span><br/><br/>
          <a href="tel:${pharmacy.phone}"
             style="background: #00b87a; color: white; padding: 7px 14px; border-radius: 8px;
                    font-size: 0.85rem; font-weight: 600; text-decoration: none">
            📞 Call
          </a>
        </div>
      `);

      pharmacyMarkers.push(marker);
    });

  } catch (err) {
    console.error('Failed to load pharmacy markers:', err);
  }
}


function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);       }
    });
  }, {
    threshold: 0.12  
  });

  revealElements.forEach(el => observer.observe(el));
}


function setupRevealAnimations() {
  const targets = document.querySelectorAll(
    '.step-card, .benefit, .footer-links, .join-text, .join-benefits'
  );
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 80}ms`;
  });
}


document.addEventListener('DOMContentLoaded', () => {
  initMap();              
  setupRevealAnimations();
  initScrollReveal();     

  const params  = new URLSearchParams(window.location.search);
  const preload = params.get('drug');
  if (preload) {
    drugInput.value = preload;
    setTimeout(performSearch, 500);
  }
});