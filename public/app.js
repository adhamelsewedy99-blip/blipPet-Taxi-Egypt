/* global fetch, document, window */
'use strict';

(function () {
  let config = { cities: [], petTypes: [], petSizes: [], serviceTypes: [] };
  const sessionBookingIds = [];

  // ── Helpers ──────────────────────────────────────────────────────────

  function el(id) {
    return document.getElementById(id);
  }

  function populateSelect(selectId, items, valueKey, labelKey) {
    const sel = el(selectId);
    items.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item[valueKey];
      opt.textContent = item[labelKey];
      if (item.description) opt.textContent += ` — ${item.description}`;
      sel.appendChild(opt);
    });
  }

  function showError(msg) {
    const div = el('form-error');
    div.textContent = msg;
    div.hidden = false;
    el('form-success').hidden = true;
  }

  function showSuccess(msg) {
    const div = el('form-success');
    div.textContent = msg;
    div.hidden = false;
    el('form-error').hidden = true;
  }

  function clearMessages() {
    el('form-error').hidden = true;
    el('form-success').hidden = true;
  }

  function statusClass(status) {
    return `status-${status.replace(/\s+/g, '-')}`;
  }

  function renderBooking(b) {
    const card = document.createElement('div');
    card.className = 'booking-card';
    card.innerHTML = `
      <div>
        <h3>${escHtml(b.petName)} — ${escHtml(b.ownerName)}</h3>
        <p>📍 ${escHtml(b.pickupCity)} → ${escHtml(b.dropoffCity)}</p>
        <p>🐾 ${escHtml(b.petType)} · ${escHtml(b.petSize)} · ${escHtml(b.serviceType)}</p>
        <p>📞 ${escHtml(b.ownerPhone)}</p>
        ${b.scheduledAt ? `<p>🕐 ${new Date(b.scheduledAt).toLocaleString('en-EG')}</p>` : ''}
        <p style="font-size:.75rem;color:#9ca3af">ID: ${escHtml(b.id)}</p>
      </div>
      <span class="booking-status ${statusClass(b.status)}">${escHtml(b.status)}</span>
    `;
    return card;
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── Load config ───────────────────────────────────────────────────────

  async function loadConfig() {
    const res = await fetch('/api/config');
    config = await res.json();

    config.cities.forEach((city) => {
      ['pickupCity', 'dropoffCity'].forEach((id) => {
        const opt = document.createElement('option');
        opt.value = city;
        opt.textContent = city;
        el(id).appendChild(opt);
      });
    });

    populateSelect('petType', config.petTypes, 'id', 'label');
    populateSelect('petSize', config.petSizes, 'id', 'label');
    populateSelect('serviceType', config.serviceTypes, 'id', 'label');
  }

  // ── Fare Estimate ─────────────────────────────────────────────────────

  async function getFareEstimate() {
    clearMessages();
    const body = {
      petType: el('petType').value,
      petSize: el('petSize').value,
      serviceType: el('serviceType').value,
      distanceKm: Number(el('distanceKm').value) || 0,
    };

    if (!body.petType || !body.petSize || !body.serviceType) {
      showError('Please select pet type, size, and service type first.');
      return;
    }

    const res = await fetch('/api/fare-estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Could not estimate fare.');
      return;
    }

    el('fare-value').textContent = data.fareEGP;
    el('fare-estimate').hidden = false;
  }

  // ── Submit Booking ────────────────────────────────────────────────────

  async function submitBooking(e) {
    e.preventDefault();
    clearMessages();

    const form = e.target;
    const body = {
      ownerName: form.ownerName.value,
      ownerPhone: form.ownerPhone.value,
      pickupCity: form.pickupCity.value,
      dropoffCity: form.dropoffCity.value,
      petName: form.petName.value,
      petType: form.petType.value,
      petSize: form.petSize.value,
      serviceType: form.serviceType.value,
      scheduledAt: form.scheduledAt.value || null,
    };

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Booking failed. Please try again.');
      return;
    }

    showSuccess(`Booking confirmed! ID: ${data.id}`);
    sessionBookingIds.unshift(data.id);
    form.reset();
    el('fare-estimate').hidden = true;
    renderMyBookings();
  }

  // ── My Bookings ───────────────────────────────────────────────────────

  async function renderMyBookings() {
    const container = el('bookings-list');
    if (sessionBookingIds.length === 0) {
      container.innerHTML = '<p class="empty-state">No bookings yet. Book a ride above!</p>';
      return;
    }

    container.innerHTML = '';
    for (const id of sessionBookingIds) {
      const res = await fetch(`/api/bookings/${id}`);
      if (!res.ok) continue;
      const booking = await res.json();
      container.appendChild(renderBooking(booking));
    }
  }

  // ── Init ──────────────────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', async () => {
    await loadConfig();

    el('btn-estimate').addEventListener('click', getFareEstimate);
    el('booking-form').addEventListener('submit', submitBooking);
  });
})();
