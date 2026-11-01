// Initial Mock Database
let patients = JSON.parse(localStorage.getItem('hms_patients')) || [
    { id: 1, name: 'Aarav Sharma', age: 42, gender: 'Male', disease: 'Chest Pain / Fever', doctor: 'Dr. Smith (Cardiologist)' },
    { id: 2, name: 'Priya Singh', age: 29, gender: 'Female', disease: 'Severe Migraine', doctor: 'Dr. Adams (Neurologist)' }
];

const doctors = [
    { name: 'Dr. Smith', dept: 'Cardiologist', status: 'Available' },
    { name: 'Dr. Adams', dept: 'Neurologist', status: 'Available' },
    { name: 'Dr. Baker', dept: 'Pediatrician', status: 'In Surgery' },
    { name: 'Dr. Clark', dept: 'General Physician', status: 'Available' }
];

// DOM References
const roleSelect = document.getElementById('role-select');
const menuGroups = document.querySelectorAll('.menu-group');
const navLinks = document.querySelectorAll('.nav-link');
const tabContents = document.querySelectorAll('.tab-content');

const pageTitle = document.getElementById('page-title');
const userName = document.getElementById('user-name');
const userRoleLabel = document.getElementById('user-role-label');

const patientModal = document.getElementById('patient-modal');
const openModalBtns = document.querySelectorAll('.open-patient-modal, #quick-add-btn');
const closeModalBtn = document.querySelector('.close-btn');

// --- 1. Role Switching Logic ---
roleSelect.addEventListener('change', (e) => {
    const role = e.target.value;

    // Toggle menu group based on role
    menuGroups.forEach(g => g.classList.remove('active-menu'));
    document.getElementById(`menu-${role}`).classList.add('active-menu');

    // Update Header Text & Avatar based on Portal
    if (role === 'admin') {
        userName.textContent = 'System Administrator';
        userRoleLabel.textContent = 'Root Admin';
        switchTab('admin-dashboard', 'Admin Dashboard');
    } else if (role === 'doctor') {
        userName.textContent = 'Dr. Smith';
        userRoleLabel.textContent = 'Cardiologist';
        switchTab('doctor-dashboard', 'Doctor Console');
    } else if (role === 'patient') {
        userName.textContent = 'Guest Patient';
        userRoleLabel.textContent = 'Patient Account';
        switchTab('patient-dashboard', 'Patient Portal');
    }
});

// --- 2. Tab Navigation Logic ---
function switchTab(targetId, titleText) {
    tabContents.forEach(c => c.classList.remove('active'));
    navLinks.forEach(l => l.classList.remove('active'));

    const targetSection = document.getElementById(targetId);
    if (targetSection) targetSection.classList.add('active');

    const activeLink = document.querySelector(`[data-target="${targetId}"]`);
    if (activeLink) activeLink.classList.add('active');

    if (titleText) pageTitle.textContent = titleText;
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-target');
        switchTab(target, link.textContent.trim());
    });
});

// --- 3. Modal Functionality ---
openModalBtns.forEach(btn => btn.addEventListener('click', () => patientModal.style.display = 'flex'));
closeModalBtn.addEventListener('click', () => patientModal.style.display = 'none');
window.addEventListener('click', (e) => { if (e.target === patientModal) patientModal.style.display = 'none'; });

// --- 4. Add Patient (Admin Form) ---
document.getElementById('admin-patient-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newPatient = {
        id: patients.length ? patients[patients.length - 1].id + 1 : 1,
        name: document.getElementById('p-name').value,
        age: document.getElementById('p-age').value,
        gender: document.getElementById('p-gender').value,
        disease: document.getElementById('p-disease').value,
        doctor: document.getElementById('p-doctor').value
    };
    patients.push(newPatient);
    saveAndRender();
    document.getElementById('admin-patient-form').reset();
    patientModal.style.display = 'none';
});

