/* ══════════════════════════════════════════
   SALONEASE – script.js
   ══════════════════════════════════════════ */

// ─── NAV SCROLL EFFECT ───────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('main-nav');
  if (window.scrollY > 10) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

// ─── HAMBURGER MENU ──────────────────────────────────────
function toggleMenu() {
  const menu = document.getElementById('mobile-menu');
  const btn  = document.getElementById('hamburger');
  menu.classList.toggle('open');
  btn.classList.toggle('open');
}
function closeMobileMenu() {
  document.getElementById('mobile-menu').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

// ═══════════════════════════════════════════════════════
//  DATABASE LAYER
// ═══════════════════════════════════════════════════════

// DB 1 – CLIENT DATA
const clientDB = {
  clients:      JSON.parse(localStorage.getItem('se_clients') || '[]'),
  appointments: JSON.parse(localStorage.getItem('se_appointments') || '[]'),

  addClient(client) {
    const existing = this.clients.find(c => c.email === client.email);
    if (!existing) { this.clients.push(client); this.save(); }
    return existing || client;
  },
  addAppointment(appt) {
    this.appointments.push(appt);
    this.save();
  },
  getClientAppointments(email) {
    return this.appointments.filter(a => a.email === email);
  },
  save() {
    localStorage.setItem('se_clients',      JSON.stringify(this.clients));
    localStorage.setItem('se_appointments', JSON.stringify(this.appointments));
  }
};

// DB 2 – ADMIN DATA
const adminDB = {
  appointments: JSON.parse(localStorage.getItem('se_admin_appts') || 'null'),
  chairs:       JSON.parse(localStorage.getItem('se_chairs')      || 'null'),
  credentials:  { username: 'admin', password: 'salon123' },

  init() {
    if (!this.appointments) {
      this.appointments = [
        { id:'A001', client:'Riya Gupta',   email:'riya@example.com',   service:'Hair Cut & Style', time:'09:30 AM', date:'Today', chair:'Chair 2', status:'confirmed', price:800  },
        { id:'A002', client:'Neha Patel',   email:'neha@example.com',   service:'Bridal Makeup',    time:'11:00 AM', date:'Today', chair:'Chair 5', status:'confirmed', price:4500 },
        { id:'A003', client:'Sunita Rao',   email:'sunita@example.com', service:'Spa Treatment',    time:'01:30 PM', date:'Today', chair:'Chair 3', status:'pending',   price:2000 },
        { id:'A004', client:'Kavita Singh', email:'kavita@example.com', service:'Hair Color',       time:'03:00 PM', date:'Today', chair:'Chair 1', status:'pending',   price:1500 },
        { id:'A005', client:'Pooja Mehta',  email:'pooja@example.com',  service:'Nail Art',         time:'04:30 PM', date:'Today', chair:'Chair 7', status:'completed', price:600  },
      ];
    }
    if (!this.chairs) {
      this.chairs = [
        { id:1, label:'Chair 1', stylist:'Aisha Khan',   status:'reserved'  },
        { id:2, label:'Chair 2', stylist:'Sofia Reyes',  status:'occupied'  },
        { id:3, label:'Chair 3', stylist:'Priti Verma',  status:'occupied'  },
        { id:4, label:'Chair 4', stylist:'Meena Joshi',  status:'available' },
        { id:5, label:'Chair 5', stylist:'Aisha Khan',   status:'occupied'  },
        { id:6, label:'Chair 6', stylist:'Unassigned',   status:'available' },
        { id:7, label:'Chair 7', stylist:'Sofia Reyes',  status:'occupied'  },
        { id:8, label:'Chair 8', stylist:'Priti Verma',  status:'available' },
      ];
    }
    this.save();
  },
  save() {
    localStorage.setItem('se_admin_appts', JSON.stringify(this.appointments));
    localStorage.setItem('se_chairs',      JSON.stringify(this.chairs));
  },
  updateAppointment(id, changes) {
    const i = this.appointments.findIndex(a => a.id === id);
    if (i !== -1) { Object.assign(this.appointments[i], changes); this.save(); }
    const j = clientDB.appointments.findIndex(a => a.id === id);
    if (j !== -1) { Object.assign(clientDB.appointments[j], changes); clientDB.save(); }
  }
};

adminDB.init();

// ═══════════════════════════════════════════════════════
//  SERVICES DATA
// ═══════════════════════════════════════════════════════
const services = [
  { icon:'✂️',  name:'Hair Cut & Style',   desc:'Precision cuts tailored to your face shape and style preferences.',       price:800,  duration:'45 min'  },
  { icon:'🎨',  name:'Hair Color',          desc:'Vibrant, long-lasting color using premium international brands.',          price:1500, duration:'90 min'  },
  { icon:'💆‍♀️', name:'Spa Treatment',       desc:'Rejuvenating head-to-toe relaxation for body and mind.',                  price:2000, duration:'60 min'  },
  { icon:'💄',  name:'Bridal Makeup',       desc:'Flawless bridal looks crafted for your most special day.',                price:4500, duration:'120 min' },
  { icon:'💅',  name:'Nail Art',            desc:'Creative nail designs from minimal to elaborate artistry.',               price:600,  duration:'45 min'  },
  { icon:'🌿',  name:'Keratin Treatment',   desc:'Smooth, frizz-free hair with our premium keratin formula.',               price:3200, duration:'180 min' },
  { icon:'👁️',  name:'Eyebrow Threading',   desc:'Perfectly shaped brows that frame your face beautifully.',               price:150,  duration:'15 min'  },
  { icon:'✨',  name:'Facial & Cleanup',    desc:'Deep cleansing and brightening facial for glowing skin.',                 price:1200, duration:'60 min'  },
];

// ═══════════════════════════════════════════════════════
//  PAGE ROUTING
// ═══════════════════════════════════════════════════════
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'services') renderServices();
  if (name === 'chairs')   renderChairs();
  if (name === 'booking')  renderBookingServices();
  if (name === 'home')     renderHeroChairs();
}

