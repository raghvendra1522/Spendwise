// SpendWise Application Logic

// App State
let state = {
  transactions: [],
  income: 60000, 
  budget: 40000,  
  currentPeriod: 'monthly'
};

// Auth State
let currentUser = null;
let users = [];

// Category Configs for styling & charts
const categoryConfig = {
  'Food': { color: '#f59e0b', icon: 'fa-utensils', badgeClass: 'cat-food' },
  'Transport': { color: '#3b82f6', icon: 'fa-car', badgeClass: 'cat-transport' },
  'Rent': { color: '#a855f7', icon: 'fa-home', badgeClass: 'cat-rent' },
  'Entertainment': { color: '#ec4899', icon: 'fa-film', badgeClass: 'cat-entertainment' },
  'Shopping': { color: '#14b8a6', icon: 'fa-shopping-bag', badgeClass: 'cat-shopping' },
  'Utilities': { color: '#ef4444', icon: 'fa-bolt', badgeClass: 'cat-utilities' },
  'Others': { color: '#64748b', icon: 'fa-folder-open', badgeClass: 'cat-others' }
};

// Chart instances
let trendsChart = null;
let categoryChart = null;

// DOM Elements
const sidebarNavLinks = document.querySelectorAll('.nav-link');
const contentSections = document.querySelectorAll('.content-section');
const pageTitle = document.getElementById('page-title');
const pageSubtitle = document.getElementById('page-subtitle');

// Modals
const expenseModal = document.getElementById('expenseModal');
const incomeModal = document.getElementById('incomeModal');
const openExpenseBtn = document.getElementById('addExpenseBtn');
const openIncomeBtn = document.getElementById('setIncomeBtn');
const floatingAddExpenseBtn = document.getElementById('floatingAddExpenseBtn');
const closeExpenseModalBtn = document.getElementById('closeExpenseModal');
const closeIncomeModalBtn = document.getElementById('closeIncomeModal');
const cancelExpenseModalBtn = document.getElementById('cancelExpenseModal');
const cancelIncomeModalBtn = document.getElementById('cancelIncomeModal');

// Forms & Inputs
const expenseForm = document.getElementById('expense-form');
const expenseAmount = document.getElementById('expense-amount');
const expenseCategory = document.getElementById('expense-category');
const expenseDate = document.getElementById('expense-date');
const expenseDescription = document.getElementById('expense-description');
const editTransactionId = document.getElementById('edit-transaction-id');
const saveExpenseBtn = document.getElementById('save-expense-btn');

const incomeModalForm = document.getElementById('income-modal-form');
const modalIncomeInput = document.getElementById('modal-income-input');
const modalBudgetInput = document.getElementById('modal-budget-input');

const settingsForm = document.getElementById('settings-form');
const settingsIncomeInput = document.getElementById('monthly-income-input');
const settingsBudgetInput = document.getElementById('monthly-budget-input');

// Dashboard Indicators
const budgetDisplay = document.getElementById('budget-display');
const incomeDisplay = document.getElementById('income-display');
const totalSpentDisplay = document.getElementById('total-spent-display');
const totalSavingsDisplay = document.getElementById('total-savings-display');
const savingsPercentageDisplay = document.getElementById('savings-percentage-display');
const majorityCategoryDisplay = document.getElementById('majority-category-display');
const majorityAmountDisplay = document.getElementById('majority-amount-display');
const expenseCardLabel = document.getElementById('expense-card-label');
const savingsCardLabel = document.getElementById('savings-card-label');

// Period Switchers
const btnViewWeekly = document.getElementById('btn-view-weekly');
const btnViewMonthly = document.getElementById('btn-view-monthly');

// Lists, Filters & Tables
const recentTransactionsTbody = document.getElementById('recent-transactions-tbody');
const allTransactionsTbody = document.getElementById('all-transactions-tbody');
const searchTransactions = document.getElementById('search-transactions');
const filterCategory = document.getElementById('filter-category');
const viewAllTransactionsBtn = document.getElementById('view-all-transactions-btn');

// Toast Container
const toastContainer = document.getElementById('toast-container');

