// --- AUTHENTICATION GUARD ---
(function() {
  const isLoggedIn = sessionStorage.getItem('sgn_admin_logged_in');
  if (isLoggedIn !== 'true') {
    // If not logged in, redirect to login page immediately
    window.location.replace('login.html');
  }
})();

function logoutAdmin() {
  sessionStorage.removeItem('sgn_admin_logged_in');
  sessionStorage.removeItem('sgn_admin_user');
  window.location.replace('login.html');
}
window.logoutAdmin = logoutAdmin;

/* Admin Dashboard JavaScript */

let globalEnquiries = [];

document.addEventListener('DOMContentLoaded', () => {
  initData();
  renderAll();
  initChart();
  startClock();

  // Search
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderTable(e.target.value);
    });
  }

  // Modal logic
  const btnNew = document.getElementById('btnNewEnquiry');
  const btnCancel = document.getElementById('btnCancelModal');
  const modal = document.getElementById('enquiryModal');
  const form = document.getElementById('enquiryForm');

  if (btnNew) btnNew.addEventListener('click', () => modal.classList.add('active'));
  if (btnCancel) btnCancel.addEventListener('click', () => modal.classList.remove('active'));
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newEnq = {
        id: Date.now(), // unique ID
        name: document.getElementById('modalName').value,
        city: document.getElementById('modalCity').value,
        phone: document.getElementById('modalPhone')?.value || '',
        budget: document.getElementById('modalBudget').value,
        quote: document.getElementById('modalQuote').value,
        followupStatus: document.getElementById('modalFollowup').value,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
      };
      
      globalEnquiries.unshift(newEnq);
      saveData();
      renderAll();
      modal.classList.remove('active');
      form.reset();
    });
  }

  // View Modal logic
  const viewModal = document.getElementById('viewModal');
  const viewForm = document.getElementById('viewForm');
  const btnCancelView = document.getElementById('btnCancelViewModal');

  if (btnCancelView) btnCancelView.addEventListener('click', () => viewModal.classList.remove('active'));
  if (viewForm) {
    viewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = parseInt(document.getElementById('viewId').value, 10);
      const enq = globalEnquiries.find(item => item.id === id);
      
      if (enq) {
        enq.name = document.getElementById('viewName').value;
        enq.phone = document.getElementById('viewPhone').value;
        enq.email = document.getElementById('viewEmail').value;
        enq.city = document.getElementById('viewCity').value;
        enq.plotLocation = document.getElementById('viewPlotLocation').value;
        enq.plotSize = document.getElementById('viewPlotSize').value;
        enq.budget = document.getElementById('viewBudget').value;
        enq.constructionType = document.getElementById('viewConstructionType').value;
        enq.startDate = document.getElementById('viewStartDate').value;
        enq.quote = document.getElementById('viewQuote').value;
        enq.followupStatus = document.getElementById('viewFollowup').value;
        enq.notes = document.getElementById('viewNotes').value;
        
        saveData();
        renderAll();
        viewModal.classList.remove('active');
      }
    });
  }
});

function initData() {
  const stored = JSON.parse(localStorage.getItem('arboria_enquiries_v2') || 'null');
  if (stored) {
    globalEnquiries = stored;
    const defaultPhones = {
      'Rajesh Kumar': '+91 98450 12345',
      'Priya Sharma': '+91 97312 34567',
      'Arun Menon': '+91 94440 56789',
      'Ananya Reddy': '+91 98860 67890',
      'Vikram Singh': '+91 98200 78901'
    };
    let updated = false;
    globalEnquiries.forEach(e => {
      if (!e.phone && defaultPhones[e.name]) {
        e.phone = defaultPhones[e.name];
        updated = true;
      }
    });
    if (updated) saveData();
  } else {
    // Initial sample data
    globalEnquiries = [
      { id: 1, name: 'Rajesh Kumar', phone: '+91 98450 12345', date: 'Aug 2, 09:30 AM', city: 'Bangalore', budget: '₹2.8 Cr', quote: 'sent', followupStatus: 'Urgent' },
      { id: 2, name: 'Priya Sharma', phone: '+91 97312 34567', date: 'Aug 1, 04:15 PM', city: 'Hyderabad', budget: '₹1.5 Cr', quote: 'pending', followupStatus: 'Pending' },
      { id: 3, name: 'Arun Menon', phone: '+91 94440 56789', date: 'Jul 31, 11:45 AM', city: 'Chennai', budget: '₹3.2 Cr', quote: 'sent', followupStatus: 'Done' },
      { id: 4, name: 'Ananya Reddy', phone: '+91 98860 67890', date: 'Jul 30, 02:20 PM', city: 'Pune', budget: '₹4.5 Cr', quote: 'new', followupStatus: 'Pending' },
      { id: 5, name: 'Vikram Singh', phone: '+91 98200 78901', date: 'Jul 29, 10:00 AM', city: 'Mumbai', budget: '₹2.1 Cr', quote: 'new', followupStatus: 'Pending' }
    ];
    saveData();
  }
}

