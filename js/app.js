const API_BASE = "http://localhost:5000/api";
let currentToken = localStorage.getItem('token');

// Show Section
function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
}

// Modal Functions
function showLoginModal() {
  closeModals();
  document.getElementById('loginModal').classList.remove('hidden');
}
function showRegisterModal() {
  closeModals();
  document.getElementById('registerModal').classList.remove('hidden');
}
function closeModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
}
function switchToRegister() { closeModals(); showRegisterModal(); }
function switchToLogin() { closeModals(); showLoginModal(); }

// Login
async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (!email || !password) return alert("Please enter email and password");

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (res.ok) {
      currentToken = data.token;
      localStorage.setItem('token', data.token);
      alert("✅ Login Successful!");
      closeModals();
      updateAuthUI();
    } else {
      alert(data.message || "Login failed");
    }
  } catch (e) {
    alert("Cannot connect to backend. Is it running on port 5000?");
  }
}

// Register
async function handleRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value.trim();

  if (!name || !email || !password) return alert("Please fill all fields");

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();

    if (res.ok) {
      alert("Registration successful! Please login.");
      closeModals();
      showLoginModal();
    } else {
      alert(data.message || "Registration failed");
    }
  } catch (e) {
    alert("Cannot connect to server");
  }
}

function logout() {
  localStorage.removeItem('token');
  currentToken = null;
  updateAuthUI();
  alert("Logged out");
}

function updateAuthUI() {
  const loggedIn = !!currentToken;
  document.getElementById('loginBtn').classList.toggle('hidden', loggedIn);
  document.getElementById('logoutBtn').classList.toggle('hidden', !loggedIn);
}

// Load Services
async function loadServices() {
  const container = document.getElementById('servicesContainer');
  container.innerHTML = "<p>Loading services...</p>";

  try {
    const res = await fetch(`${API_BASE}/services`);
    const services = await res.json();

    container.innerHTML = "";

    services.forEach(service => {
      const card = document.createElement('div');
      card.className = 'service-card';
      card.innerHTML = `
        <h3>${service.name}</h3>
        <p class="price">KSh ${service.price}</p>
        <p>${service.duration} minutes</p>
        <p>${service.description || ''}</p>
        <button onclick='selectServiceForBooking(${JSON.stringify(service)})' class="btn" style="margin-top:15px;">
          Book This Service
        </button>
      `;
      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = "<p style='color:red'>Failed to load services. Backend not running?</p>";
  }
}

function selectServiceForBooking(service) {
  showSection('booking');
  const select = document.getElementById('serviceSelect');
  select.innerHTML = `<option value="${service._id}">${service.name} - KSh ${service.price}</option>`;
}

// Create Booking - Improved
async function createBooking() {
  if (!currentToken) {
    alert("Please login first");
    showLoginModal();
    return;
  }

  const serviceId = document.getElementById('serviceSelect').value;
  const date = document.getElementById('bookingDate').value;
  const time = document.getElementById('bookingTime').value;

  if (!serviceId || !date || !time) {
    alert("Please select a service, date and time");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({ serviceId, date, time })
    });

    const data = await res.json();

    if (res.ok) {
      alert("✅ Booking Confirmed Successfully!");
      showSection('home');
      // Clear form
      document.getElementById('bookingDate').value = '';
      document.getElementById('bookingTime').value = '';
    } else {
      alert(data.message || "Booking failed");
    }
  } catch (err) {
    alert("Error creating booking. Make sure backend is running.");
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  loadServices();
  showSection('home');
});