// Settings Actions
const exportDataBtn = document.getElementById('exportDataBtn');
const importDataBtn = document.getElementById('importDataBtn');
const importFileInput = document.getElementById('import-file-input');
const clearDataBtn = document.getElementById('clearDataBtn');

// Auth DOM Elements
const authContainer = document.getElementById('auth-container');
const loginView = document.getElementById('login-view');
const registerView = document.getElementById('register-view');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginEmailInput = document.getElementById('login-email');
const loginPasswordInput = document.getElementById('login-password');
const registerNameInput = document.getElementById('register-name');
const registerEmailInput = document.getElementById('register-email');
const registerPasswordInput = document.getElementById('register-password');
const registerConfirmPasswordInput = document.getElementById('register-confirm-password');
const switchToRegisterBtn = document.getElementById('switch-to-register');
const switchToLoginBtn = document.getElementById('switch-to-login');
const logoutBtn = document.getElementById('logoutBtn');
const userAvatarDisplay = document.getElementById('user-avatar');
const userProfileNameDisplay = document.getElementById('user-profile-name');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Auth session
  initAuth();

  // Set default date for expense form to today (using local timezone)
  const today = new Date().toISOString().split('T')[0];
  expenseDate.value = today;

  // Event Listeners
  setupNavigation();
  setupModals();
  setupFormSubmissions();
  setupDashboardControls();
  setupTransactionsFilter();
  setupSettingsActions();
  setupAuthEventListeners();
});

// Load & Save Local Storage State
function loadState() {
  if (!currentUser) return;
  const storageKey = `spendwise_state_v2_${currentUser.email}`;
  const savedState = localStorage.getItem(storageKey);
  if (savedState) {
    try {
      state = JSON.parse(savedState);
      // Ensure properties exist
      if (!state.transactions) state.transactions = [];
      if (state.income === undefined) state.income = 60000;
      if (state.budget === undefined) state.budget = 40000;
      if (!state.currentPeriod) state.currentPeriod = 'monthly';
    } catch (e) {
      console.error('Error parsing saved state, resetting defaults', e);
      saveState();
    }
  } else {
    // Generate dummy transactions if empty to wow the user
    generateSampleData();
    saveState();
  }
}

function saveState() {
  if (!currentUser) return;
  const storageKey = `spendwise_state_v2_${currentUser.email}`;
  localStorage.setItem(storageKey, JSON.stringify(state));
}

// Generate sample transactions if first load
function generateSampleData() {
  const today = new Date();
  const sampleTransactions = [
    {
      id: 'tx-1',
      amount: 15000.00,
      category: 'Rent',
      date: getOffsetDateString(today, 0), // Today
      description: 'Monthly Apartment Rent'
    },
    {
      id: 'tx-2',
      amount: 1250.00,
      category: 'Food',
      date: getOffsetDateString(today, -1), // Yesterday
      description: 'Supermarket Groceries'
    },
    {
      id: 'tx-3',
      amount: 1800.00,
      category: 'Transport',
      date: getOffsetDateString(today, -2),
      description: 'Gas Refuel'
    },
    {
      id: 'tx-4',
      amount: 3200.00,
      category: 'Shopping',
      date: getOffsetDateString(today, -3),
      description: 'New Sneakers'
    },
    {
      id: 'tx-5',
      amount: 2500.00,
      category: 'Utilities',
      date: getOffsetDateString(today, -4),
      description: 'Electricity Bill'
    },
    {
      id: 'tx-6',
      amount: 850.00,
      category: 'Entertainment',
      date: getOffsetDateString(today, -5),
      description: 'Movie night & popcorn'
    },
    {
      id: 'tx-7',
      amount: 240.00,
      category: 'Food',
      date: getOffsetDateString(today, -6),
      description: 'Coffee & Snacks'
    },
    {
      id: 'tx-8',
      amount: 1500.00,
      category: 'Others',
      date: getOffsetDateString(today, -7),
      description: 'Gym Membership'
    }
  ];
  state.transactions = sampleTransactions;
  state.income = 75000;
  state.budget = 50000;
}