function saveData() {
  localStorage.setItem('arboria_enquiries_v2', JSON.stringify(globalEnquiries));
}

function isWithin30Days(enquiry) {
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  if (enquiry.submittedAt) {
    const t = new Date(enquiry.submittedAt).getTime();
    if (!isNaN(t)) return (now - t) <= thirtyDaysMs;
  }
  if (enquiry.id && typeof enquiry.id === 'number' && enquiry.id > 1000000000000) {
    return (now - enquiry.id) <= thirtyDaysMs;
  }
  if (enquiry.date) {
    const currentYear = new Date().getFullYear();
    const parsed = new Date(`${enquiry.date}, ${currentYear}`).getTime();
    if (!isNaN(parsed)) {
      return (now - parsed) <= thirtyDaysMs;
    }
  }
  return true;
}

function updateStatsCards() {
  const totalEl = document.getElementById('totalEnquiries');
  const newLeadsEl = document.getElementById('newLeads');
  const ongoingEl = document.getElementById('ongoingProjects');
  const completedEl = document.getElementById('completedProjects');

  const total = globalEnquiries.length;
  
  const newLeads = globalEnquiries.filter(e => {
    const isNew = (e.quote || 'new').toLowerCase() === 'new';
    return isNew && isWithin30Days(e);
  }).length;

  const ongoing = globalEnquiries.filter(e => {
    const isAccepted = (e.quote || '').toLowerCase() === 'accepted';
    const isNotDone = (e.followupStatus || '').toLowerCase() !== 'done';
    return isAccepted && isNotDone;
  }).length;

  const doneCount = globalEnquiries.filter(e => (e.followupStatus || '').toLowerCase() === 'done').length;
  const completed = 15 + doneCount;

  if (totalEl) totalEl.textContent = total;
  if (newLeadsEl) newLeadsEl.textContent = newLeads;
  if (ongoingEl) ongoingEl.textContent = ongoing;
  if (completedEl) completedEl.textContent = completed;
}

function renderAll() {
  renderTable(document.getElementById('searchInput')?.value || '');
  renderCustomerCards();
  renderFollowups();
  updateChartData();
  updateStatsCards();
}

function renderTable(filterQuery = '') {
  const table = document.getElementById('enquiriesTable');
  if (!table) return;

  const q = filterQuery.toLowerCase();
  const filtered = globalEnquiries.filter(e => {
    return (e.name || '').toLowerCase().includes(q) || 
           (e.city || '').toLowerCase().includes(q) || 
           (e.followupStatus || '').toLowerCase().includes(q);
  });

  table.innerHTML = filtered.slice(0, 10).map(e => {
    const quoteStatus = (e.quote || 'new').toLowerCase();
    
    // Followup dropdown
    const statuses = ['Pending', 'Urgent', 'Done'];
    const optionsHtml = statuses.map(s => 
      `<option value="${s}" ${e.followupStatus === s ? 'selected' : ''}>${s}</option>`
    ).join('');

    // Quote dropdown
    const quoteStatuses = ['new', 'pending', 'sent', 'accepted'];
    const quoteOptionsHtml = quoteStatuses.map(s => 
      `<option value="${s}" ${quoteStatus === s ? 'selected' : ''}>${capitalize(s)}</option>`
    ).join('');

    return `
      <tr>
        <td><strong>${escapeHtml(e.name || '—')}</strong></td>
        <td>${escapeHtml(e.city || '—')}</td>
        <td>${escapeHtml(e.budget || '—')}</td>
        <td>
          <select class="followup-select" onchange="updateQuote(${e.id}, this.value)" style="background: var(--gray-100);">
            ${quoteOptionsHtml}
          </select>
        </td>
        <td>
          <select class="followup-select" onchange="updateFollowup(${e.id}, this.value)">
            ${optionsHtml}
          </select>
        </td>
        <td>
          <button class="btn-action" onclick="openViewModal(${e.id})">View</button>
          <button class="btn-cancel" onclick="deleteEnquiry(${e.id})">Cancel</button>
        </td>
      </tr>
    `;
  }).join('');
}

// Global functions for inline HTML handlers
window.updateQuote = function(id, newStatus) {
  const enq = globalEnquiries.find(e => e.id == id);
  if (enq) {
    enq.quote = newStatus;
    saveData();
    renderAll();
  }
};

window.updateFollowup = function(id, newStatus) {
  const enq = globalEnquiries.find(e => e.id == id);
  if (enq) {
    enq.followupStatus = newStatus;
    saveData();
    renderFollowups();
    updateStatsCards();
  }
};

window.deleteEnquiry = function(id) {
  globalEnquiries = globalEnquiries.filter(e => e.id != id);
  saveData();
  renderAll();
};