// ═══════════════════════════════════════════════════════
//  HERO
// ═══════════════════════════════════════════════════════
function renderHeroChairs() {
  const container = document.getElementById('hero-chairs');
  const statusMap = adminDB.chairs.slice(0,6).map(c => c.status);
  container.innerHTML = statusMap.map((s, i) => `
    <div class="chair-mini ${s}">
      <div class="icon">💺</div>
      <div>C${i+1}</div>
    </div>
  `).join('');
  document.getElementById('hero-bookings').textContent = adminDB.appointments.length;
}

// ═══════════════════════════════════════════════════════
//  SERVICES PAGE
// ═══════════════════════════════════════════════════════
function renderServices() {
  document.getElementById('services-grid').innerHTML = services.map(s => `
    <div class="service-card" onclick="quickBook('${s.name}')">
      <div class="service-icon">${s.icon}</div>
      <div class="service-name">${s.name}</div>
      <div class="service-desc">${s.desc}</div>
      <div class="service-meta">
        <div class="service-price">₹${s.price.toLocaleString()}</div>
        <div class="service-dur">⏱ ${s.duration}</div>
      </div>
    </div>
  `).join('');
}

function quickBook(svcName) {
  showPage('booking');
  setTimeout(() => {
    document.querySelectorAll('.service-pill').forEach(p => {
      if (p.dataset.name === svcName) p.classList.add('selected');
    });
    updateSummary();
  }, 100);
}

// ═══════════════════════════════════════════════════════
//  CHAIRS PAGE
// ═══════════════════════════════════════════════════════
function renderChairs() {
  const floor = document.getElementById('chairs-floor');
  floor.innerHTML = adminDB.chairs.map(c => `
    <div class="chair-card ${c.status}" onclick="showChairDetail(${c.id})">
      <div class="chair-icon">💺</div>
      <div class="chair-id">${c.label}</div>
      <div class="chair-status">${c.status}</div>
      <div class="chair-stylist">${c.stylist}</div>
    </div>
  `).join('');
}

function showChairDetail(id) {
  const chair = adminDB.chairs.find(c => c.id === id);
  const appts = adminDB.appointments.filter(a => a.chair === chair.label);
  const statusColor = { available:'#2e7d52', occupied:'#c0392b', reserved:'#b45309' };

  document.getElementById('chair-detail').innerHTML = `
    <div class="chair-detail-title">${chair.label}</div>
    <div class="detail-row">
      <span class="detail-label">Stylist</span>
      <span class="detail-val">${chair.stylist}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Status</span>
      <span class="detail-val" style="color:${statusColor[chair.status]};text-transform:capitalize">${chair.status}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Station</span>
      <span class="detail-val">Ground Floor</span>
    </div>
    <div class="chair-queue">
      <div class="queue-title">Today's Queue</div>
      ${appts.length ? appts.map(a => `
        <div class="queue-item">
          <div class="queue-avatar">${a.client[0]}</div>
          <div>
            <div style="font-weight:500">${a.client}</div>
            <div style="font-size:12px;color:var(--muted)">${a.service}</div>
          </div>
          <div class="queue-time">${a.time}</div>
        </div>
      `).join('') : '<div style="color:var(--muted);font-size:13px;padding:8px 0">No appointments queued</div>'}
    </div>
    <button class="btn-primary" style="width:100%;margin-top:20px" onclick="showPage('booking')">Book This Chair</button>
  `;
}

