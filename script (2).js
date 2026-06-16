/* ═══════════════════════════════════════════════════════════
   Festraa – script.js
   GitHub Pages static version (no backend – uses localStorage)
═══════════════════════════════════════════════════════════ */

// ── DATA ──────────────────────────────────────────────────
const PUBLIC_EVENTS = [
  { id: 'concert',  name: 'Live Music Concert' },
  { id: 'techfest', name: 'Annual Tech Festival' },
  { id: 'culture',  name: 'Cultural Heritage Show' },
];

const PRIVATE_EVENTS = [
  { id: 'marriage',  name: 'Wedding Ceremony' },
  { id: 'family',    name: 'Family Gathering' },
  { id: 'corporate', name: 'Corporate Dinner' },
];

// ── PAGE ROUTER ───────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + name);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  if (name === 'profile') loadProfile();
  updateAuthUI();
}

// ── AUTH STATE ────────────────────────────────────────────
function isLoggedIn() {
  return localStorage.getItem('festraa_logged_in') === 'true';
}

function currentUser() {
  return JSON.parse(localStorage.getItem('festraa_user') || 'null');
}

function updateAuthUI() {
  const loggedIn = isLoggedIn();
  const user     = currentUser();

  document.querySelectorAll('.guest-only').forEach(el => {
    el.style.display = loggedIn ? 'none' : 'inline-block';
  });
  document.querySelectorAll('.user-only').forEach(el => {
    el.style.display = loggedIn ? 'inline-block' : 'none';
  });

  const profileLink = document.getElementById('nav-profile-link');
  if (profileLink && loggedIn && user) {
    profileLink.textContent = `Hi, ${user.username}`;
  }
}

// ── LOGIN ─────────────────────────────────────────────────
function handleLogin() {
  const username = document.getElementById('login-user').value.trim();
  const password = document.getElementById('login-pass').value;
  const errEl    = document.getElementById('login-error');

  if (!username || !password) {
    showError(errEl, 'Please enter both username and password.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('festraa_users') || '[]');
  const found = users.find(u => u.username === username && u.password === password);

  if (!found) {
    showError(errEl, 'Invalid username or password. Please try again.');
    return;
  }

  errEl.style.display = 'none';
  localStorage.setItem('festraa_logged_in', 'true');
  localStorage.setItem('festraa_user', JSON.stringify(found));

  // Clear fields
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';

  showToast('Welcome back, ' + found.full_name + '! 🎉');
  showPage('home');
}

// ── REGISTER ──────────────────────────────────────────────
function handleRegister() {
  const errEl    = document.getElementById('reg-error');
  const fullname = document.getElementById('reg-fullname').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const phone    = document.getElementById('reg-phone').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;
  const confirm  = document.getElementById('reg-confirm').value;
  const address  = document.getElementById('reg-address').value.trim();
  const city     = document.getElementById('reg-city').value.trim();
  const state    = document.getElementById('reg-state').value.trim();
  const pincode  = document.getElementById('reg-pincode').value.trim();
  const country  = document.getElementById('reg-country').value.trim();

  if (!fullname || !username || !phone || !email || !password || !confirm) {
    showError(errEl, 'Please fill in all required fields.');
    return;
  }
  if (password !== confirm) {
    showError(errEl, 'Passwords do not match!');
    return;
  }
  if (password.length < 6) {
    showError(errEl, 'Password must be at least 6 characters.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('festraa_users') || '[]');
  if (users.find(u => u.username === username)) {
    showError(errEl, 'Username already taken. Please choose another.');
    return;
  }

  const newUser = {
    full_name: fullname, username, phone, email, password,
    address, city, state, pincode, country,
    created_at: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem('festraa_users', JSON.stringify(users));

  errEl.style.display = 'none';
  showToast('Account created! Please log in. 🎊');

  // Clear form
  ['reg-fullname','reg-username','reg-phone','reg-email','reg-pass','reg-confirm',
   'reg-address','reg-city','reg-state','reg-pincode','reg-country'].forEach(id => {
    document.getElementById(id).value = '';
  });

  showPage('login');
}

// ── LOGOUT ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('nav-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', e => {
      e.preventDefault();
      localStorage.removeItem('festraa_logged_in');
      localStorage.removeItem('festraa_user');
      showToast('Logged out. See you soon! 👋');
      showPage('home');
    });
  }
  updateAuthUI();
});