// Date helpers
function getOffsetDateString(baseDate, offsetDays) {
  const targetDate = new Date(baseDate);
  targetDate.setDate(targetDate.getDate() + offsetDays);
  return targetDate.toISOString().split('T')[0];
}

// Navigation flow between panels
function setupNavigation() {
  sidebarNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Update active nav-link
      sidebarNavLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Update active content section
      const targetSection = link.getAttribute('data-section');
      contentSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === `${targetSection}-section`) {
          section.classList.add('active');
        }
      });

      // Update Header Text
      if (targetSection === 'dashboard') {
        pageTitle.textContent = 'Dashboard';
        pageSubtitle.textContent = 'Track, analyze, and optimize your money flow.';
      } else if (targetSection === 'transactions') {
        pageTitle.textContent = 'Transactions';
        pageSubtitle.textContent = 'Full log of all expenditures and search history.';
        renderAllTransactionsTable();
      } else if (targetSection === 'settings') {
        pageTitle.textContent = 'Settings';
        pageSubtitle.textContent = 'Configure your profile limits and databases.';
        // Populate inputs with current states
        settingsIncomeInput.value = state.income;
        settingsBudgetInput.value = state.budget;
      }
    });
  });

  // "View All" button on dashboard redirects to transactions section
  viewAllTransactionsBtn.addEventListener('click', () => {
    const txLink = document.querySelector('.nav-link[data-section="transactions"]');
    if (txLink) txLink.click();
  });
}

// Modal controls
function setupModals() {
  // Opening Expense Modal
  const openExpense = () => {
    // Reset form values to default state (Add)
    expenseForm.reset();
    editTransactionId.value = '';
    expenseDate.value = new Date().toISOString().split('T')[0];
    document.getElementById('modal-title').textContent = 'Add Expense';
    saveExpenseBtn.textContent = 'Add Transaction';
    expenseModal.classList.add('active');
  };

  openExpenseBtn.addEventListener('click', openExpense);
  floatingAddExpenseBtn.addEventListener('click', openExpense);

  // Closing Expense Modal
  const closeExpense = () => expenseModal.classList.remove('active');
  closeExpenseModalBtn.addEventListener('click', closeExpense);
  cancelExpenseModalBtn.addEventListener('click', closeExpense);

  // Opening Income Modal
  openIncomeBtn.addEventListener('click', () => {
    modalIncomeInput.value = state.income;
    modalBudgetInput.value = state.budget;
    incomeModal.classList.add('active');
  });

  // Closing Income Modal
  const closeIncome = () => incomeModal.classList.remove('active');
  closeIncomeModalBtn.addEventListener('click', closeIncome);
  cancelIncomeModalBtn.addEventListener('click', closeIncome);

  // Close modals when clicking backdrop
  window.addEventListener('click', (e) => {
    if (e.target === expenseModal) closeExpense();
    if (e.target === incomeModal) closeIncome();
  });
}

// Handle Form Submissions
function setupFormSubmissions() {
  // Expense/Transaction Add or Edit
  expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = editTransactionId.value;
    const amount = parseFloat(expenseAmount.value);
    const category = expenseCategory.value;
    const date = expenseDate.value;
    const description = expenseDescription.value.trim() || `${category} Expense`;

    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid amount', 'danger');
      return;
    }

    if (id) {
      // Edit Mode
      const index = state.transactions.findIndex(t => t.id === id);
      if (index !== -1) {
        state.transactions[index] = { id, amount, category, date, description };
        showToast('Transaction updated successfully', 'success');
      }
    } else {
      // Add Mode
      const newTx = {
        id: 'tx-' + Date.now(),
        amount,
        category,
        date,
        description
      };
      state.transactions.push(newTx);
      showToast('Transaction added successfully', 'success');
    }

    saveState();
    expenseModal.classList.remove('active');
    updateUI();
  });

  // Income Modal Form (Dashboard quick update)
  incomeModalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newIncome = parseFloat(modalIncomeInput.value);
    const newBudget = parseFloat(modalBudgetInput.value);

    if (newIncome >= 0 && newBudget >= 0) {
      state.income = newIncome;
      state.budget = newBudget;
      saveState();
      incomeModal.classList.remove('active');
      updateUI();
      showToast('Income and budget limits updated', 'success');
    }
  });

  // Settings Panel Config Form
  settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newIncome = parseFloat(settingsIncomeInput.value);
    const newBudget = parseFloat(settingsBudgetInput.value);

    if (newIncome >= 0 && newBudget >= 0) {
      state.income = newIncome;
      state.budget = newBudget;
      saveState();
      updateUI();
      showToast('Configuration settings saved', 'success');
    }
  });
}

