const API_URL = 'http://localhost:5000/api';
let currentPage = 'home';
let chart = null;
let theme = 'dark';

// Check authentication
const token = sessionStorage.getItem('token');
if (!token) {
    window.location.href = 'index.html';
}

const user = JSON.parse(sessionStorage.getItem('user'));

// Display user info
document.getElementById('userName').textContent = user?.full_name || 'User';
document.getElementById('userRole').textContent = user?.role || 'Staff';

// Theme Toggle
function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('.theme-toggle i').className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    localStorage.setItem('theme', theme);
}

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    theme = savedTheme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('.theme-toggle i').className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
}

// Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPage = btn.dataset.page;
        switch (currentPage) {
            case 'home': loadDashboard(); break;
            case 'donors': loadDonors(); break;
            case 'emergency': loadEmergency(); break;
            case 'inventory': loadInventory(); break;
            case 'analytics': loadAnalytics(); break;
            case 'reports': loadReports(); break;
        }
    });
});

// ============================================
// AI INSIGHTS FUNCTION
// ============================================
async function getAIInsights() {
    try {
        const [donorsRes, inventoryRes, requestsRes] = await Promise.all([
            fetch(`${API_URL}/donors`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/inventory`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/requests`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        const donors = await donorsRes.json();
        const inventory = await inventoryRes.json();
        const requests = await requestsRes.json();

        let insights = [];

        // 1. Low Stock Alert
        const lowStock = inventory.filter(i => i.units_available < 5);
        if (lowStock.length > 0) {
            insights.push(`🔴 Critical: ${lowStock.map(i => i.blood_group).join(', ')} are critically low!`);
        }

        // 2. Most Common Blood Group
        const groups = donors.reduce((acc, d) => {
            acc[d.blood_group] = (acc[d.blood_group] || 0) + 1;
            return acc;
        }, {});
        const max = Math.max(...Object.values(groups));
        const mostCommon = Object.keys(groups).find(k => groups[k] === max);
        if (mostCommon) {
            insights.push(`📊 Most common blood group: ${mostCommon} (${groups[mostCommon]} donors)`);
        }

        // 3. Pending Requests
        const pending = requests.filter(r => r.status === 'Pending');
        if (pending.length > 0) {
            insights.push(`⏳ ${pending.length} pending requests need attention!`);
        }

        // 4. Total Blood Units
        const totalUnits = inventory.reduce((sum, i) => sum + i.units_available, 0);
        insights.push(`📦 Total blood units available: ${totalUnits}`);

        // 5. Donor Count
        insights.push(`🩸 Total registered donors: ${donors.length}`);

        // 6. Emergency Requests
        const critical = requests.filter(r => r.urgency_level === 'Critical' && r.status === 'Pending');
        if (critical.length > 0) {
            insights.push(`🚨 ${critical.length} critical emergency requests pending!`);
        }

        // 7. Most Active Donor
        if (donors.length > 0) {
            const mostActive = donors.reduce((a, b) => a.total_donations > b.total_donations ? a : b);
            insights.push(`🏆 Most active donor: ${mostActive.full_name} (${mostActive.total_donations} donations)`);
        }

        return insights;
    } catch (error) {
        return ['🤖 AI Insights: Loading data...', '📊 Please refresh the page.'];
    }
}

// ============================================
// 1. UPDATED DASHBOARD WITH PROJECT STRUCTURE
// ============================================
async function loadDashboard() {
    const main = document.getElementById('mainContent');
    main.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

    try {
        const response = await fetch(`${API_URL}/stats`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const stats = await response.json();

        const inventoryRes = await fetch(`${API_URL}/inventory`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const inventory = await inventoryRes.json();

        // Get AI Insights
        const insights = await getAIInsights();

        main.innerHTML = `
            <!-- PROJECT STRUCTURE HERO BANNER -->
            <div class="hero-banner" style="background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460); border-radius: 20px; padding: 2.5rem; margin-bottom: 2rem; border: 1px solid rgba(255,71,87,0.3); text-align: center;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🩸</div>
                <h1 style="font-size: 2.5rem; font-weight: 800; background: linear-gradient(135deg, #ff4757, #ff6b81, #ffa502); -webkit-background-clip: text; background-clip: text; color: transparent; margin-bottom: 0.5rem;">
                    LifeSave Blood Bank System
                </h1>
                <p style="color: #c8d6e5; font-size: 1.1rem; margin-bottom: 0.5rem;">
                    A Complete Database Management System Project
                </p>
                <div style="display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; margin-top: 1rem;">
                    <span style="background: rgba(255,71,87,0.2); padding: 0.3rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(255,71,87,0.3);">
                        🗄️ MySQL 8.0
                    </span>
                    <span style="background: rgba(255,71,87,0.2); padding: 0.3rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(255,71,87,0.3);">
                        ⚡ Node.js + Express
                    </span>
                    <span style="background: rgba(255,71,87,0.2); padding: 0.3rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(255,71,87,0.3);">
                        🎨 HTML + CSS + JS
                    </span>
                    <span style="background: rgba(255,71,87,0.2); padding: 0.3rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(255,71,87,0.3);">
                        🤖 AI Insights
                    </span>
                    <span style="background: rgba(255,71,87,0.2); padding: 0.3rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(255,71,87,0.3);">
                        🔐 JWT Auth
                    </span>
                </div>
            </div>

            <!-- PROJECT STRUCTURE CARDS -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                <div class="card" style="border-left: 4px solid #ff4757;">
                    <h3 style="color: #ff4757;"><i class="fas fa-database"></i> Database Layer</h3>
                    <ul style="list-style: none; padding: 0; margin-top: 0.5rem; color: var(--text-secondary);">
                        <li>✅ 6 Normalized Tables</li>
                        <li>✅ Primary & Foreign Keys</li>
                        <li>✅ ACID Compliance</li>
                        <li>✅ Real-time Queries</li>
                    </ul>
                </div>
                <div class="card" style="border-left: 4px solid #ffa502;">
                    <h3 style="color: #ffa502;"><i class="fas fa-server"></i> Backend Layer</h3>
                    <ul style="list-style: none; padding: 0; margin-top: 0.5rem; color: var(--text-secondary);">
                        <li>✅ RESTful APIs</li>
                        <li>✅ JWT Authentication</li>
                        <li>✅ Role-Based Access</li>
                        <li>✅ 20+ API Endpoints</li>
                    </ul>
                </div>
                <div class="card" style="border-left: 4px solid #10b981;">
                    <h3 style="color: #10b981;"><i class="fas fa-laptop-code"></i> Frontend Layer</h3>
                    <ul style="list-style: none; padding: 0; margin-top: 0.5rem; color: var(--text-secondary);">
                        <li>✅ Glass-morphism UI</li>
                        <li>✅ Real-time Updates</li>
                        <li>✅ AI Chatbot</li>
                        <li>✅ Responsive Design</li>
                    </ul>
                </div>
            </div>

            <!-- AI Insights Card -->
            <div class="card" style="background: linear-gradient(135deg, rgba(255,71,87,0.1), rgba(255,107,129,0.1)); border: 1px solid rgba(255,71,87,0.3);">
                <div class="card-header">
                    <h2 style="color: #ff4757;"><i class="fas fa-robot"></i> AI Insights</h2>
                    <span style="font-size:0.7rem;background:rgba(255,71,87,0.2);padding:0.2rem 0.8rem;border-radius:20px;">Live Analysis</span>
                </div>
                <div id="insightsContainer" style="display:grid;grid-template-columns:1fr;gap:0.5rem;">
                    ${insights.map(insight => `
                        <div style="padding:0.5rem 1rem;background:rgba(255,255,255,0.05);border-radius:8px;border-left:3px solid #ff4757;">
                            ${insight}
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="stats-grid">
                <div class="stat-card"><div class="icon">🩸</div><div class="stat-value">${stats.activeDonors || 0}</div><div class="stat-label">Total Donors</div></div>
                <div class="stat-card"><div class="icon">📦</div><div class="stat-value">${stats.bloodUnits || 0}</div><div class="stat-label">Blood Units</div></div>
                <div class="stat-card"><div class="icon">⏳</div><div class="stat-value">${stats.pendingRequests || 0}</div><div class="stat-label">Pending Requests</div></div>
                <div class="stat-card"><div class="icon">❤️</div><div class="stat-value">${stats.livesSaved || 0}</div><div class="stat-label">Lives Saved</div></div>
            </div>

            <div class="card">
                <h2><i class="fas fa-warehouse"></i> Blood Inventory</h2>
                <div class="inventory-grid">
                    ${inventory.map(item => `
                        <div class="blood-item ${item.units_available < 5 ? 'low-stock' : ''}">
                            <div class="blood-group">${item.blood_group}</div>
                            <div class="units">${item.units_available} Units</div>
                            <div class="threshold-bar">
                                <div class="threshold-fill ${item.units_available > 20 ? 'good' : item.units_available > 10 ? 'medium' : 'low'}" 
                                     style="width: ${Math.min((item.units_available / 30) * 100, 100)}%"></div>
                            </div>
                            <div class="progress-container">
                                <span style="font-size:0.7rem;">${item.units_available < 5 ? '⚠️ Low Stock' : '✅ In Stock'}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <button class="btn-primary-full" onclick="openDonorModal()"><i class="fas fa-plus"></i> Register Donor</button>
                <button class="btn-emergency" onclick="openEmergencyModal()"><i class="fas fa-ambulance"></i> Emergency Request</button>
            </div>
        `;
    } catch (error) {
        main.innerHTML = '<div class="error">Error loading dashboard. Please refresh.</div>';
    }
}

// ============================================
// 2. DONORS PAGE
// ============================================
async function loadDonors() {
    const main = document.getElementById('mainContent');
    main.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading donors...</div>';

    try {
        const response = await fetch(`${API_URL}/donors`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const donors = await response.json();

        main.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-users"></i> Donors (${donors.length})</h2>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                        <input type="text" id="searchInput" placeholder="🔍 Search donors..." 
                               style="padding:0.5rem 1rem;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);">
                        <select id="filterBlood" style="padding:0.5rem 1rem;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);">
                            <option value="">All Blood Groups</option>
                            <option value="A+">A+</option><option value="A-">A-</option>
                            <option value="B+">B+</option><option value="B-">B-</option>
                            <option value="O+">O+</option><option value="O-">O-</option>
                            <option value="AB+">AB+</option><option value="AB-">AB-</option>
                        </select>
                        <button class="btn-primary-full" onclick="openDonorModal()">+ Add Donor</button>
                    </div>
                </div>
                <div class="table-container">
                    <table>
                        <thead><tr><th>Code</th><th>Name</th><th>Blood</th><th>Gender</th><th>Phone</th><th>City</th><th>Donations</th></tr></thead>
                        <tbody id="donorsTable">
                            ${donors.map(d => `
                                <tr>
                                    <td><strong>${d.donor_code}</strong></td>
                                    <td>${d.full_name}</td>
                                    <td><span class="blood-tag" style="background:#ff4757;padding:2px 10px;border-radius:12px;">${d.blood_group}</span></td>
                                    <td>${d.gender || '-'}</td>
                                    <td>${d.phone}</td>
                                    <td>${d.city || '-'}</td>
                                    <td>${d.total_donations}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Search functionality
        document.getElementById('searchInput')?.addEventListener('keyup', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#donorsTable tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });

        // Filter functionality
        document.getElementById('filterBlood')?.addEventListener('change', (e) => {
            const filter = e.target.value;
            const rows = document.querySelectorAll('#donorsTable tr');
            rows.forEach(row => {
                const bloodGroup = row.querySelector('.blood-tag')?.textContent || '';
                row.style.display = filter === '' || bloodGroup === filter ? '' : 'none';
            });
        });

    } catch (error) {
        main.innerHTML = '<div class="error">Error loading donors.</div>';
    }
}

// ============================================
// 3. EMERGENCY PAGE
// ============================================
async function loadEmergency() {
    const main = document.getElementById('mainContent');
    main.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading requests...</div>';

    try {
        const response = await fetch(`${API_URL}/requests`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const requests = await response.json();

        const pendingCount = requests.filter(r => r.status === 'Pending').length;

        main.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card"><div class="icon">⏳</div><div class="stat-value">${pendingCount}</div><div class="stat-label">Pending Requests</div></div>
                <div class="stat-card"><div class="icon">✅</div><div class="stat-value">${requests.filter(r => r.status === 'Approved').length}</div><div class="stat-label">Approved</div></div>
                <div class="stat-card"><div class="icon">📋</div><div class="stat-value">${requests.length}</div><div class="stat-label">Total Requests</div></div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-ambulance"></i> Emergency Requests</h2>
                    <button class="btn-emergency" onclick="openEmergencyModal()">+ New Request</button>
                </div>
                <div id="requestsList">
                    ${requests.map(req => `
                        <div class="request-item ${req.status === 'Pending' ? 'pending' : 'approved'}">
                            <div>
                                <strong>${req.patient_name}</strong>
                                <small>${req.patient_blood_group} • ${req.units_requested} units</small>
                                <small>🏥 ${req.hospital_name || 'No hospital'}</small>
                                <small>📅 ${new Date(req.request_date).toLocaleString()}</small>
                            </div>
                            <div style="display:flex;align-items:center;gap:0.5rem;">
                                <span class="status-badge ${req.status.toLowerCase()}">${req.status}</span>
                                ${req.status === 'Pending' ? `
                                    <button onclick="updateStatus(${req.request_id}, 'Approved')" class="btn-approve">✓</button>
                                    <button onclick="updateStatus(${req.request_id}, 'Rejected')" class="btn-reject">✗</button>
                                ` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } catch (error) {
        main.innerHTML = '<div class="error">Error loading requests.</div>';
    }
}

// Update status function
async function updateStatus(requestId, status) {
    try {
        const response = await fetch(`${API_URL}/requests/${requestId}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        if (response.ok) {
            showNotification(`✅ Request ${status}!`);
            loadEmergency(); // Refresh the page
        } else {
            showNotification('❌ Error updating status.', 'error');
        }
    } catch (error) {
        showNotification('❌ Error updating status.', 'error');
    }
}

// ============================================
// 4. INVENTORY PAGE
// ============================================
async function loadInventory() {
    const main = document.getElementById('mainContent');
    main.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading inventory...</div>';

    try {
        const response = await fetch(`${API_URL}/inventory`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const inventory = await response.json();

        main.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-warehouse"></i> Blood Inventory Management</h2>
                    <span style="background:#ff4757;padding:0.2rem 0.8rem;border-radius:20px;font-size:0.8rem;">
                        ${inventory.reduce((sum, i) => sum + i.units_available, 0)} Total Units
                    </span>
                </div>
                <div class="inventory-grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));">
                    ${inventory.map(item => `
                        <div class="blood-item ${item.units_available < 5 ? 'low-stock' : ''}" 
                             style="padding:1.2rem;border-radius:15px;">
                            <div class="blood-group" style="font-size:1.8rem;">${item.blood_group}</div>
                            <div class="units" style="font-size:1.2rem;font-weight:600;">${item.units_available} Units</div>
                            <div class="threshold-bar" style="margin-top:0.5rem;">
                                <div class="threshold-fill ${item.units_available > 20 ? 'good' : item.units_available > 10 ? 'medium' : 'low'}" 
                                     style="width: ${Math.min((item.units_available / 30) * 100, 100)}%;height:6px;"></div>
                            </div>
                            <div style="font-size:0.7rem;margin-top:0.3rem;color:var(--text-secondary);">
                                ${item.units_available < 5 ? '⚠️ Critical Low Stock' : 
                                  item.units_available < 10 ? '⚠️ Low Stock' : 
                                  '✅ Stock Available'}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="card" style="margin-top:1rem;">
                <h3><i class="fas fa-chart-bar"></i> Stock Summary</h3>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-top:0.5rem;">
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h4 style="color:#ff4757;">${inventory.filter(i => i.units_available < 5).length}</h4>
                        <p style="color:var(--text-secondary);font-size:0.8rem;">Blood Groups Low Stock</p>
                    </div>
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h4 style="color:#ffa502;">${inventory.filter(i => i.units_available >= 5 && i.units_available < 10).length}</h4>
                        <p style="color:var(--text-secondary);font-size:0.8rem;">Blood Groups Medium Stock</p>
                    </div>
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h4 style="color:#10b981;">${inventory.filter(i => i.units_available >= 10).length}</h4>
                        <p style="color:var(--text-secondary);font-size:0.8rem;">Blood Groups Good Stock</p>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        main.innerHTML = '<div class="error">Error loading inventory.</div>';
    }
}

// ============================================
// 5. ANALYTICS PAGE
// ============================================
async function loadAnalytics() {
    const main = document.getElementById('mainContent');
    main.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading analytics...</div>';

    try {
        const [statsRes, trendsRes, bloodStatsRes] = await Promise.all([
            fetch(`${API_URL}/blood-stats`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/trends`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/stats`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        const bloodStats = await statsRes.json();
        const trends = await trendsRes.json();
        const stats = await bloodStatsRes.json();

        main.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card"><div class="icon">🩸</div><div class="stat-value">${stats.activeDonors || 0}</div><div class="stat-label">Total Donors</div></div>
                <div class="stat-card"><div class="icon">📊</div><div class="stat-value">${bloodStats.reduce((s,b) => s + b.donor_count, 0)}</div><div class="stat-label">Donors by Group</div></div>
                <div class="stat-card"><div class="icon">📈</div><div class="stat-value">${trends.length}</div><div class="stat-label">Months Data</div></div>
            </div>

            <div class="card">
                <h2><i class="fas fa-chart-pie"></i> Donors by Blood Group</h2>
                <canvas id="bloodChart"></canvas>
            </div>

            <div class="card">
                <h2><i class="fas fa-chart-line"></i> Donation Trends</h2>
                <canvas id="trendChart"></canvas>
            </div>

            <div class="card">
                <h2><i class="fas fa-info-circle"></i> Summary Insights</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:1rem;">
                    <div style="background:rgba(255,71,87,0.1);padding:1rem;border-radius:12px;border-left:3px solid #ff4757;">
                        <p style="color:var(--text-secondary);font-size:0.8rem;">Most Common Blood Group</p>
                        <h3 style="color:#ff4757;">${bloodStats.length > 0 ? bloodStats.reduce((a,b) => a.donor_count > b.donor_count ? a : b).blood_group : 'N/A'}</h3>
                    </div>
                    <div style="background:rgba(16,185,129,0.1);padding:1rem;border-radius:12px;border-left:3px solid #10b981;">
                        <p style="color:var(--text-secondary);font-size:0.8rem;">Total Donations</p>
                        <h3 style="color:#10b981;">${stats.livesSaved || 0}</h3>
                    </div>
                </div>
            </div>
        `;

        // Blood Chart
        if (bloodStats.length > 0) {
            new Chart(document.getElementById('bloodChart'), {
                type: 'bar',
                data: {
                    labels: bloodStats.map(b => b.blood_group),
                    datasets: [{
                        label: 'Number of Donors',
                        data: bloodStats.map(b => b.donor_count),
                        backgroundColor: '#ff4757',
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { labels: { color: 'white' } }
                    }
                }
            });
        }

        // Trend Chart
        if (trends.length > 0) {
            new Chart(document.getElementById('trendChart'), {
                type: 'line',
                data: {
                    labels: trends.map(t => t.month),
                    datasets: [{
                        label: 'Donations',
                        data: trends.map(t => t.donations),
                        borderColor: '#ff4757',
                        fill: true,
                        backgroundColor: 'rgba(255,71,87,0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { labels: { color: 'white' } }
                    }
                }
            });
        }

    } catch (error) {
        main.innerHTML = '<div class="error">Error loading analytics.</div>';
    }
}

// ============================================
// 6. REPORTS PAGE
// ============================================
async function loadReports() {
    const main = document.getElementById('mainContent');
    main.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading reports...</div>';

    try {
        const [donorsRes, statsRes, requestsRes] = await Promise.all([
            fetch(`${API_URL}/donors`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/stats`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/requests`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        const donors = await donorsRes.json();
        const stats = await statsRes.json();
        const requests = await requestsRes.json();

        main.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h2><i class="fas fa-file-alt"></i> Reports & Analytics</h2>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                        <button onclick="exportCSV()" class="btn-primary-full" style="background:#10b981;">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button onclick="exportPDF()" class="btn-primary-full" style="background:#ff4757;">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                        <button onclick="exportExcel()" class="btn-primary-full" style="background:#0f7b3e;">
                            <i class="fas fa-file-excel"></i> Excel
                        </button>
                        <button onclick="printReport()" class="btn-primary-full" style="background:#6c5ce7;">
                            <i class="fas fa-print"></i> Print
                        </button>
                    </div>
                </div>
            </div>

            <div class="card">
                <h2>📊 Summary Report</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;">
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h3 style="color:#ff4757;">${stats.activeDonors || 0}</h3>
                        <p style="color:var(--text-secondary);">Total Donors</p>
                    </div>
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h3 style="color:#ffa502;">${stats.bloodUnits || 0}</h3>
                        <p style="color:var(--text-secondary);">Blood Units</p>
                    </div>
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h3 style="color:#10b981;">${stats.livesSaved || 0}</h3>
                        <p style="color:var(--text-secondary);">Lives Saved</p>
                    </div>
                    <div style="background:var(--bg-card);padding:1rem;border-radius:12px;text-align:center;">
                        <h3 style="color:#ff6b81;">${requests.filter(r => r.status === 'Pending').length}</h3>
                        <p style="color:var(--text-secondary);">Pending Requests</p>
                    </div>
                </div>
            </div>

            <div class="card">
                <h2>👥 Donor List</h2>
                <div class="table-container">
                    <table>
                        <thead><tr><th>Code</th><th>Name</th><th>Blood</th><th>Phone</th><th>City</th><th>Donations</th></tr></thead>
                        <tbody>
                            ${donors.slice(0, 5).map(d => `
                                <tr>
                                    <td>${d.donor_code}</td>
                                    <td>${d.full_name}</td>
                                    <td><span style="background:#ff4757;padding:2px 10px;border-radius:12px;">${d.blood_group}</span></td>
                                    <td>${d.phone}</td>
                                    <td>${d.city || '-'}</td>
                                    <td>${d.total_donations}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    ${donors.length > 5 ? `<p style="text-align:center;margin-top:0.5rem;color:var(--text-secondary);">... and ${donors.length - 5} more donors</p>` : ''}
                </div>
            </div>
        `;
    } catch (error) {
        main.innerHTML = '<div class="error">Error loading reports.</div>';
    }
}

// ============================================
// FIXED EXPORT FUNCTIONS - ALL WORKING
// ============================================

// 1. EXPORT AS CSV (Working)
async function exportCSV() {
    try {
        showNotification('📥 Generating CSV...', 'warning');
        
        const response = await fetch(`${API_URL}/donors`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const donors = await response.json();

        if (!donors || donors.length === 0) {
            showNotification('❌ No donors to export.', 'error');
            return;
        }

        let csv = 'Code,Name,Blood Group,Gender,Phone,City,Donations,Registration Date\n';
        donors.forEach(d => {
            csv += `"${d.donor_code}","${d.full_name}","${d.blood_group}","${d.gender || '-'}","${d.phone}","${d.city || '-'}",${d.total_donations},"${new Date(d.registration_date).toLocaleDateString()}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `donors_${new Date().toISOString().slice(0,10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showNotification(`✅ ${donors.length} donors exported as CSV!`);
    } catch (error) {
        console.error('CSV Export Error:', error);
        showNotification('❌ Error exporting CSV.', 'error');
    }
}

// 2. EXPORT AS PDF (Fixed - Uses API Data)
function exportPDF() {
    try {
        showNotification('📄 Generating PDF...', 'warning');
        
        fetch(`${API_URL}/donors`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(donors => {
            if (!donors || donors.length === 0) {
                showNotification('❌ No donor data to export.', 'error');
                return;
            }

            let tableRows = '';
            donors.forEach(d => {
                tableRows += `
                    <tr>
                        <td>${d.donor_code}</td>
                        <td>${d.full_name}</td>
                        <td>${d.blood_group}</td>
                        <td>${d.gender || '-'}</td>
                        <td>${d.phone}</td>
                        <td>${d.city || '-'}</td>
                        <td>${d.total_donations}</td>
                    </tr>
                `;
            });

            const printContent = `
                <html>
                <head>
                    <title>LifeSave Blood Bank - Donor Report</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 30px; }
                        h1 { color: #ff4757; text-align: center; font-size: 28px; }
                        .header { text-align: center; margin-bottom: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th { background: #ff4757; color: white; padding: 10px; text-align: left; }
                        td { padding: 8px; border-bottom: 1px solid #ddd; }
                        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
                        .total { text-align: right; margin-top: 10px; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>🩸 LifeSave Blood Bank</h1>
                        <p>Donor Report - Generated on ${new Date().toLocaleString()}</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Blood Group</th>
                                <th>Gender</th>
                                <th>Phone</th>
                                <th>City</th>
                                <th>Donations</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                    <div class="total">
                        Total Donors: ${donors.length}
                    </div>
                    <div class="footer">
                        © ${new Date().getFullYear()} LifeSave Blood Bank | All Rights Reserved
                    </div>
                </body>
                </html>
            `;

            const printWindow = window.open('', '_blank', 'width=800,height=600');
            if (!printWindow) {
                showNotification('❌ Please allow popups for this site.', 'error');
                return;
            }

            printWindow.document.write(printContent);
            printWindow.document.close();
            
            printWindow.onload = function() {
                printWindow.print();
                showNotification('✅ PDF generated successfully!');
            };
        })
        .catch(error => {
            console.error('PDF Export Error:', error);
            showNotification('❌ Error fetching donor data.', 'error');
        });

    } catch (error) {
        console.error('PDF Export Error:', error);
        showNotification('❌ Error generating PDF.', 'error');
    }
}

// 3. EXPORT AS EXCEL (Fixed - Uses API Data)
function exportExcel() {
    try {
        showNotification('📊 Generating Excel...', 'warning');
        
        fetch(`${API_URL}/donors`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(donors => {
            if (!donors || donors.length === 0) {
                showNotification('❌ No donor data to export.', 'error');
                return;
            }

            let html = `<html><head><meta charset="UTF-8"><style>th{background:#ff4757;color:white;padding:8px;}td{padding:6px;border:1px solid #ddd;}</style></head><body>
                <h2>🩸 LifeSave Blood Bank - Donor Report</h2>
                <p>Generated: ${new Date().toLocaleString()}</p>
                <table><thead><tr><th>Code</th><th>Name</th><th>Blood</th><th>Gender</th><th>Phone</th><th>City</th><th>Donations</th></tr></thead><tbody>`;
            
            donors.forEach(d => {
                html += `
                    <tr>
                        <td>${d.donor_code}</td>
                        <td>${d.full_name}</td>
                        <td>${d.blood_group}</td>
                        <td>${d.gender || '-'}</td>
                        <td>${d.phone}</td>
                        <td>${d.city || '-'}</td>
                        <td>${d.total_donations}</td>
                    </tr>
                `;
            });
            
            html += `</tbody></table><p>Total Donors: ${donors.length}</p></body></html>`;

            const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `donors_${new Date().toISOString().slice(0,10)}.xls`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            showNotification(`✅ ${donors.length} donors exported as Excel!`);
        })
        .catch(error => {
            console.error('Excel Export Error:', error);
            showNotification('❌ Error fetching donor data.', 'error');
        });
        
    } catch (error) {
        console.error('Excel Export Error:', error);
        showNotification('❌ Error exporting Excel.', 'error');
    }
}

// 4. PRINT REPORT (Fixed - Uses API Data)
function printReport() {
    try {
        showNotification('🖨️ Preparing print...', 'warning');
        
        fetch(`${API_URL}/donors`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(donors => {
            if (!donors || donors.length === 0) {
                showNotification('❌ No donor data to print.', 'error');
                return;
            }

            let tableRows = '';
            donors.forEach(d => {
                tableRows += `
                    <tr>
                        <td>${d.donor_code}</td>
                        <td>${d.full_name}</td>
                        <td>${d.blood_group}</td>
                        <td>${d.gender || '-'}</td>
                        <td>${d.phone}</td>
                        <td>${d.city || '-'}</td>
                        <td>${d.total_donations}</td>
                    </tr>
                `;
            });

            const printContent = `
                <html>
                <head>
                    <title>LifeSave Blood Bank - Print Report</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 30px; }
                        h1 { color: #ff4757; text-align: center; font-size: 28px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th { background: #ff4757; color: white; padding: 10px; text-align: left; }
                        td { padding: 8px; border-bottom: 1px solid #ddd; }
                        .footer { text-align: center; margin-top: 30px; color: #666; }
                        @media print {
                            body { padding: 20px; }
                        }
                    </style>
                </head>
                <body>
                    <h1>🩸 LifeSave Blood Bank</h1>
                    <p>Donor Report - ${new Date().toLocaleString()}</p>
                    <table>
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Blood Group</th>
                                <th>Gender</th>
                                <th>Phone</th>
                                <th>City</th>
                                <th>Donations</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                    <div class="footer">
                        <p>Total Donors: ${donors.length}</p>
                        <p>© ${new Date().getFullYear()} LifeSave Blood Bank</p>
                    </div>
                </body>
                </html>
            `;

            const printWindow = window.open('', '_blank', 'width=900,height=700');
            if (!printWindow) {
                showNotification('❌ Please allow popups for this site.', 'error');
                return;
            }

            printWindow.document.write(printContent);
            printWindow.document.close();
            
            printWindow.onload = function() {
                printWindow.print();
                showNotification('✅ Print sent!');
            };
        })
        .catch(error => {
            console.error('Print Error:', error);
            showNotification('❌ Error fetching donor data.', 'error');
        });
        
    } catch (error) {
        console.error('Print Error:', error);
        showNotification('❌ Error printing.', 'error');
    }
}

// ============================================
// AI CHATBOT FUNCTIONS
// ============================================
function toggleChatbot() {
    const window = document.getElementById('chatbotWindow');
    if (window) {
        window.style.display = window.style.display === 'none' ? 'block' : 'none';
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const message = input.value.trim();
    if (!message) return;

    const messages = document.getElementById('chatMessages');
    if (!messages) return;
    
    // Add user message
    messages.innerHTML += `<div style="text-align:right;margin:0.5rem 0;"><span style="background:linear-gradient(135deg,#ff4757,#ff6b81);padding:0.5rem 1rem;border-radius:14px;display:inline-block;max-width:80%;">${message}</span></div>`;

    // AI Response Logic
    let response = "";
    const msg = message.toLowerCase();

    if (msg.includes('donate') || msg.includes('donation')) {
        response = "💉 To donate blood:\n• Age: 18-65 years\n• Weight: 45kg+\n• Hemoglobin: 12.5g/dL (F) / 13.0g/dL (M)\n• Wait 90 days between donations";
    } else if (msg.includes('request') || msg.includes('need')) {
        response = "🏥 To request blood:\n1. Go to 'Emergency' page\n2. Click 'New Request'\n3. Fill patient details\n4. Submit request";
    } else if (msg.includes('eligibility') || msg.includes('eligible')) {
        response = "✅ You are eligible if:\n• Age: 18-65 years\n• Weight: 45kg or more\n• No recent tattoos/piercings\n• Not pregnant/breastfeeding\n• No fever/infection";
    } else if (msg.includes('hello') || msg.includes('hi')) {
        response = "👋 Hello! I'm your Blood Bank AI Assistant. How can I help you?";
    } else if (msg.includes('stock') || msg.includes('inventory')) {
        response = "📦 To check blood inventory:\n1. Go to 'Inventory' page\n2. View all blood groups\n3. See units available\n4. Check stock status";
    } else if (msg.includes('thank')) {
        response = "🙂 You're welcome! Is there anything else I can help with?";
    } else {
        response = "🤔 I can help with:\n• 💉 Donation eligibility\n• 🏥 Requesting blood\n• 📊 Inventory status\n• ✅ Eligibility criteria\n\nType 'help' for more options.";
    }

    // Add AI response
    setTimeout(() => {
        messages.innerHTML += `<div style="margin:0.5rem 0;"><span style="background:rgba(255,255,255,0.08);padding:0.5rem 1rem;border-radius:14px;display:inline-block;max-width:80%;white-space:pre-line;">${response}</span></div>`;
        messages.scrollTop = messages.scrollHeight;
    }, 300);

    input.value = '';
    messages.scrollTop = messages.scrollHeight;
}

// Enter key support
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && document.activeElement?.id === 'chatInput') {
        sendMessage();
    }
});

// ============================================
// NOTIFICATION & MODAL FUNCTIONS
// ============================================
function showNotification(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `notification ${type}`;
    el.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> ${message}`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
}

function openDonorModal() { document.getElementById('donorModal').style.display = 'flex'; }
function openEmergencyModal() { document.getElementById('emergencyModal').style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

window.onclick = (e) => { if (e.target.classList.contains('modal-glass')) e.target.style.display = 'none'; };

// ============================================
// LOGOUT
// ============================================
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// ============================================
// FORM HANDLERS
// ============================================
document.getElementById('donorForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const gender = document.getElementById('gender').value;
    const dateOfBirth = document.getElementById('dateOfBirth').value;
    const bloodGroup = document.getElementById('bloodGroup').value;
    const weight = document.getElementById('weight').value;
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const city = document.getElementById('city').value.trim();

    if (!fullName || !bloodGroup || !phone) {
        showNotification('Please fill all required fields', 'error');
        return;
    }

    function calculateAge(dob) {
        if (!dob) return null;
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    }

    const data = {
        full_name: fullName,
        blood_group: bloodGroup,
        phone: phone,
        age: calculateAge(dateOfBirth) || 25,
        gender: gender || 'Male',
        weight_kg: weight ? parseFloat(weight) : null,
        email: email || null,
        city: city || null,
        date_of_birth: dateOfBirth || null
    };

    try {
        const response = await fetch(`${API_URL}/donors`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            showNotification(`✅ Donor ${data.full_name} registered!`);
            closeModal('donorModal');
            document.getElementById('donorForm').reset();
            loadDonors();
        } else {
            showNotification(result.error || 'Registration failed.', 'error');
        }
    } catch (error) {
        showNotification('Error registering donor.', 'error');
    }
});

document.getElementById('emergencyForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        patient_name: document.getElementById('patientName').value.trim(),
        blood_group: document.getElementById('reqBloodGroup').value,
        units_needed: parseInt(document.getElementById('units').value),
        hospital: document.getElementById('hospital').value || null,
        contact_phone: document.getElementById('contactPhone').value.trim(),
        urgency_level: document.getElementById('urgencyLevel').value
    };

    if (!data.patient_name || !data.blood_group || !data.units_needed || !data.contact_phone) {
        showNotification('Please fill all required fields', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/requests`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            showNotification('🚨 Emergency request submitted!');
            closeModal('emergencyModal');
            document.getElementById('emergencyForm').reset();
            loadEmergency();
        } else {
            showNotification(result.error || 'Submission failed.', 'error');
        }
    } catch (error) {
        showNotification('Error submitting request.', 'error');
    }
});

// ============================================
// LOAD INITIAL PAGE
// ============================================
loadDashboard();