// ── BOOKING MODAL ─────────────────────────────────────────
function openBookingModal(type) {
  if (!isLoggedIn()) {
    showToast('Please login to book an event!');
    showPage('login');
    return;
  }

  const modal    = document.getElementById('booking-modal');
  const title    = document.getElementById('modal-title');
  const subtitle = document.getElementById('modal-subtitle');
  const select   = document.getElementById('ev-select');
  const extras   = document.getElementById('private-extras');
  const typeInp  = document.getElementById('ev-type');

  title.textContent   = type + ' Event Booking';
  subtitle.textContent = type === 'Public'
    ? 'Join our upcoming community events and celebrations.'
    : 'Plan your bespoke private celebration with us.';

  // Populate dropdown
  const events = type === 'Public' ? PUBLIC_EVENTS : PRIVATE_EVENTS;
  select.innerHTML = '<option value="">-- Choose an Event --</option>';
  events.forEach(ev => {
    const opt = document.createElement('option');
    opt.value = ev.id; opt.textContent = ev.name;
    select.appendChild(opt);
  });

  extras.style.display = type === 'Private' ? 'block' : 'none';
  typeInp.value = type;

  // Reset date/guests
  document.getElementById('ev-date').value   = '';
  document.getElementById('ev-guests').value = '';
  document.querySelectorAll('input[name="svc"]').forEach(cb => cb.checked = false);

  modal.classList.add('active');
}

function submitBooking() {
  const eventId  = document.getElementById('ev-select').value;
  const date     = document.getElementById('ev-date').value;
  const guests   = document.getElementById('ev-guests').value;
  const type     = document.getElementById('ev-type').value;

  if (!eventId || !date || !guests) {
    showToast('Please fill in all booking fields.');
    return;
  }

  const user = currentUser();
  const bookings = JSON.parse(localStorage.getItem('festraa_bookings') || '[]');

  const evList = type === 'Public' ? PUBLIC_EVENTS : PRIVATE_EVENTS;
  const evName = (evList.find(e => e.id === eventId) || {}).name || eventId;

  const services = Array.from(document.querySelectorAll('input[name="svc"]:checked'))
    .map(cb => cb.value);

  bookings.push({
    username:   user.username,
    event_type: type,
    event_id:   eventId,
    event_name: evName,
    date,
    guests,
    services,
    status:     'Confirmed',
    created_at: new Date().toISOString(),
  });

  localStorage.setItem('festraa_bookings', JSON.stringify(bookings));

  document.getElementById('booking-modal').classList.remove('active');
  showToast('Booking Confirmed! 🎉 We\'ll be in touch soon.');
}

// Close modal on backdrop click or X
document.addEventListener('DOMContentLoaded', () => {
  const modal     = document.getElementById('booking-modal');
  const closeBtn  = document.getElementById('modal-close');

  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  if (modal)    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('active'); });
});

// ── PROFILE ───────────────────────────────────────────────
function loadProfile() {
  const user = currentUser();
  if (!user) { showPage('login'); return; }

  // Avatar using initials
  const initials = encodeURIComponent(user.full_name || user.username);
  document.getElementById('profile-img').src =
    `https://ui-avatars.com/api/?name=${initials}&background=FFB7B2&color=fff&size=200`;

  document.getElementById('p-fullname').textContent = user.full_name || '—';
  document.getElementById('p-username').textContent = '@' + (user.username || '—');
  document.getElementById('p-email').textContent    = user.email   || '—';
  document.getElementById('p-phone').textContent    = user.phone   || '—';
  document.getElementById('p-address').textContent  = user.address || '—';
  document.getElementById('p-city').textContent     = user.city    || '—';
  document.getElementById('p-state').textContent    = user.state   || '—';
  document.getElementById('p-pincode').textContent  = user.pincode || '—';
  document.getElementById('p-country').textContent  = user.country || '—';

  if (user.created_at) {
    document.getElementById('p-since').textContent =
      new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(user.created_at));
  }

  // Bookings
  const allBookings = JSON.parse(localStorage.getItem('festraa_bookings') || '[]');
  const myBookings  = allBookings.filter(b => b.username === user.username);
  const container   = document.getElementById('bookings-list');

  if (!myBookings.length) {
    container.innerHTML = '<div style="background:#F9F9F9;padding:2rem;border-radius:16px;color:#999;text-align:center;">No bookings yet. Start your journey today!</div>';
    return;
  }

  container.innerHTML = '';
  [...myBookings].reverse().forEach(b => {
    const dateStr = new Date(b.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
    const row = document.createElement('div');
    row.className = 'booking-row';
    row.innerHTML = `
      <div>
        <h4>${b.event_name} <span style="color:var(--muted);font-weight:400;font-size:0.88rem;">(${b.event_type})</span></h4>
        <p>📅 ${b.date} &nbsp;·&nbsp; 👥 ${b.guests} guests &nbsp;·&nbsp; Booked on ${dateStr}</p>
      </div>
      <span class="badge badge-confirmed">${b.status}</span>
    `;
    container.appendChild(row);
  });
}

// ── TOAST ─────────────────────────────────────────────────
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4500);
}

// ── UTILS ─────────────────────────────────────────────────
function showError(el, msg) {
  el.textContent = msg;
  el.style.display = 'block';
}