// Dashboard controls: Toggle between weekly / monthly views
function setupDashboardControls() {
  btnViewWeekly.addEventListener('click', () => {
    btnViewWeekly.classList.add('active');
    btnViewMonthly.classList.remove('active');
    state.currentPeriod = 'weekly';
    saveState();
    updateUI();
  });

  btnViewMonthly.addEventListener('click', () => {
    btnViewMonthly.classList.add('active');
    btnViewWeekly.classList.remove('active');
    state.currentPeriod = 'monthly';
    saveState();
    updateUI();
  });
}

// Transactions Search & Filtering
function setupTransactionsFilter() {
  searchTransactions.addEventListener('input', renderAllTransactionsTable);
  filterCategory.addEventListener('change', renderAllTransactionsTable);
}

// Settings Action handlers
function setupSettingsActions() {
  // Export Data
  exportDataBtn.addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `spendwise_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Data exported successfully', 'success');
  });

  // Import Data Trigger
  importDataBtn.addEventListener('click', () => {
    importFileInput.click();
  });

  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const importedData = JSON.parse(evt.target.result);
        
        // Basic validation
        if (importedData.transactions && Array.isArray(importedData.transactions)) {
          state.transactions = importedData.transactions;
          state.income = importedData.income || 5000;
          state.budget = importedData.budget || 3000;
          state.currentPeriod = importedData.currentPeriod || 'monthly';
          
          saveState();
          updateUI();
          showToast('Data imported successfully!', 'success');
        } else {
          showToast('Invalid backup file structure', 'danger');
        }
      } catch (err) {
        showToast('Failed to parse JSON file', 'danger');
      }
    };
    reader.readAsText(file);
  });

  // Wipe/Clear database
  clearDataBtn.addEventListener('click', () => {
    if (confirm('Are you absolutely sure you want to delete all transactions and reset configuration? This cannot be undone.')) {
      state.transactions = [];
      state.income = 0;
      state.budget = 0;
      saveState();
      updateUI();
      showToast('All transaction records wiped.', 'danger');
    }
  });
}

// Toast System
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconClass = 'fa-check-circle';
  if (type === 'danger') iconClass = 'fa-exclamation-circle';
  
  toast.innerHTML = `
    <i class="fas ${iconClass}"></i>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);
  
  // Slide out and remove after 3.5s
  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s reverse forwards';
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3500);
}