// --- 5. Self Booking (Patient Form) ---
document.getElementById('patient-self-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newPatient = {
        id: patients.length ? patients[patients.length - 1].id + 1 : 1,
        name: document.getElementById('self-name').value,
        age: document.getElementById('self-age').value,
        gender: document.getElementById('self-gender').value,
        disease: document.getElementById('self-disease').value,
        doctor: document.getElementById('self-doctor').value
    };
    patients.push(newPatient);
    saveAndRender();
    alert('Your appointment has been successfully booked!');
    document.getElementById('patient-self-book-form').reset();
    switchTab('patient-dashboard', 'Patient Portal');
});

// --- 6. Delete Patient ---
function deletePatient(id) {
    patients = patients.filter(p => p.id !== id);
    saveAndRender();
}

// --- 7. Dynamic Data Rendering ---
function renderAll() {
    // Stat Counters
    document.getElementById('stat-total-patients').textContent = patients.length;
    document.getElementById('stat-total-appts').textContent = patients.length;

    // Admin Table
    const adminTable = document.getElementById('admin-patient-table');
    const adminRecentTable = document.getElementById('admin-recent-appts');
    const adminApptTable = document.getElementById('admin-appointments-table');
    const doctorQueueTable = document.getElementById('doctor-queue-table');
    const patientMyTable = document.getElementById('patient-my-appts-table');

    adminTable.innerHTML = '';
    adminRecentTable.innerHTML = '';
    adminApptTable.innerHTML = '';
    doctorQueueTable.innerHTML = '';
    patientMyTable.innerHTML = '';

    patients.forEach(p => {
        // 1. Admin Patient Row
        adminTable.innerHTML += `
            <tr>
                <td>#${p.id}</td>
                <td><strong>${p.name}</strong></td>
                <td>${p.age}</td>
                <td>${p.gender}</td>
                <td>${p.disease}</td>
                <td>${p.doctor}</td>
                <td><button class="btn btn-danger" onclick="deletePatient(${p.id})"><i class="fa-solid fa-trash"></i> Delete</button></td>
            </tr>
        `;

        // 2. Admin Overview Recent Appts
        adminRecentTable.innerHTML += `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.doctor}</td>
                <td>${p.disease}</td>
                <td>Today</td>
                <td><span class="status-badge">Confirmed</span></td>
            </tr>
        `;

        // 3. Admin All Appointments
        adminApptTable.innerHTML += `
            <tr>
                <td>APT-0${p.id}</td>
                <td>${p.name}</td>
                <td>${p.doctor}</td>
                <td>${p.disease}</td>
                <td><span class="status-badge">Active</span></td>
                <td><button class="btn btn-danger" onclick="deletePatient(${p.id})">Cancel</button></td>
            </tr>
        `;

        // 4. Doctor Queue Table
        doctorQueueTable.innerHTML += `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.age}</td>
                <td>${p.gender}</td>
                <td>${p.disease}</td>
                <td><span class="status-badge">Waiting</span></td>
            </tr>
        `;

        // 5. Patient Self Portal Table
        patientMyTable.innerHTML += `
            <tr>
                <td>APT-0${p.id}</td>
                <td>${p.doctor}</td>
                <td>Medical Consultation</td>
                <td><span class="status-badge">Scheduled</span></td>
            </tr>
        `;
    });

    // Render Doctors Grid Cards
    const doctorsContainer = document.getElementById('doctors-cards-container');
    doctorsContainer.innerHTML = '';
    doctors.forEach(doc => {
        doctorsContainer.innerHTML += `
            <div class="doctor-card">
                <i class="fa-solid fa-user-doctor avatar"></i>
                <h4>${doc.name}</h4>
                <p>${doc.dept}</p>
                <span class="status-badge">${doc.status}</span>
            </div>
        `;
    });
}

function saveAndRender() {
    localStorage.setItem('hms_patients', JSON.stringify(patients));
    renderAll();
}

// Admin Search Bar Filter
document.getElementById('admin-patient-search').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#admin-patient-table tr');
    rows.forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(val) ? '' : 'none';
    });
});

// Initial Run
renderAll();