window.openViewModal = function(id) {
  // Use loose equality (==) in case ID is a string in some older localStorage entries
  const enq = globalEnquiries.find(e => e.id == id);
  if (!enq) {
    console.error("Enquiry not found for ID:", id);
    return;
  }

  document.getElementById('viewId').value = enq.id || '';
  document.getElementById('viewName').value = enq.name || '';
  document.getElementById('viewPhone').value = enq.phone || '';
  document.getElementById('viewEmail').value = enq.email || '';
  document.getElementById('viewCity').value = enq.city || '';
  document.getElementById('viewPlotLocation').value = enq.plotLocation || '';
  document.getElementById('viewPlotSize').value = enq.plotSize || '';
  document.getElementById('viewBudget').value = enq.budget || '';
  document.getElementById('viewConstructionType').value = enq.constructionType || '';
  document.getElementById('viewStartDate').value = enq.startDate || '';
  document.getElementById('viewQuote').value = (enq.quote || 'new').toLowerCase();
  document.getElementById('viewFollowup').value = enq.followupStatus || 'Pending';
  document.getElementById('viewMessage').value = enq.message || 'No message provided.';
  document.getElementById('viewNotes').value = enq.notes || '';

  document.getElementById('viewModal').classList.add('active');
};

function renderCustomerCards() {
  const container = document.getElementById('customerCards');
  if (!container) return;

  container.innerHTML = globalEnquiries.slice(0, 5).map(c => {
    const phoneHtml = c.phone 
      ? `<span style="color: var(--charcoal); font-weight: 500; display: inline-flex; align-items: center; gap: 4px;">• 📞 ${escapeHtml(c.phone)}</span>` 
      : '';

    return `
      <div class="customer-card">
        <div class="customer-avatar">${escapeHtml(getInitials(c.name || 'U'))}</div>
        <div class="customer-info" style="flex: 1;">
          <strong>${escapeHtml(c.name || '—')}</strong>
          <span style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 0.825rem; color: var(--gray-500); margin-top: 2px;">
            <span>${escapeHtml(c.city || 'New Lead')}</span>
            ${phoneHtml}
          </span>
        </div>
        <div class="customer-date" style="font-size: 0.75rem; color: var(--gray-500); white-space: nowrap; text-align: right;">
          ${escapeHtml(c.date || 'Just now')}
        </div>
      </div>
    `;
  }).join('');
}

function renderFollowups() {
  const container = document.getElementById('followupList');
  if (!container) return;

  // Show only Urgent or Pending, limited to 5
  const list = globalEnquiries.filter(e => e.followupStatus !== 'Done').slice(0, 5);
  
  if (list.length === 0) {
    container.innerHTML = `<div style="padding: 16px; color: var(--gray-500); font-size: 0.85rem;">All caught up! No pending follow-ups.</div>`;
    return;
  }

  container.innerHTML = list.map(e => {
    const statusLower = (e.followupStatus || 'pending').toLowerCase();
    return `
      <div class="followup-item">
        <div class="followup-dot ${statusLower}"></div>
        <div class="followup-info">
          <strong>${escapeHtml(e.name || '—')}</strong>
          <span>${escapeHtml(e.city || '—')}</span>
        </div>
        <span class="followup-badge ${statusLower}">${escapeHtml(e.followupStatus || 'Pending')}</span>
      </div>
    `;
  }).join('');
}

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function startClock() {
  const dateEl = document.getElementById('liveDate');
  const timeEl = document.getElementById('liveTime');
  
  if (!dateEl || !timeEl) return;
  
  function update() {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    timeEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }
  
  update();
  setInterval(update, 60000);
}

let quoteChartInstance = null;

function countQuotes() {
  let newQuotes = 0, pending = 0, sent = 0, accepted = 0;
  globalEnquiries.forEach(e => {
    const q = (e.quote || 'new').toLowerCase();
    if (q === 'new') newQuotes++;
    else if (q === 'pending') pending++;
    else if (q === 'sent') sent++;
    else if (q === 'accepted') accepted++;
  });
  return [newQuotes, pending, sent, accepted];
}

function updateChartData() {
  if (quoteChartInstance) {
    quoteChartInstance.data.datasets[0].data = countQuotes();
    quoteChartInstance.update();
  }
}

function initChart() {
  const ctx = document.getElementById('quoteChart');
  if (!ctx) return;
  
  quoteChartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['New', 'Pending', 'Sent', 'Accepted'],
      datasets: [{
        data: countQuotes(),
        backgroundColor: [
          '#3b82f6', // Blue for New
          '#fef3c7', // Cream for Pending
          '#ef4444', // Red for Sent
          '#22c55e'  // Green for Accepted
        ],
        borderColor: [
          '#2563eb',
          '#f59e0b',
          '#dc2626',
          '#16a34a'
        ],
        borderWidth: 1.5,
        hoverOffset: 15
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { 
            usePointStyle: true, 
            padding: 16, 
            font: { family: 'Inter, sans-serif', size: 13, weight: '500' } 
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ' ' + context.label + ': ' + context.parsed + ' Total';
            }
          }
        }
      },
      animation: { animateScale: true, animateRotate: true, duration: 1200 }
    }
  });
}