// Utility: Parse YYYY-MM-DD date string as a local Date object to avoid timezone shifting
function parseLocalDate(dateStr) {
  const parts = dateStr.split('-');
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

// Date Range checks
function isDateInCurrentWeek(dateStr) {
  const transactionDate = parseLocalDate(dateStr);
  const today = new Date();
  
  // Set times to 0 to compare days properly
  transactionDate.setHours(0,0,0,0);
  
  // Get start (Monday) and end (Sunday) of current week
  const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday, etc.
  const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  
  const monday = new Date(today);
  monday.setDate(today.getDate() + distanceToMonday);
  monday.setHours(0,0,0,0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23,59,59,999);
  
  return transactionDate >= monday && transactionDate <= sunday;
}

function isDateInCurrentMonth(dateStr) {
  const transactionDate = parseLocalDate(dateStr);
  const today = new Date();
  return transactionDate.getMonth() === today.getMonth() && 
         transactionDate.getFullYear() === today.getFullYear();
}

// Compute Metrics & Update visual cards
function updateUI() {
  // Sync the weekly/monthly button active state
  if (state.currentPeriod === 'weekly') {
    btnViewWeekly.classList.add('active');
    btnViewMonthly.classList.remove('active');
    expenseCardLabel.textContent = 'Spent (This Week)';
    savingsCardLabel.textContent = 'Savings (This Week)';
  } else {
    btnViewMonthly.classList.add('active');
    btnViewWeekly.classList.remove('active');
    expenseCardLabel.textContent = 'Spent (This Month)';
    savingsCardLabel.textContent = 'Savings (This Month)';
  }

  // Filter transactions for calculations based on active period
  const filteredTxs = state.transactions.filter(tx => {
    return state.currentPeriod === 'weekly' 
      ? isDateInCurrentWeek(tx.date) 
      : isDateInCurrentMonth(tx.date);
  });

  // Calculate totals
  const totalSpent = filteredTxs.reduce((sum, tx) => sum + tx.amount, 0);
  
  // Budget is monthly, income is monthly. Let's scale budget/income for weekly representation if weekly selected
  const activeIncome = state.currentPeriod === 'weekly' ? (state.income * 7 / 30) : state.income;
  const activeBudget = state.currentPeriod === 'weekly' ? (state.budget * 7 / 30) : state.budget;
  const savings = activeIncome - totalSpent;

  // Format currency helper
  const fmt = (num) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(num);

  // Update displays
  budgetDisplay.textContent = fmt(activeBudget);
  incomeDisplay.textContent = fmt(activeIncome);
  totalSpentDisplay.textContent = fmt(totalSpent);
  totalSavingsDisplay.textContent = fmt(savings);

  // Calculate savings percentage
  let percentageStr = '0% of income saved';
  const savingsCard = document.querySelector('.card-savings');
  const savingsMetaContainer = document.getElementById('savings-meta-container');

  if (activeIncome > 0) {
    const savingsPercent = Math.round((savings / activeIncome) * 100);
    if (savingsPercent >= 0) {
      percentageStr = `<span class="trend-up"><i class="fas fa-arrow-up"></i> ${savingsPercent}%</span> of income saved`;
      savingsCard.style.setProperty('--accent-primary', 'var(--color-success)');
    } else {
      // Overspent!
      percentageStr = `<span class="trend-down"><i class="fas fa-arrow-down"></i> ${Math.abs(savingsPercent)}%</span> deficit (over budget)`;
      // Make savings color red to alert user
      savingsCard.style.setProperty('--accent-primary', 'var(--color-danger)');
    }
  }
  savingsMetaContainer.innerHTML = percentageStr;

  // Alert/Warning if spending exceeds budget limit
  const expenseCard = document.querySelector('.card-expense');
  if (totalSpent > activeBudget) {
    expenseCard.style.setProperty('--accent-primary', 'var(--color-danger)');
    document.getElementById('expense-card-sub').innerHTML = `<span class="trend-down"><i class="fas fa-exclamation-triangle"></i> Over budget limit!</span>`;
  } else {
    expenseCard.style.setProperty('--accent-primary', 'var(--color-danger)');
    const pct = activeBudget > 0 ? Math.round((totalSpent / activeBudget) * 100) : 0;
    document.getElementById('expense-card-sub').innerHTML = `<span>Using ${pct}% of budget limit</span>`;
  }

  // Calculate Majority Category
  const categoryTotals = {};
  filteredTxs.forEach(tx => {
    categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
  });

  let majorityCategory = 'None';
  let majorityAmount = 0;
  
  Object.keys(categoryTotals).forEach(cat => {
    if (categoryTotals[cat] > majorityAmount) {
      majorityAmount = categoryTotals[cat];
      majorityCategory = cat;
    }
  });

  majorityCategoryDisplay.textContent = majorityCategory;
  if (majorityAmount > 0) {
    majorityAmountDisplay.textContent = `${fmt(majorityAmount)} spent overall`;
  } else {
    majorityAmountDisplay.textContent = 'No expenses recorded yet';
  }

  // Render recent table on dashboard (max 5 rows)
  renderRecentTransactions(filteredTxs);

  // Render dashboard visualizations (charts)
  renderDashboardCharts(filteredTxs, categoryTotals);

  // Update other views if open
  renderAllTransactionsTable();
}

// Render Recent Transactions on dashboard
function renderRecentTransactions(filteredTxs) {
  // Sort descending by date
  const sortedTxs = [...filteredTxs].sort((a, b) => parseLocalDate(b.date) - parseLocalDate(a.date));
  const recent = sortedTxs.slice(0, 5);

  recentTransactionsTbody.innerHTML = '';

  if (recent.length === 0) {
    recentTransactionsTbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted);">
          No transactions found for this period. Add one to start tracking!
        </td>
      </tr>
    `;
    return;
  }

  recent.forEach(tx => {
    const config = categoryConfig[tx.category] || categoryConfig['Others'];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(tx.date)}</td>
      <td style="font-weight: 500;">${escapeHTML(tx.description)}</td>
      <td>
        <span class="category-badge ${config.badgeClass}">
          <i class="fas ${config.icon}"></i> ${tx.category}
        </span>
      </td>
      <td style="font-family: var(--font-display); font-weight: 600;">${fmt(tx.amount)}</td>
      <td>
        <button class="action-btn delete-tx" data-id="${tx.id}" title="Delete"><i class="fas fa-trash"></i></button>
      </td>
    `;
    
    // Add event listener for delete
    tr.querySelector('.delete-tx').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTransaction(tx.id);
    });

    recentTransactionsTbody.appendChild(tr);
  });
}