// ═══════════════════════════════════════════════════════
//  BOOKING FLOW
// ═══════════════════════════════════════════════════════
let currentStep     = 1;
let selectedServices = [];
let selectedTime    = '';

function renderBookingServices() {
  document.getElementById('service-pills').innerHTML = services.map(s => `
    <div class="service-pill" data-name="${s.name}" data-price="${s.price}" onclick="toggleService(this)">
      ${s.icon} ${s.name}
    </div>
  `).join('');
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('f-date').min   = today;
  document.getElementById('f-date').value = today;
  renderTimeSlots();
}

function toggleService(el) {
  el.classList.toggle('selected');
  updateSummary();
}

function renderTimeSlots() {
  const times = [
    '09:00','09:30','10:00','10:30','11:00','11:30',
    '12:00','12:30','13:00','13:30','14:00','14:30',
    '15:00','15:30','16:00','16:30','17:00','17:30'
  ];
  document.getElementById('time-slots').innerHTML = times.map(t => {
    const h = parseInt(t.split(':')[0]);
    const m = t.split(':')[1];
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    const display  = `${h12}:${m} ${ampm}`;
    const disabled = Math.random() < 0.2;
    return `<div class="time-slot ${disabled ? 'disabled' : ''}" onclick="selectTime(this,'${display}')">${display}</div>`;
  }).join('');
}

function selectTime(el, time) {
  document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
  el.classList.add('selected');
  selectedTime = time;
  updateSummary();
}

function updateSummary() {
  const fn      = document.getElementById('f-firstname')?.value || '';
  const ln      = document.getElementById('f-lastname')?.value  || '';
  const stylist = document.getElementById('f-stylist')?.value   || '';
  const date    = document.getElementById('f-date')?.value      || '';
  const chair   = document.getElementById('f-chair')?.value     || '';

  const pills = document.querySelectorAll('.service-pill.selected');
  selectedServices = Array.from(pills).map(p => ({
    name: p.dataset.name, price: parseInt(p.dataset.price)
  }));
  const total = selectedServices.reduce((s, x) => s + x.price, 0);

  const nameDisplay = (fn + ' ' + ln).trim() || '—';
  document.getElementById('sum-name').textContent    = nameDisplay;
  document.getElementById('sum-service').textContent = selectedServices.map(s => s.name).join(', ') || '—';
  document.getElementById('sum-stylist').textContent = stylist || 'No preference';
  document.getElementById('sum-date').textContent    = date || '—';
  document.getElementById('sum-time').textContent    = selectedTime || '—';
  document.getElementById('sum-chair').textContent   = chair || 'Auto-assign';
  document.getElementById('sum-price').textContent   = '₹' + total.toLocaleString();
}

function goStep(n) {
  // Validation
  if (n === 2 && currentStep === 1) {
    const fn    = document.getElementById('f-firstname').value.trim();
    const email = document.getElementById('f-email').value.trim();
    if (!fn || !email) { showToast('Please fill in your name and email', 'error'); return; }
  }
  if (n === 3 && currentStep === 2) {
    if (!selectedServices.length) { showToast('Please select at least one service', 'error'); return; }
  }
  if (n === 4 && currentStep === 3) {
    if (!selectedTime) { showToast('Please select a time slot', 'error'); return; }
    buildReview();
  }

  document.getElementById('step-' + currentStep).classList.remove('active');
  document.getElementById('step-' + n).classList.add('active');

  // Update step dots
  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById('sdot-' + i);
    dot.classList.remove('active', 'done');
    if      (i < n) { dot.classList.add('done');   dot.textContent = '✓'; }
    else if (i === n) { dot.classList.add('active'); dot.textContent = i;  }
    else              { dot.textContent = i; }
  }
  for (let i = 1; i <= 3; i++) {
    document.getElementById('sline-' + i).classList.toggle('done', i < n);
  }

  currentStep = n;
  updateSummary();
}

function buildReview() {
  const fn      = document.getElementById('f-firstname').value;
  const ln      = document.getElementById('f-lastname').value;
  const email   = document.getElementById('f-email').value;
  const date    = document.getElementById('f-date').value;
  const stylist = document.getElementById('f-stylist').value || 'No preference';
  const chair   = document.getElementById('f-chair').value  || 'Auto-assign';
  const notes   = document.getElementById('f-notes').value;
  const total   = selectedServices.reduce((s, x) => s + x.price, 0);

  document.getElementById('review-summary').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:14px">
      <div><span style="color:var(--muted)">Name:</span><br><strong>${fn} ${ln}</strong></div>
      <div><span style="color:var(--muted)">Email:</span><br><strong>${email}</strong></div>
      <div><span style="color:var(--muted)">Date:</span><br><strong>${date}</strong></div>
      <div><span style="color:var(--muted)">Time:</span><br><strong>${selectedTime}</strong></div>
      <div><span style="color:var(--muted)">Services:</span><br><strong>${selectedServices.map(s=>s.name).join(', ')}</strong></div>
      <div><span style="color:var(--muted)">Stylist:</span><br><strong>${stylist}</strong></div>
      <div><span style="color:var(--muted)">Chair:</span><br><strong>${chair}</strong></div>
      <div><span style="color:var(--muted)">Total:</span><br><strong style="color:var(--gold)">₹${total.toLocaleString()}</strong></div>
      ${notes ? `<div style="grid-column:1/-1"><span style="color:var(--muted)">Notes:</span><br><strong>${notes}</strong></div>` : ''}
    </div>
  `;
}

function submitBooking() {
  const fn      = document.getElementById('f-firstname').value;
  const ln      = document.getElementById('f-lastname').value;
  const email   = document.getElementById('f-email').value;
  const phone   = document.getElementById('f-phone').value;
  const date    = document.getElementById('f-date').value;
  const stylist = document.getElementById('f-stylist').value || 'Auto-assigned';
  const chair   = document.getElementById('f-chair').value   || 'Chair ' + Math.floor(Math.random()*8+1);
  const notes   = document.getElementById('f-notes').value;
  const payment = document.getElementById('f-payment').value;
  const total   = selectedServices.reduce((s, x) => s + x.price, 0);

  const apptId = 'SE' + Date.now().toString().slice(-6);
  const appt = {
    id: apptId,
    client: `${fn} ${ln}`,
    email, phone, date,
    time: selectedTime,
    service: selectedServices.map(s => s.name).join(', '),
    stylist, chair, notes, payment,
    price: total,
    status: 'confirmed'
  };

  clientDB.addClient({ name: `${fn} ${ln}`, email, phone });
  clientDB.addAppointment(appt);
  adminDB.appointments.unshift({
    ...appt,
    date: date === new Date().toISOString().split('T')[0] ? 'Today' : date
  });
  adminDB.save();

  // Show confirmation
  document.getElementById('booking-form-wrap').style.display = 'none';
  const conf = document.getElementById('booking-confirmation');
  conf.classList.add('active');
  document.getElementById('confirm-id').textContent = 'Booking ID: ' + apptId;
  document.getElementById('confirm-details').innerHTML = `
    <div style="display:grid;gap:10px;font-size:14px">
      <div class="detail-row"><span class="detail-label">Service</span><span class="detail-val">${appt.service}</span></div>
      <div class="detail-row"><span class="detail-label">Date & Time</span><span class="detail-val">${date} at ${selectedTime}</span></div>
      <div class="detail-row"><span class="detail-label">Stylist</span><span class="detail-val">${stylist}</span></div>
      <div class="detail-row"><span class="detail-label">Chair</span><span class="detail-val">${chair}</span></div>
      <div class="detail-row" style="border:none"><span class="detail-label">Amount</span><span class="detail-val" style="color:var(--gold);font-size:18px">₹${total.toLocaleString()}</span></div>
    </div>
  `;
  showToast('Appointment confirmed! 🎉', 'success');

  const history = clientDB.getClientAppointments(email);
  document.getElementById('client-history').innerHTML = history.map(a =>
    `<div style="padding:6px 0;border-bottom:1px solid var(--cream)">${a.service} – ${a.date} ${a.time}</div>`
  ).join('') || 'No bookings found.';
}

function resetBooking() {
  currentStep      = 1;
  selectedServices = [];
  selectedTime     = '';

  document.getElementById('booking-form-wrap').style.display = '';
  document.getElementById('booking-confirmation').classList.remove('active');
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.getElementById('step-1').classList.add('active');

  ['f-firstname','f-lastname','f-email','f-phone','f-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById('sdot-' + i);
    dot.classList.remove('active', 'done');
    if (i === 1) dot.classList.add('active');
    dot.textContent = i;
  }
  for (let i = 1; i <= 3; i++) {
    document.getElementById('sline-' + i).classList.remove('done');
  }

  renderBookingServices();
  updateSummary();
}

// ═══════════════════════════════════════════════════════
//  ADMIN PANEL
// ═══════════════════════════════════════════════════════
let editingId = null;

function adminLogin() {
  const u = document.getElementById('admin-user').value;
  const p = document.getElementById('admin-pass').value;
  if (u === adminDB.credentials.username && p === adminDB.credentials.password) {
    document.getElementById('admin-login-view').style.display = 'none';
    document.getElementById('admin-dashboard-view').classList.add('active');
    renderAdminDashboard();
  } else {
    showToast('Invalid credentials', 'error');
  }
}

function adminLogout() {
  document.getElementById('admin-login-view').style.display = 'flex';
  document.getElementById('admin-dashboard-view').classList.remove('active');
}

function renderAdminDashboard() {
  const appts      = adminDB.appointments;
  const todayStr   = new Date().toISOString().split('T')[0];
  const todayAppts = appts.filter(a => a.date === 'Today' || a.date === todayStr);
  const pending    = appts.filter(a => a.status === 'pending').length;
  const available  = adminDB.chairs.filter(c => c.status === 'available').length;
  const revenue    = todayAppts.filter(a => a.status === 'completed').reduce((s,a) => s + (a.price||0), 0);

  document.getElementById('stat-today').textContent     = todayAppts.length;
  document.getElementById('stat-pending').textContent   = pending;
  document.getElementById('stat-available').textContent = available;
  document.getElementById('stat-revenue').textContent   = '₹' + revenue.toLocaleString();

  document.getElementById('admin-appt-body').innerHTML = appts.map(a => `
    <tr>
      <td>
        <div style="font-weight:500">${a.client}</div>
        <div style="font-size:12px;color:rgba(255,255,255,.35)">${a.email || ''}</div>
      </td>
      <td style="color:rgba(255,255,255,.7)">${a.service}</td>
      <td>
        <div>${a.time}</div>
        <div style="font-size:12px;color:rgba(255,255,255,.35)">${a.date}</div>
      </td>
      <td style="color:rgba(255,255,255,.7)">${a.chair}</td>
      <td><span class="badge ${a.status}">${a.status}</span></td>
      <td><button class="edit-time-btn" onclick="openEditModal('${a.id}')">✎ Edit</button></td>
    </tr>
  `).join('');

  document.getElementById('admin-chairs-list').innerHTML = adminDB.chairs.map(c => `
    <div class="admin-chair-item">
      <div class="admin-chair-num">${c.id}</div>
      <div class="admin-chair-info">
        <div class="admin-chair-name">${c.label}</div>
        <div class="admin-chair-stylist">${c.stylist}</div>
      </div>
      <span class="chair-badge ${c.status}">${c.status}</span>
    </div>
  `).join('');
}

function openEditModal(id) {
  editingId = id;
  const appt = adminDB.appointments.find(a => a.id === id);
  document.getElementById('modal-client').value = appt.client;
  document.getElementById('modal-date').value   = appt.date === 'Today' ? new Date().toISOString().split('T')[0] : appt.date;
  document.getElementById('modal-time').value   = '';
  document.getElementById('modal-chair').value  = appt.chair;
  document.getElementById('modal-status').value = appt.status;
  document.getElementById('edit-modal').classList.add('active');
}

function closeModal() {
  document.getElementById('edit-modal').classList.remove('active');
  editingId = null;
}

function saveAppointment() {
  if (!editingId) return;
  const date   = document.getElementById('modal-date').value;
  const time   = document.getElementById('modal-time').value;
  const chair  = document.getElementById('modal-chair').value;
  const status = document.getElementById('modal-status').value;

  let timeDisplay = null;
  if (time) {
    const [h, m] = time.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    timeDisplay = `${h12}:${String(m).padStart(2,'0')} ${ampm}`;
  }

  const changes = { date, chair, status };
  if (timeDisplay) changes.time = timeDisplay;

  adminDB.updateAppointment(editingId, changes);
  closeModal();
  renderAdminDashboard();
  renderHeroChairs();
  showToast('Appointment updated successfully ✓', 'success');
}

// Close modal on overlay click
document.getElementById('edit-modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ═══════════════════════════════════════════════════════
//  TOAST
// ═══════════════════════════════════════════════════════
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.innerHTML = (type === 'success' ? '✓ ' : '⚠ ') + msg;
  t.className = 'toast ' + type;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

// ═══════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════
renderServices();
renderHeroChairs();