// Render All Transactions with Filter & Search
function renderAllTransactionsTable() {
  const activeSection = document.querySelector('.content-section.active');
  if (!activeSection || activeSection.id !== 'transactions-section') return;

  const searchQuery = searchTransactions.value.toLowerCase();
  const selectedCategory = filterCategory.value;

  let filtered = state.transactions;

  // Filter category
  if (selectedCategory !== 'all') {
    filtered = filtered.filter(tx => tx.category === selectedCategory);
  }

  // Search description
  if (searchQuery) {
    filtered = filtered.filter(tx => tx.description.toLowerCase().includes(searchQuery));
  }

  // Sort descending by date
  filtered.sort((a, b) => parseLocalDate(b.date) - parseLocalDate(a.date));

  allTransactionsTbody.innerHTML = '';

  if (filtered.length === 0) {
    allTransactionsTbody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          <i class="fas fa-receipt"></i>
          <p>No transaction records found matching your filters.</p>
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(tx => {
    const config = categoryConfig[tx.category] || categoryConfig['Others'];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(tx.date)}</td>
      <td style="font-weight: 500;">${escapeHTML(tx.description)}</td>
      <td>
        <span class="category-badge ${config.badgeClass}">
          <i class="fas ${config.icon}"></i> ${tx.category}
        </span>
      </td>
      <td style="font-family: var(--font-display); font-weight: 600;">${fmt(tx.amount)}</td>
      <td style="display: flex; gap: 0.5rem;">
        <button class="action-btn edit-tx" data-id="${tx.id}" title="Edit" style="color: var(--accent-primary);"><i class="fas fa-edit"></i></button>
        <button class="action-btn delete-tx" data-id="${tx.id}" title="Delete"><i class="fas fa-trash"></i></button>
      </td>
    `;

    // Add action listeners
    tr.querySelector('.edit-tx').addEventListener('click', () => openEditModal(tx));
    tr.querySelector('.delete-tx').addEventListener('click', () => deleteTransaction(tx.id));

    allTransactionsTbody.appendChild(tr);
  });
}

// Edit handler
function openEditModal(tx) {
  editTransactionId.value = tx.id;
  expenseAmount.value = tx.amount;
  expenseCategory.value = tx.category;
  expenseDate.value = tx.date;
  expenseDescription.value = tx.description;
  
  document.getElementById('modal-title').textContent = 'Modify Transaction';
  saveExpenseBtn.textContent = 'Save Changes';
  expenseModal.classList.add('active');
}

// Delete handler
function deleteTransaction(id) {
  if (confirm('Delete this transaction?')) {
    state.transactions = state.transactions.filter(tx => tx.id !== id);
    saveState();
    updateUI();
    showToast('Transaction deleted', 'danger');
  }
}

// Create/Update Dashboard Charts
function renderDashboardCharts(filteredTxs, categoryTotals) {
  // ----------------------------------------------------
  // CHART 1: Category Breakdown (Doughnut Chart)
  // ----------------------------------------------------
  const catCanvas = document.getElementById('categoryChart');
  const legendContainer = document.getElementById('categoryLegend');
  
  const categories = Object.keys(categoryConfig);
  const dataValues = categories.map(cat => categoryTotals[cat] || 0);
  const backgroundColors = categories.map(cat => categoryConfig[cat].color);
  
  // Total spending for active period
  const totalPeriodSpent = dataValues.reduce((a, b) => a + b, 0);

  // Generate Legend Below
  legendContainer.innerHTML = '';
  categories.forEach((cat, index) => {
    const value = dataValues[index];
    if (value > 0) {
      const percentage = totalPeriodSpent > 0 ? Math.round((value / totalPeriodSpent) * 100) : 0;
      const config = categoryConfig[cat];
      const div = document.createElement('div');
      div.className = 'legend-item';
      div.innerHTML = `
        <div class="legend-color-label">
          <div class="legend-color" style="background-color: ${config.color};"></div>
          <span>${cat}</span>
        </div>
        <div class="legend-value">${fmt(value)} (${percentage}%)</div>
      `;
      legendContainer.appendChild(div);
    }
  });

  if (categoryChart) {
    categoryChart.destroy();
  }

  if (totalPeriodSpent > 0) {
    categoryChart = new Chart(catCanvas, {
      type: 'doughnut',
      data: {
        labels: categories,
        datasets: [{
          data: dataValues,
          backgroundColor: backgroundColors,
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // Using our custom DOM legend instead for premium presentation
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.raw;
                const percentage = totalPeriodSpent > 0 ? ((value / totalPeriodSpent) * 100).toFixed(1) : 0;
                return ` ${fmt(value)} (${percentage}%)`;
              }
            }
          }
        },
        cutout: '70%'
      }
    });
  } else {
    // Show text when no data
    const ctx = catCanvas.getContext('2d');
    ctx.clearRect(0, 0, catCanvas.width, catCanvas.height);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No data available', catCanvas.width / 2, catCanvas.height / 2);
  }

  // ----------------------------------------------------
  // CHART 2: Spending Trends (Bar Chart / Line Chart)
  // ----------------------------------------------------
  const trendsCanvas = document.getElementById('trendsChart');
  let labels = [];
  let chartData = [];
  let chartType = 'bar';

  if (state.currentPeriod === 'weekly') {
    // Aggregate by Day of the Current Week (Mon to Sun)
    labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    chartData = Array(7).fill(0);
    chartType = 'bar';

    // Get current Monday
    const today = new Date();
    const currentDay = today.getDay();
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(today);
    monday.setDate(today.getDate() + distanceToMonday);
    monday.setHours(0,0,0,0);

    filteredTxs.forEach(tx => {
      const txDate = parseLocalDate(tx.date);
      txDate.setHours(0,0,0,0);
      // Calculate diff in days relative to Monday
      const diffTime = txDate.getTime() - monday.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 7) {
        chartData[diffDays] += tx.amount;
      }
    });
  } else {
    // Aggregate by Days of the current Month
    const today = new Date();
    const numDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    chartType = 'line';
    
    // Show labels every 5 days or 1..numDays
    labels = Array.from({ length: numDays }, (_, i) => (i + 1).toString());
    chartData = Array(numDays).fill(0);

    filteredTxs.forEach(tx => {
      const txDate = parseLocalDate(tx.date);
      const dayIndex = txDate.getDate() - 1; // 0-indexed
      if (dayIndex >= 0 && dayIndex < numDays) {
        chartData[dayIndex] += tx.amount;
      }
    });
  }

  if (trendsChart) {
    trendsChart.destroy();
  }

  const gradient = trendsCanvas.getContext('2d').createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
  gradient.addColorStop(1, 'rgba(99, 102, 241, 0.01)');

  trendsChart = new Chart(trendsCanvas, {
    type: chartType,
    data: {
      labels: labels,
      datasets: [{
        label: 'Spent Amount ($)',
        data: chartData,
        backgroundColor: chartType === 'bar' ? 'rgba(99, 102, 241, 0.85)' : gradient,
        borderColor: '#6366f1',
        borderWidth: 2,
        tension: 0.4,
        fill: chartType === 'line',
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#ffffff',
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: {
            display: false,
            color: 'rgba(255, 255, 255, 0.03)'
          },
          ticks: {
            color: '#94a3b8',
            font: {
              family: 'Inter',
              size: 11
            },
            // For monthly, reduce label clutter by showing only every 3 days
            callback: function(val, index) {
              if (state.currentPeriod === 'monthly') {
                return (index % 3 === 0) ? this.getLabelForValue(val) : '';
              }
              return this.getLabelForValue(val);
            }
          }
        },
        y: {
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          },
          ticks: {
            color: '#94a3b8',
            font: {
              family: 'Inter',
              size: 11
            },
            callback: function(value) {
              return '₹' + value;
            }
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` Spent: ${fmt(context.raw)}`;
            }
          }
        }
      }
    }
  });
}

// Utility: Date formatter
function formatDate(dateStr) {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  // Format as e.g. "Jun 24, 2026"
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Utility: HTML Escaper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Auth Controllers & Session Management
function initAuth() {
  // Load all registered users
  const savedUsers = localStorage.getItem('spendwise_users');
  users = savedUsers ? JSON.parse(savedUsers) : [];

  // Check current session
  const session = localStorage.getItem('spendwise_session');
  if (session) {
    currentUser = JSON.parse(session);
    document.body.className = 'logged-in';
    updateProfileDisplay();
    loadState();
    updateUI();
  } else {
    currentUser = null;
    document.body.className = 'logged-out';
  }
}

function updateProfileDisplay() {
  if (currentUser) {
    userProfileNameDisplay.textContent = currentUser.name;
    userAvatarDisplay.textContent = currentUser.name.charAt(0).toUpperCase();
  }
}

function setupAuthEventListeners() {
  // Switch to Register View
  switchToRegisterBtn.addEventListener('click', () => {
    loginView.classList.remove('active');
    registerView.classList.add('active');
    registerForm.reset();
  });

  // Switch to Login View
  switchToLoginBtn.addEventListener('click', () => {
    registerView.classList.remove('active');
    loginView.classList.add('active');
    loginForm.reset();
  });

  // Handle Login Submit
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginEmailInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;

    const user = users.find(u => u.email === email);
    if (!user || user.password !== password) {
      showToast('Invalid email or password', 'danger');
      return;
    }

    // Login successful
    currentUser = { name: user.name, email: user.email };
    localStorage.setItem('spendwise_session', JSON.stringify(currentUser));
    document.body.className = 'logged-in';
    updateProfileDisplay();
    loadState();
    updateUI();
    showToast(`Welcome back, ${user.name}!`, 'success');
  });

  // Handle Register Submit
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = registerNameInput.value.trim();
    const email = registerEmailInput.value.trim().toLowerCase();
    const password = registerPasswordInput.value;
    const confirmPassword = registerConfirmPasswordInput.value;

    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'danger');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'danger');
      return;
    }

    // Check if email already registered
    const existing = users.find(u => u.email === email);
    if (existing) {
      showToast('Email address already registered', 'danger');
      return;
    }

    // Register User
    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem('spendwise_users', JSON.stringify(users));

    // Auto Login
    currentUser = { name, email };
    localStorage.setItem('spendwise_session', JSON.stringify(currentUser));
    document.body.className = 'logged-in';
    updateProfileDisplay();
    
    // Seed new account with defaults
    generateSampleData();
    saveState();

    updateUI();
    showToast(`Welcome to SpendWise, ${name}!`, 'success');
  });

  // Handle Logout
  logoutBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('spendwise_session');
      currentUser = null;
      document.body.className = 'logged-out';
      // Destroy charts to prevent leftover cache issues
      if (trendsChart) trendsChart.destroy();
      if (categoryChart) categoryChart.destroy();
      trendsChart = null;
      categoryChart = null;
      showToast('Logged out successfully', 'success');
    }
  });
}
