/* === MODERN POPUP SYSTEM === */
// Modern popup replacement for alert() and confirm()

// === GLOBAL CACHE VARIABLES - Hemat Download Firebase ===
// DIOPTIMASI: Cache duration lebih lama untuk hemat bandwidth Firebase

// Production Queue Cache
let _productionQueueCache = null;
let _productionQueueCacheTime = 0;
const PRODUCTION_QUEUE_CACHE_DURATION = 15 * 60 * 1000; // 15 menit (naik dari 5 menit)

// Invoices Cache
let _invoicesCache = null;
let _invoicesCacheTime = 0;
const INVOICES_CACHE_DURATION = 30 * 60 * 1000; // 30 menit (naik dari 5 menit)

function showPopup(options) {
  return new Promise((resolve) => {
    // Extract options
    const {
      title = "Notifikasi",
      message = "",
      type = "info", // 'info', 'success', 'warning', 'error', 'confirm'
      confirmText = "OK",
      cancelText = "Batal",
      showCancel = false,
      onConfirm = null,
      onCancel = null,
    } = options;

    // Icon mapping (inline SVGs)
    const icons = {
      info: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="popup-svg"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12" y2="16"></line></svg>`,
      success: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="popup-svg"><path d="M20 6L9 17l-5-5"/></svg>`,
      warning: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="popup-svg"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
      error: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="popup-svg"><circle cx="12" cy="12" r="9"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
      confirm: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="popup-svg"><circle cx="12" cy="12" r="9"></circle><path d="M9.09 9a3 3 0 1 1 5.82 1c0 1.5-2 2.25-2 3.5"/></svg>`,
    };

    // Remove any existing uxp overlay
    const existing = document.getElementById("uxp-overlay");
    if (existing) existing.remove();

    const activeElBefore = document.activeElement;

    // Create overlay
    const overlay = document.createElement("div");
    overlay.id = "uxp-overlay";
    overlay.className = "uxp-overlay";

    // Create dialog
    const dialog = document.createElement("div");
    dialog.className = "uxp-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");

    // Header
    const header = document.createElement("div");
    header.className = "uxp-header";

    const icon = document.createElement("div");
    icon.className = "uxp-icon";
    icon.innerHTML = icons[type] || icons.info;

    const titleEl = document.createElement("h3");
    titleEl.className = "uxp-title";
    titleEl.textContent = title;

    const closeBtn = document.createElement("button");
    closeBtn.className = "uxp-close";
    closeBtn.type = "button";
    closeBtn.innerHTML = '<img src="assets/images/delete.png" style="width: 18px; height: 18px;" alt="Tutup">';
    closeBtn.setAttribute("aria-label", "Tutup");

    header.appendChild(icon);
    header.appendChild(titleEl);
    header.appendChild(closeBtn);

    // Body
    const body = document.createElement("div");
    body.className = "uxp-body";
    body.innerHTML = message;

    // Actions
    const actions = document.createElement("div");
    actions.className = "uxp-actions";

    let confirmClass = "uxp-btn uxp-btn-primary";
    if (type === "error" || type === "warning") confirmClass = "uxp-btn uxp-btn-danger";
    if (type === "success") confirmClass = "uxp-btn uxp-btn-success";

    const confirmBtn = document.createElement("button");
    confirmBtn.type = "button";
    confirmBtn.className = confirmClass;
    confirmBtn.textContent = confirmText;

    let cancelBtn = null;
    if (showCancel || type === "confirm") {
      cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "uxp-btn uxp-btn-secondary";
      cancelBtn.textContent = cancelText;
      actions.appendChild(cancelBtn);
    }
    actions.appendChild(confirmBtn);

    dialog.appendChild(header);
    dialog.appendChild(body);
    dialog.appendChild(actions);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    // Focus trap helpers
    const getFocusable = () =>
      Array.from(
        dialog.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden"));

    const restoreFocus = () => {
      try {
        if (activeElBefore && typeof activeElBefore.focus === "function") activeElBefore.focus();
      } catch (_) {
        // ignore
      }
    };

    let closed = false;
    function closePopup(result) {
      if (closed) return;
      closed = true;
      overlay.classList.add("uxp-closing");
      setTimeout(() => {
        overlay.remove();
        restoreFocus();
        resolve(result);
      }, 170);
    }

    // Click handlers
    closeBtn.onclick = () => {
      if (onCancel) onCancel();
      closePopup(false);
    };
    confirmBtn.onclick = () => {
      if (onConfirm) onConfirm();
      closePopup(true);
    };
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        if (onCancel) onCancel();
        closePopup(false);
      };
    }
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        if (onCancel) onCancel();
        closePopup(false);
      }
    };

    // Keyboard handlers (Esc + focus trap)
    const keyHandler = (e) => {
      if (e.key === "Escape") {
        if (onCancel) onCancel();
        closePopup(false);
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = getFocusable();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === dialog) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", keyHandler);

    const cleanup = () => document.removeEventListener("keydown", keyHandler);
    const originalClosePopup = closePopup;
    closePopup = (result) => {
      cleanup();
      originalClosePopup(result);
    };

    // Initial focus
    setTimeout(() => {
      const focusables = getFocusable();
      if (cancelBtn) cancelBtn.focus();
      else if (focusables[0]) focusables[0].focus();
      else confirmBtn.focus();
    }, 0);
  });
}

// Helper functions to replace alert() and confirm()
function modernAlert(message, title = "Notifikasi", type = "info") {
  return showPopup({
    title: title,
    message: message,
    type: type,
    confirmText: "OK",
  });
}

function modernConfirm(
  message,
  title = "Konfirmasi",
  confirmText = "Ya",
  cancelText = "Tidak"
) {
  return showPopup({
    title: title,
    message: message,
    type: "confirm",
    confirmText: confirmText,
    cancelText: cancelText,
    showCancel: true,
  });
}

// Global function to create page close button (accessible from anywhere)
function createPageCloseButton() {
  let closeBtn = document.getElementById("page-close-btn");
  if (!closeBtn) {
    closeBtn = document.createElement("button");
    closeBtn.id = "page-close-btn";
    closeBtn.className = "page-close-btn";
    closeBtn.innerHTML = "×";
    closeBtn.title = "Tutup / Kembali ke Beranda";
    closeBtn.style.display = "none"; // Default hidden
    closeBtn.onclick = function() {
      // Call showHomePage from window or trigger back button click
      const backBtn = document.getElementById("back-home-btn");
      if (backBtn) backBtn.click();
    };
    document.body.appendChild(closeBtn);
  }
  closeBtn.style.display = "flex";
  closeBtn.style.visibility = "visible";
  return closeBtn;
}

// Global function to hide page close button
function hidePageCloseButton() {
  const closeBtn = document.getElementById("page-close-btn");
  if (closeBtn) {
    closeBtn.style.display = "none";
    closeBtn.style.visibility = "hidden";
  }
}

/* === SIMPLE LOGIN SYSTEM (localStorage) === */
// LOGIN DISABLED - Direct access without authentication
// All login functions are disabled

// Dummy function to maintain compatibility
function checkLogin() {
  // Auto-login - no authentication required
  sessionStorage.setItem("isLoggedIn", "1");
  sessionStorage.setItem("userEmail", "user@workshopmu.com");

  // Hide logout button if exists
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.style.display = "none";

  return true;
}

// Patch: blok akses sebelum login
document.addEventListener("DOMContentLoaded", async function () {
  await checkLogin();

  // Home page navigation
  const homePage = document.getElementById("home-page");
  const searchBarContainer = document.getElementById("search-bar-container");
  const invoiceMainContent = document.querySelector(".invoice-main-content");
  const backHomeBtn = document.getElementById("back-home-btn");
  const modal = document.getElementById("modal");

  // Function to show home page
  function showHomePage() {
    if (homePage) homePage.style.display = "flex";
    if (searchBarContainer) searchBarContainer.style.display = "flex";
    if (invoiceMainContent) invoiceMainContent.style.display = "none";
    if (backHomeBtn) backHomeBtn.style.display = "block";
    if (modal) modal.style.display = "none";

    // Hide production container
    const productionContainer = document.getElementById("production-container");
    if (productionContainer) {
      productionContainer.style.display = "none";
    }

    // Hide shopping list container
    const shoppingListContainer = document.getElementById(
      "shopping-list-container"
    );
    if (shoppingListContainer) {
      shoppingListContainer.style.display = "none";
    }

    // Hide supplier container
    const supplierContainer = document.getElementById("supplier-container");
    if (supplierContainer) {
      supplierContainer.style.display = "none";
    }

    // Hide stok container
    const stokContainer = document.getElementById("stok-container");
    if (stokContainer) {
      stokContainer.style.display = "none";
    }

    // Hide customer container (modal)
    const customerContainer = document.getElementById("customer-container");
    if (customerContainer) {
      customerContainer.style.display = "none";
    }

    // Show refresh button on home page
    const refreshBtn = document.getElementById("home-btn");
    if (refreshBtn) refreshBtn.style.display = "flex";

    // Hide page close button on home page
    hidePageCloseButton();

    // Update production badge
    if (typeof updateProductionBadge === "function") {
      updateProductionBadge();
    }
    
    // Update deadline notifications
    if (typeof updateDeadlineNotifications === "function") {
      updateDeadlineNotifications();
    }
  }

  // Function to hide home page and show main content
  function hideHomePage() {
    if (homePage) homePage.style.display = "none";
    if (searchBarContainer) searchBarContainer.style.display = "flex";
    if (invoiceMainContent) invoiceMainContent.style.display = "block";
    if (backHomeBtn) backHomeBtn.style.display = "block";
    if (modal) modal.style.display = "none";

    // Hide production container when showing invoice page
    const productionContainer = document.getElementById("production-container");
    if (productionContainer) {
      productionContainer.style.display = "none";
    }

    // Hide shopping list container when showing invoice page
    const shoppingListContainer = document.getElementById(
      "shopping-list-container"
    );
    if (shoppingListContainer) {
      shoppingListContainer.style.display = "none";
    }

    // Hide supplier container when showing invoice page
    const supplierContainer = document.getElementById("supplier-container");
    if (supplierContainer) {
      supplierContainer.style.display = "none";
    }

    // Hide stok container when showing invoice page
    const stokContainer = document.getElementById("stok-container");
    if (stokContainer) {
      stokContainer.style.display = "none";
    }

    // Hide customer container
    const customerContainer = document.getElementById("customer-container");
    if (customerContainer) {
      customerContainer.style.display = "none";
    }

    // Keep refresh button visible
    const refreshBtn = document.getElementById("home-btn");
    if (refreshBtn) refreshBtn.style.display = "flex";
    
    // Hide deadline notification widget when leaving home page
    const deadlineWidget = document.getElementById('deadline-notification-widget');
    if (deadlineWidget) deadlineWidget.remove();
  }

  // Function to show modal with back button
  function showModalWithBackButton() {
    if (homePage) homePage.style.display = "none";
    if (searchBarContainer) searchBarContainer.style.display = "flex";
    if (invoiceMainContent) invoiceMainContent.style.display = "none";
    if (backHomeBtn) backHomeBtn.style.display = "block";
    if (modal) modal.style.display = "flex";

    // Show close button for modal (always visible for easy closing)
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) closeModalBtn.style.display = "block";

    // Show page close button
    createPageCloseButton();

    // Hide production container
    const productionContainer = document.getElementById("production-container");
    if (productionContainer) {
      productionContainer.style.display = "none";
    }
    
    // Hide shopping list container
    const shoppingListContainer = document.getElementById(
      "shopping-list-container"
    );
    if (shoppingListContainer) {
      shoppingListContainer.style.display = "none";
    }

    // Hide supplier container
    const supplierContainer = document.getElementById("supplier-container");
    if (supplierContainer) {
      supplierContainer.style.display = "none";
    }

    // Hide stok container
    const stokContainer = document.getElementById("stok-container");
    if (stokContainer) {
      stokContainer.style.display = "none";
    }

    // Hide customer container
    const customerContainer = document.getElementById("customer-container");
    if (customerContainer) {
      customerContainer.style.display = "none";
    }

    // Keep refresh button visible
    const refreshBtn = document.getElementById("home-btn");
    if (refreshBtn) refreshBtn.style.display = "flex";
  }

  // Show home page initially
  showHomePage();

  // Initialize production badge on page load
  if (typeof updateProductionBadge === "function") {
    updateProductionBadge();
  }

  // Initialize default date + auto invoice number on page load
  ensureInvoiceDateAndNumberForNew();

  // Back to home button click handler
  if (backHomeBtn) {
    backHomeBtn.addEventListener("click", function () {
      showHomePage();
    });
  }

  // Invoice Tabs Handler
  let currentTab = "pemasukan";
  const tabButtons = document.querySelectorAll(".tab-btn");
  const invoiceContainer = document.querySelector(".invoice-container");
  const expenseContainer = document.getElementById("expense-container");
  const expenseFormContent = document.getElementById("expense-form-content");

  // Don't load saved invoices automatically - removed

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      // Update active state
      tabButtons.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");

      // Get selected tab
      currentTab = this.getAttribute("data-tab");

      // Update UI based on tab with smooth transition
      if (currentTab === "pengeluaran") {
        // Fade out invoice, fade in expense
        invoiceContainer.style.opacity = "0";
        setTimeout(() => {
          invoiceContainer.style.display = "none";
          expenseContainer.style.display = "block";
          expenseContainer.style.opacity = "0";
          setTimeout(() => {
            expenseContainer.style.opacity = "1";
          }, 50);
        }, 300);

        // Load expense form into container
        loadExpenseFormInline().catch((err) =>
          console.error("Error loading expense form:", err)
        );
      } else {
        // Fade out expense, fade in invoice
        expenseContainer.style.opacity = "0";
        setTimeout(() => {
          expenseContainer.style.display = "none";
          invoiceContainer.style.display = "block";
          invoiceContainer.style.opacity = "0";
          setTimeout(() => {
            invoiceContainer.style.opacity = "1";
            // Don't load invoices list - removed
          }, 50);
        }, 300);
      }
    });
  });

  // Function to load expense form inline (not in modal)
  async function loadExpenseFormInline() {
    const html = `
        <div style="max-width: 1200px; margin: 0 auto; background: #ffffff; padding: 23px 36px 32px 36px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
          <div style="
            text-align:center;
            background:#475569;
            color:#fff;
            font-weight:bold;
            font-size:1.25em;
            letter-spacing:0.08em;
            padding:14px 0 12px 0;
            border-radius: 8px;
            margin-bottom:18px;
            text-transform:uppercase;
            box-shadow:0 2px 12px 0 rgba(0,0,0,0.07);
          ">
            PENGELUARAN TOKO
          </div>
          <form id="expense-form-inline" style="font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
              <div style="margin-bottom:14px;">
                  <label style="font-weight:bold;letter-spacing:0.08em;color:#475569;">TANGGAL:</label>
                  <input type="date" id="expense-date-inline" required value="${new Date()
                    .toISOString()
                    .slice(
                      0,
                      10
                    )}" style="text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid #cbd5e1;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
              </div>
              <div style="margin-bottom:14px;">
                  <label style="font-weight:bold;letter-spacing:0.08em;color:#475569;">JENIS PENGELUARAN:</label>
                  <select id="expense-type-inline" required style="text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid #cbd5e1;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
                      <option value="">--PILIH--</option>
                      <option value="Bahan Kain">BAHAN KAIN</option>
                      <option value="Bahan Sablon">BAHAN SABLON</option>
                      <option value="Cetak">CETAK</option>
                      <option value="Ongkos Jahit">ONGKOS JAHIT</option>
                      <option value="Kebutuhan Toko">KEBUTUHAN TOKO</option>
                      <option value="Gaji">GAJI</option>
                      <option value="Iuran Wajib">IURAN WAJIB</option>
                      <option value="Lain-lain">LAIN-LAIN (ISI MANUAL)</option>
                  </select>
                  <input type="text" id="expense-type-manual-inline" placeholder="ISI JENIS LAIN-LAIN" style="display:none;margin-top:4px;text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid #cbd5e1;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
              </div>
              <div style="margin-bottom:14px;position:relative;">
                  <label style="font-weight:bold;letter-spacing:0.08em;color:#475569;">NAMA SUPPLIER:</label>
                  <input type="text" id="expense-supplier-inline" required autocomplete="off" style="text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid #cbd5e1;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
                  <div id="supplier-autocomplete" style="display:none;position:absolute;top:100%;left:0;right:0;background:white;border:1px solid #e2e8f0;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);max-height:200px;overflow-y:auto;z-index:1000;margin-top:2px;"></div>
              </div>
              <div style="margin-bottom:14px;">
                  <label style="font-weight:bold;letter-spacing:0.08em;color:#475569;">RINCIAN PEMBELIAN:</label>
                  <table id="expense-items-table-inline" style="width:100%;margin-bottom:8px;border-radius: 8px;box-shadow:0 2px 12px 0 rgba(0,0,0,0.05);overflow:hidden;font-family:'Exo', 'Segoe UI', Arial, sans-serif;border:1px solid #e2e8f0;">
                      <thead style="background:#475569;">
                          <tr style="color:#fff;text-transform:uppercase;font-weight:bold;letter-spacing:0.07em;">
                              <th>NAMA BARANG</th>
                              <th>QTY</th>
                              <th>SATUAN</th>
                              <th>HARGA SATUAN</th>
                              <th>DISKON</th>
                              <th>JUMLAH</th>
                              <th>HAPUS</th>
                          </tr>
                      </thead>
                      <tbody id="expense-items-body-inline">
                          <!-- Baris barang pengeluaran -->
                      </tbody>
                      <tfoot>
                          <tr>
                              <td colspan="7" style="text-align:center;">
                                <button type="button" id="add-expense-item-inline" style="background:#475569;color:#fff;font-weight:bold;padding:7px 18px;border-radius:6px;border:none;cursor:pointer;text-transform:uppercase;box-shadow:0 1px 6px 0 rgba(0,0,0,0.1);font-family:'Exo', 'Segoe UI', Arial, sans-serif;">TAMBAH BARANG</button>
                              </td>
                          </tr>
                      </tfoot>
                  </table>
              </div>
              <div style="margin-bottom:14px;">
                  <label style="font-weight:bold;letter-spacing:0.08em;color:#475569;">TOTAL PENGELUARAN (RP):</label>
                  <input type="number" id="expense-amount-inline" required min="0" readonly style="background:#f8fafc;text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid #cbd5e1;color:#475569;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
              </div>
              <button type="submit" style="margin-top:8px;background:#475569;color:#fff;font-weight:bold;padding:10px 24px;border-radius: 8px;border:none;cursor:pointer;text-transform:uppercase;box-shadow:0 2px 12px 0 rgba(0,0,0,0.1);font-size:1.08em;letter-spacing:0.08em;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">SIMPAN PENGELUARAN</button>
          </form>
          <style>
            @import url('https://fonts.googleapis.com/css?family=Exo:400,700&display=swap');
            #expense-items-table-inline th, #expense-items-table-inline td {
              font-size:1em;
              text-transform:uppercase;
              padding:8px 6px;
              border-bottom:1px solid #f1f5f9;
              font-family:'Exo', 'Segoe UI', Arial, sans-serif;
            }
            #expense-items-table-inline th {
              background:#475569;
              color:#fff;
              font-weight:bold;
              font-family:'Exo', 'Segoe UI', Arial, sans-serif;
            }
            #expense-items-table-inline tr:last-child td {
              border-bottom:none;
            }
            #expense-items-table-inline input, #expense-items-table-inline select {
              text-transform:uppercase;
              font-weight:bold;
              padding:4px 8px;
              border-radius:5px;
              border:1px solid #cbd5e1;
              font-family:'Exo', 'Segoe UI', Arial, sans-serif;
            }
          </style>
        </div>
    `;

    expenseFormContent.innerHTML = html;

    // Initialize expense form functionality
    initializeInlineExpenseForm();
  }

  // Function to initialize inline expense form
  function initializeInlineExpenseForm() {
    const expenseType = document.getElementById("expense-type-inline");
    const expenseTypeManual = document.getElementById(
      "expense-type-manual-inline"
    );

    if (expenseType && expenseTypeManual) {
      expenseType.addEventListener("change", function () {
        if (this.value === "Lain-lain") {
          expenseTypeManual.style.display = "inline-block";
          expenseTypeManual.required = true;
        } else {
          expenseTypeManual.style.display = "none";
          expenseTypeManual.required = false;
          expenseTypeManual.value = "";
        }
      });
    }

    // Add item functionality
    const addBtn = document.getElementById("add-expense-item-inline");
    if (addBtn) {
      addBtn.onclick = () => {
        const tbody = document.getElementById("expense-items-body-inline");
        const lastRow = tbody ? tbody.querySelector("tr:last-child") : null;
        if (lastRow) {
          const lastData = {
            name: lastRow.querySelector(".expense-item-name").value,
            qty: lastRow.querySelector(".expense-item-qty").value,
            unit: lastRow.querySelector(".expense-item-unit").value,
            price: lastRow.querySelector(".expense-item-price").value,
            discount: lastRow.querySelector(".expense-item-discount").value,
          };
          addExpenseItemInline(lastData);
        } else {
          addExpenseItemInline();
        }
      };
    }

    // Add initial row
    addExpenseItemInline();

    // Setup supplier autocomplete (don't wait for it)
    setupSupplierAutocomplete().catch((err) =>
      console.error("Error setting up autocomplete:", err)
    );

    // Form submit
    const form = document.getElementById("expense-form-inline");
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        await saveExpenseInline();
      };
    }
  }

  function createExpenseItemRowInline(item = {}) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td data-label="Nama Barang"><input type="text" class="expense-item-name" value="${
          item.name || ""
        }" required></td>
        <td data-label="Qty"><input type="number" class="expense-item-qty" value="${
          item.qty || 1
        }" min="0" step="any" required style="width:60px;"></td>
        <td data-label="Satuan">
          <select class="expense-item-unit" style="width:70px;">
            ${satuanList
              .map(
                (s) =>
                  `<option value="${s}"${
                    item.unit === s ? " selected" : ""
                  }>${s}</option>`
              )
              .join("")}
          </select>
        </td>
        <td data-label="Harga Satuan"><input type="number" class="expense-item-price" value="${
          item.price || 0
        }" min="0" step="any" required style="width:90px;"></td>
        <td data-label="Diskon"><input type="number" class="expense-item-discount" value="${
          item.discount || 0
        }" min="0" step="any" style="width:70px;" title="Diskon per barang"></td>
        <td data-label="Jumlah" class="expense-item-total">0</td>
        <td data-label="Hapus">
          <button type="button" class="remove-expense-item" title="Hapus" style="background:none;border:none;cursor:pointer;">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 20 20" fill="none">
              <rect x="5" y="8" width="10" height="8" rx="2" fill="slategray"/>
              <rect x="8" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
              <rect x="10.5" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
              <rect x="3" y="6" width="14" height="2" rx="1" fill="slategray"/>
              <rect x="7" y="3" width="6" height="2" rx="1" fill="slategray"/>
            </svg>
          </button>
        </td>
    `;

    tr.querySelector(".remove-expense-item").onclick = function () {
      tr.remove();
      updateExpenseTotalsInline();
    };

    const inputs = tr.querySelectorAll("input, select");
    inputs.forEach((inp) => {
      inp.addEventListener("input", updateExpenseTotalsInline);
    });

    return tr;
  }

  function addExpenseItemInline(item = {}) {
    const tbody = document.getElementById("expense-items-body-inline");
    if (tbody) {
      const tr = createExpenseItemRowInline(item);
      tbody.appendChild(tr);
      updateExpenseTotalsInline();
    }
  }

  function updateExpenseTotalsInline() {
    const tbody = document.getElementById("expense-items-body-inline");
    if (!tbody) return;

    let grandTotal = 0;
    tbody.querySelectorAll("tr").forEach((tr) => {
      const qty = parseFloat(tr.querySelector(".expense-item-qty").value) || 0;
      const price =
        parseFloat(tr.querySelector(".expense-item-price").value) || 0;
      const discount =
        parseFloat(tr.querySelector(".expense-item-discount")?.value) || 0;
      const total = qty * price - discount;
      tr.querySelector(".expense-item-total").textContent = formatNumber(total);
      grandTotal += total;
    });

    const amountField = document.getElementById("expense-amount-inline");
    if (amountField) {
      amountField.value = grandTotal;
    }
  }

  // Setup supplier autocomplete functionality
  async function setupSupplierAutocomplete() {
    const supplierInput = document.getElementById("expense-supplier-inline");
    const autocompleteDiv = document.getElementById("supplier-autocomplete");

    if (!supplierInput || !autocompleteDiv) return;

    // Get all unique suppliers from expenses
    const expenses = await getAllExpenses();
    const uniqueSuppliers = [
      ...new Set(
        expenses
          .filter((e) => e.supplier && e.supplier.trim())
          .map((e) => e.supplier.toUpperCase())
      ),
    ].sort();

    supplierInput.addEventListener("input", function () {
      const value = this.value.toUpperCase();

      if (value.length < 1) {
        autocompleteDiv.style.display = "none";
        return;
      }

      const filtered = uniqueSuppliers.filter((s) => s.includes(value));

      if (filtered.length === 0) {
        autocompleteDiv.style.display = "none";
        return;
      }

      let html = "";
      filtered.slice(0, 10).forEach((supplier) => {
        html += `
          <div class="supplier-autocomplete-item" 
               data-supplier="${supplier}"
               style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #f1f5f9; transition: background 0.2s;"
               onmouseover="this.style.background='#f8fafc'"
               onmouseout="this.style.background='white'">
            <div style="font-weight: 600; color: #1e293b; font-size: 0.9em;">${supplier}</div>
          </div>
        `;
      });

      autocompleteDiv.innerHTML = html;
      autocompleteDiv.style.display = "block";

      // Add click handlers
      document
        .querySelectorAll(".supplier-autocomplete-item")
        .forEach((item) => {
          item.addEventListener("click", function () {
            const supplier = this.getAttribute("data-supplier");
            supplierInput.value = supplier;
            autocompleteDiv.style.display = "none";
          });
        });
    });

    // Hide autocomplete when clicking outside
    document.addEventListener("click", function (e) {
      if (e.target !== supplierInput && !autocompleteDiv.contains(e.target)) {
        autocompleteDiv.style.display = "none";
      }
    });
  }

  async function saveExpenseInline() {
    const date = document.getElementById("expense-date-inline").value;
    let type = document.getElementById("expense-type-inline").value;
    const typeManual = document.getElementById(
      "expense-type-manual-inline"
    ).value;
    const supplier = document.getElementById("expense-supplier-inline").value;

    if (type === "Lain-lain" && typeManual) {
      type = typeManual;
    }

    const tbody = document.getElementById("expense-items-body-inline");
    const items = [];
    tbody.querySelectorAll("tr").forEach((tr) => {
      const name = tr.querySelector(".expense-item-name").value;
      const qty = parseFloat(tr.querySelector(".expense-item-qty").value) || 0;
      const unit = tr.querySelector(".expense-item-unit").value;
      const price =
        parseFloat(tr.querySelector(".expense-item-price").value) || 0;
      const discount =
        parseFloat(tr.querySelector(".expense-item-discount")?.value) || 0;
      const total = qty * price - discount;
      items.push({ name, qty, unit, price, discount, total });
    });

    const amount =
      parseFloat(document.getElementById("expense-amount-inline").value) || 0;

    const expenseData = {
      date,
      type,
      supplier,
      items,
      amount,
      grandTotal: amount,
    };

    try {
      showLoading("Menyimpan pengeluaran...");
      await saveExpenseToFirebase(expenseData);
      hideLoading();
      await modernAlert("Pengeluaran berhasil disimpan!", "Sukses", "success");

      // Reset form
      document.getElementById("expense-form-inline").reset();
      document.getElementById("expense-items-body-inline").innerHTML = "";
      addExpenseItemInline();
    } catch (err) {
      hideLoading();
      await modernAlert("Gagal menyimpan: " + err.message, "Error", "error");
    }
  }

  // Store current tab in global scope for save function
  window.getCurrentTab = () => currentTab;

  // === PRODUCTION MANAGEMENT SYSTEM ===

  const SUPPLY_STAGE_NAME = "SUPPLY BAHAN";
  const LEGACY_SUPPLY_STAGE_NAMES = ["BELANJA", "DAFTAR BELANJA"];

  function normalizeSupplyStageName(stageName) {
    const raw = String(stageName || "");
    const upper = raw.toUpperCase().trim();
    if (LEGACY_SUPPLY_STAGE_NAMES.includes(upper)) return SUPPLY_STAGE_NAME;
    return raw;
  }

  function normalizeWorkflowStages(workflow) {
    if (!Array.isArray(workflow)) return workflow;
    return workflow.map((stage) => normalizeSupplyStageName(stage));
  }

  // Define production workflows for different product types
  const productionWorkflows = {
    "KAOS POLOS": [SUPPLY_STAGE_NAME, "POTONG", "JAHIT", "PACKING", "SELESAI"],
    "KAOS CUSTOM": [
      "DESAIN",
      "PEMBAYARAN DP",
      SUPPLY_STAGE_NAME,
      "POTONG",
      "CETAK & AFDRUK",
      "CETAK DTF",
      "JAHIT",
      "SABLON/PRESS",
      "PACKING",
      "SELESAI",
    ],
    JERSEY: [
      "DESAIN",
      "PEMBAYARAN DP",
      SUPPLY_STAGE_NAME,
      "CETAK",
      "POTONG",
      "JAHIT",
      "PACKING",
      "SELESAI",
    ],
    "JASA DESAIN": ["BUAT KONSEP", "DESAIN", "REVISI", "SELESAI"],
    "CETAK BANNER": ["DESAIN", "PEMBAYARAN DP", SUPPLY_STAGE_NAME, "CETAK", "SELESAI"],
    "CETAK STIKER": ["DESAIN", "PEMBAYARAN DP", SUPPLY_STAGE_NAME, "CETAK", "SELESAI"],
  };

  // Export workflowsfor access from other parts of the app
  window.productionWorkflows = productionWorkflows;

  // Function to show workflow management modal
  window.showWorkflowManagement = async function showWorkflowManagement() {
    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modal-body");

    if (!modal || !modalBody) return;

    let html = `
      <div style="max-width: 700px; margin: 0 auto; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="margin: 0 0 8px 0; color: slategray; font-size: 1.5em;">⚙️ Manajemen Alur Kerja</h2>
          <p style="color: #666; font-size: 0.9em;">Drag & drop untuk mengubah urutan tahapan kerja</p>
        </div>

        <div id="workflow-categories" style="background: white; border-radius: 8px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
    `;

    // Loop through each category
    Object.keys(productionWorkflows).forEach((category) => {
      const stages = productionWorkflows[category];
      html += `
        <div style="margin-bottom: 24px; border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; background: #f8f9fa;">
          <h3 style="margin: 0 0 12px 0; color: slategray; font-size: 1.1em;">${category}</h3>
          <div class="sortable-workflow" data-category="${category}" style="min-height: 50px;">
      `;

      stages.forEach((stage, index) => {
        html += `
          <div class="workflow-stage-item" draggable="true" data-stage="${stage}" data-index="${index}" 
               style="background: white; padding: 12px; margin-bottom: 8px; border-radius: 6px; 
                      border: 2px solid #cbd5e1; cursor: move; display: flex; align-items: center; 
                      transition: all 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <span style="color: #94a3b8; margin-right: 12px; font-size: 1.2em;">☰</span>
            <span style="flex: 1; font-weight: 500; color: #2c3e50;">${
              index + 1
            }. ${stage}</span>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += `
        </div>

        <div style="display: flex; gap: 12px; margin-top: 20px;">
          <button id="save-workflows-btn" style="flex: 1; background: slategray; color: white; border: none; padding: 12px; border-radius: 6px; font-size: 1em; font-weight: 600; cursor: pointer; transition: background 0.2s;">
            💾 Simpan Perubahan
          </button>
          <button id="cancel-workflows-btn" style="flex: 1; background: #6c757d; color: white; border: none; padding: 12px; border-radius: 6px; font-size: 1em; font-weight: 600; cursor: pointer; transition: background 0.2s;">
            ✖ Batal
          </button>
        </div>
      </div>
      
      <style>
        #save-workflows-btn:hover { background: #5a6c7d; }
        #cancel-workflows-btn:hover { background: #5a6269; }
        .workflow-stage-item:hover { border-color: #4a90e2; background: #f0f7ff; }
        .workflow-stage-item.dragging { opacity: 0.5; transform: scale(0.98); }
        .workflow-stage-item.drag-over { border-top: 3px solid #4a90e2; }
      </style>
    `;

    modalBody.innerHTML = html;
    modal.style.display = "flex";
    
    // Show close button for this modal
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) closeModalBtn.style.display = "block";

    // Enable drag and drop for all workflow categories
    document.querySelectorAll(".sortable-workflow").forEach((container) => {
      enableDragAndDrop(container);
    });

    // Save button
    document
      .getElementById("save-workflows-btn")
      .addEventListener("click", async function () {
        // Collect updated workflows
        const updatedWorkflows = {};

        document.querySelectorAll(".sortable-workflow").forEach((container) => {
          const category = container.getAttribute("data-category");
          const stages = [];
          container.querySelectorAll(".workflow-stage-item").forEach((item) => {
            stages.push(item.getAttribute("data-stage"));
          });
          updatedWorkflows[category] = stages;
        });

        // Update the global productionWorkflows
        Object.keys(updatedWorkflows).forEach((category) => {
          productionWorkflows[category] = updatedWorkflows[category];
        });

        // Save to BOTH localStorage and IndexedDB for persistence
        localStorage.setItem(
          "customWorkflows",
          JSON.stringify(productionWorkflows)
        );

        // Save to IndexedDB (the main database)
        try {
          await saveToDB("customWorkflows", productionWorkflows);
          console.log("✅ Custom workflows saved to IndexedDB");
        } catch (error) {
          console.error("❌ Error saving workflows to IndexedDB:", error);
        }

        await modernAlert(
          "✅ Alur kerja berhasil disimpan!",
          "Sukses",
          "success"
        );
        modal.style.display = "none";
      });

    // Cancel button
    document
      .getElementById("cancel-workflows-btn")
      .addEventListener("click", function () {
        modal.style.display = "none";
      });
  };

  // Drag and drop functionality
  function enableDragAndDrop(container) {
    const items = container.querySelectorAll(".workflow-stage-item");
    let draggedItem = null;

    items.forEach((item) => {
      item.addEventListener("dragstart", function (e) {
        draggedItem = this;
        this.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });

      item.addEventListener("dragend", function () {
        this.classList.remove("dragging");
        draggedItem = null;
        // Remove all drag-over classes
        container.querySelectorAll(".workflow-stage-item").forEach((item) => {
          item.classList.remove("drag-over");
        });
        // Update numbering
        updateStageNumbering(container);
      });

      item.addEventListener("dragover", function (e) {
        e.preventDefault();
        const afterElement = getDragAfterElement(container, e.clientY);
        if (afterElement == null) {
          container.appendChild(draggedItem);
        } else {
          container.insertBefore(draggedItem, afterElement);
        }
      });

      item.addEventListener("dragenter", function (e) {
        e.preventDefault();
        if (this !== draggedItem) {
          this.classList.add("drag-over");
        }
      });

      item.addEventListener("dragleave", function () {
        this.classList.remove("drag-over");
      });
    });
  }

  function getDragAfterElement(container, y) {
    const draggableElements = [
      ...container.querySelectorAll(".workflow-stage-item:not(.dragging)"),
    ];

    return draggableElements.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      },
      { offset: Number.NEGATIVE_INFINITY }
    ).element;
  }

  function updateStageNumbering(container) {
    container
      .querySelectorAll(".workflow-stage-item")
      .forEach((item, index) => {
        const span = item.querySelector("span:nth-child(2)");
        const stageName = item.getAttribute("data-stage");
        span.textContent = `${index + 1}. ${stageName}`;
        item.setAttribute("data-index", index);
      });
  }

  // Load custom workflows from IndexedDB on startup (with localStorage fallback)
  async function loadCustomWorkflows() {
    try {
      // Try loading from IndexedDB first
      const savedWorkflows = await getFromDB("customWorkflows");
      if (savedWorkflows) {
        console.log("✅ Loading custom workflows from IndexedDB");
        Object.keys(savedWorkflows).forEach((category) => {
          if (productionWorkflows[category]) {
            productionWorkflows[category] = normalizeWorkflowStages(
              savedWorkflows[category]
            );
          }
        });
        return;
      }
    } catch (e) {
      console.error("Error loading custom workflows from IndexedDB:", e);
    }

    // Fallback to localStorage if IndexedDB fails or is empty
    const localStorageWorkflows = localStorage.getItem("customWorkflows");
    if (localStorageWorkflows) {
      try {
        console.log("⚠️ Loading custom workflows from localStorage (fallback)");
        const parsed = JSON.parse(localStorageWorkflows);
        Object.keys(parsed).forEach((category) => {
          if (productionWorkflows[category]) {
            productionWorkflows[category] = normalizeWorkflowStages(
              parsed[category]
            );
          }
        });
        // Migrate to IndexedDB
        await saveToDB("customWorkflows", productionWorkflows);
        console.log("✅ Migrated workflows from localStorage to IndexedDB");
      } catch (e) {
        console.error("Error loading custom workflows from localStorage:", e);
      }
    }
  }

  // Call this function to load workflows on startup
  loadCustomWorkflows();

  // Firebase functions for production queue
  // Cache variables defined globally at top of file
  
  async function getAllProductionQueue(forceRefresh = false) {
    try {
      // Check cache first
      const now = Date.now();
      if (!forceRefresh && _productionQueueCache && (now - _productionQueueCacheTime) < PRODUCTION_QUEUE_CACHE_DURATION) {
        console.log("📦 Cache HIT: productionQueue");
        return _productionQueueCache;
      }
      
      console.log("📊 getAllProductionQueue - fetching from Firebase...");
      const snap = await db.ref("productionQueue").once("value");
      const val = snap.val();
      
      // Track Firebase download
      if (val) FirebaseUsageTracker.trackRead(val);

      if (!val) {
        console.log("⚠️ No production queue data found");
        _productionQueueCache = [];
        _productionQueueCacheTime = now;
        return [];
      }

      // Convert to array and ensure each item has a key
      const items = Object.keys(val)
        .map((key) => {
          const item = val[key];
          // Ensure key is set
          if (!item.key) {
            item.key = key;
          }

          // Backward-compatible stage rename: BELANJA/DAFTAR BELANJA -> SUPPLY BAHAN
          if (Array.isArray(item.workflow)) {
            item.workflow = normalizeWorkflowStages(item.workflow);
          }

          return item;
        })
        .filter((item) => item.key); // Filter out items without keys

      // Save to cache
      _productionQueueCache = items;
      _productionQueueCacheTime = now;
      
      console.log(`✅ Found ${items.length} production queue items (cached)`);
      return items;
    } catch (e) {
      console.error("Error mengambil production queue:", e);
      return _productionQueueCache || [];
    }
  }
  
  // Invalidate production queue cache
  function invalidateProductionQueueCache() {
    _productionQueueCache = null;
    _productionQueueCacheTime = 0;
    console.log("📦 Cache INVALIDATED: productionQueue");
  }
  window.invalidateProductionQueueCache = invalidateProductionQueueCache;

  // Export for use outside this scope
  window.getAllProductionQueue = getAllProductionQueue;

  async function getProductionQueueItem(key) {
    try {
      // Check cache first - avoid Firebase download for single item
      if (_productionQueueCache) {
        const cachedItem = _productionQueueCache.find(item => item.key === key);
        if (cachedItem) {
          console.log("📦 Cache HIT: productionQueue item", key);
          return cachedItem;
        }
      }
      
      console.log("📊 getProductionQueueItem - fetching from Firebase:", key);
      const snap = await db.ref(`productionQueue/${key}`).once("value");
      const val = snap.val();
      
      // Track Firebase download
      if (val) FirebaseUsageTracker.trackRead(val);

      if (!val) {
        console.log("⚠️ Production queue item not found for key:", key);
        return null;
      }

      // Ensure key is set
      if (!val.key) {
        val.key = key;
      }

      return val;
    } catch (e) {
      console.error("Error getting production queue item:", e);
      return null;
    }
  }

  // Export for use outside this scope
  window.getProductionQueueItem = getProductionQueueItem;

  async function saveProductionQueueItem(data) {
    try {
      // Generate key
      const key = "-" + Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
      data.key = key;
      console.log("💾 Saving to productionQueue with key:", key);

      const queuePath = `productionQueue/${key}`;
      
      // ⚡ OPTIMASI: Simpan ke IndexedDB dulu untuk hemat Firebase usage
      if (typeof HybridDB !== 'undefined' && HybridDB.localSet) {
        await HybridDB.localSet(queuePath, data);
        console.log(`💾 Production queue saved to IndexedDB: ${key}`);
      }
      
      // Simpan ke Firebase (atau queue jika offline)
      if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
        await PendingSyncQueue.addToQueue('set', queuePath, data, { priority: 'high' });
        console.log(`📝 Production queue queued for sync: ${key}`);
      } else {
        await db.ref(queuePath).set(data);
        console.log(`🔥 Production queue saved to Firebase: ${key}`);
      }

      // Update cache jika ada
      if (_productionQueueCache) {
        _productionQueueCache.push(data);
      }
      
      // Track write
      FirebaseUsageTracker.trackWrite(data);

      return key;
    } catch (e) {
      console.error("Gagal simpan ke production queue: ", e);
      throw e;
    }
  }

  async function updateProductionQueueItem(key, data) {
    try {
      const queuePath = `productionQueue/${key}`;
      
      // ⚡ OPTIMASI: Update IndexedDB dulu
      if (typeof HybridDB !== 'undefined') {
        const existing = await HybridDB.localGet(queuePath);
        const merged = { ...(existing || {}), ...data };
        await HybridDB.localSet(queuePath, merged);
        console.log(`💾 Production queue updated in IndexedDB: ${key}`);
      }
      
      // Update ke Firebase (atau queue jika offline)
      if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
        await PendingSyncQueue.addToQueue('update', queuePath, data, { priority: 'high' });
        console.log(`📝 Production queue update queued: ${key}`);
      } else {
        await db.ref(queuePath).update(data);
        console.log(`🔥 Production queue updated in Firebase: ${key}`);
      }
      
      // Update cache jika ada
      if (_productionQueueCache) {
        const index = _productionQueueCache.findIndex(item => item.key === key);
        if (index !== -1) {
          _productionQueueCache[index] = { ..._productionQueueCache[index], ...data };
        }
      }
      
      // Track write
      FirebaseUsageTracker.trackWrite(data);
    } catch (e) {
      console.error("Gagal update production queue: ", e);
      throw e;
    }
  }

  // Export for use outside this scope
  window.updateProductionQueueItem = updateProductionQueueItem;

  async function deleteProductionQueueItem(key) {
    try {
      const startTime = performance.now();
      const queuePath = `productionQueue/${key}`;
      
      // ⚡ OPTIMASI: Hapus dari IndexedDB dulu
      if (typeof HybridDB !== 'undefined' && HybridDB.localDelete) {
        await HybridDB.localDelete(queuePath);
        console.log(`💾 Production queue deleted from IndexedDB: ${key}`);
      }
      
      // Hapus dari Firebase (atau queue jika offline)
      if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
        await PendingSyncQueue.addToQueue('delete', queuePath, null, { priority: 'high' });
        console.log(`📝 Production queue delete queued: ${key}`);
      } else {
        await db.ref(queuePath).remove();
        console.log(`🔥 Production queue deleted from Firebase: ${key}`);
      }
      
      // Update cache jika ada
      if (_productionQueueCache) {
        _productionQueueCache = _productionQueueCache.filter(item => item.key !== key);
      }
      
      // Track delete
      FirebaseUsageTracker.trackDelete({ key });
      
      const endTime = performance.now();
      console.log(
        `✅ Production queue item ${key} deleted in ${(
          endTime - startTime
        ).toFixed(2)}ms`
      );
    } catch (e) {
      console.error("Gagal hapus dari production queue: ", e);
      throw e;
    }
  }

  // Export for use outside this scope
  window.deleteProductionQueueItem = deleteProductionQueueItem;

  async function saveAllProductionQueue(queueArray) {
    try {
      // Convert array back to object with keys
      const queueObject = {};
      queueArray.forEach((item) => {
        if (item.key) {
          queueObject[item.key] = item;
        }
      });
      // Save entire queue object
      await db.ref("productionQueue").set(queueObject);
    } catch (e) {
      console.error("Gagal menyimpan production queue: ", e);
      throw e;
    }
  }

  // Migration function: Update "SABLON" to "SABLON/PRESS" in all production queue items
  async function migrateWorkflowStages() {
    try {
      const snap = await db.ref("productionQueue").once("value");
      const val = snap.val();
      if (!val) return;

      let updatedCount = 0;
      let needsUpdate = false;

      Object.keys(val).forEach((key) => {
        const item = val[key];
        if (item.workflow && Array.isArray(item.workflow)) {
          const updatedWorkflow = item.workflow.map((stage) => {
            if (stage === "SABLON") {
              needsUpdate = true;
              return "SABLON/PRESS";
            }
            return stage;
          });

          if (updatedWorkflow.some((s, i) => s !== item.workflow[i])) {
            item.workflow = updatedWorkflow;
            updatedCount++;
          }
        }
      });

      if (needsUpdate) {
        await db.ref("productionQueue").set(val);
        console.log(
          `✅ Migration complete: Updated ${updatedCount} items from SABLON to SABLON/PRESS`
        );
      }
    } catch (e) {
      console.error("Error during migration:", e);
    }
  }

  // Run migration on startup
  migrateWorkflowStages();

  // Function to clean invalid production queue items
  async function cleanInvalidProductionQueueItems() {
    try {
      const snap = await db.ref("productionQueue").once("value");
      const val = snap.val();
      if (!val) return 0;

      let deletedCount = 0;
      const cleaned = { ...val };

      Object.keys(val).forEach((key) => {
        const item = val[key];
        // Check if item is invalid (missing critical data)
        if (
          !item ||
          !item.orderCategory ||
          !item.invoiceNumber ||
          !item.workflow
        ) {
          delete cleaned[key];
          deletedCount++;
        }
      });

      if (deletedCount > 0) {
        await db.ref("productionQueue").set(cleaned);
      }
      return deletedCount;
    } catch (e) {
      console.error("Gagal membersihkan item rusak:", e);
      throw e;
    }
  }

  // Expose clean function to window for manual cleanup
  window.cleanInvalidProductionQueue = cleanInvalidProductionQueueItems;

  // Function to add order to production queue
  window.addToProductionQueue = async function addToProductionQueue(
    invoiceData,
    specificCategories = null
  ) {
    console.log("📋 addToProductionQueue dipanggil dengan data:", invoiceData);

    // Group items by category from the invoice
    let itemsByCategory = {};

    if (specificCategories) {
      // Use only specific categories (when called from update)
      itemsByCategory = specificCategories;
      console.log(
        "📋 Menambahkan kategori spesifik:",
        Object.keys(itemsByCategory)
      );
    } else if (invoiceData.items && invoiceData.items.length > 0) {
      console.log(`📋 Total ${invoiceData.items.length} items ditemukan`);

      invoiceData.items.forEach((item, index) => {
        const category = item.category || "LAINNYA";
        console.log(
          `  Item ${index + 1}: ${item.name} → Kategori: ${category}`
        );

        if (!itemsByCategory[category]) {
          itemsByCategory[category] = [];
        }
        itemsByCategory[category].push(item);
      });
    } else {
      // Fallback to old method if no items array
      const orderCategory = invoiceData.orderCategory || "";
      if (orderCategory) {
        itemsByCategory[orderCategory] = [];
      }
    }

    console.log("📦 Items dikelompokkan per kategori:", itemsByCategory);
    console.log(
      `🔍 Total kategori yang ditemukan: ${Object.keys(itemsByCategory).length}`
    );

    // Create production queue for each category that has a workflow
    let createdCards = 0;
    for (const category in itemsByCategory) {
      const items = itemsByCategory[category];
      console.log(
        `\n🔄 Memproses kategori: ${category} (${items.length} items)`
      );

      if (!productionWorkflows[category]) {
        console.log(
          `⭐ Skip kategori "${category}" - tidak ada workflow di productionWorkflows`
        );
        console.log(
          `   Workflow yang tersedia:`,
          Object.keys(productionWorkflows)
        );
        continue; // Skip if not a production order type
      }

      const workflow = productionWorkflows[category];
      console.log(`✅ Workflow ditemukan untuk ${category}:`, workflow);

      // Create a summary of items for this category
      const itemsSummary = items
        .map((item) => `${item.name} (${item.qty} ${item.unit || "pcs"})`)
        .join(", ");

      console.log(`   Items summary: ${itemsSummary}`);

      const orderName =
        items.length > 0 ? itemsSummary : invoiceData.orderName || category;

      const queueItem = {
        invoiceNumber: invoiceData.invoiceNumber,
        customerName: invoiceData.customerName,
        orderCategory: category,
        orderName: orderName,
        items: items, // Store items for this category
        dateline: invoiceData.dateline || "",
        mockup: invoiceData.mockup || "", // Add mockup data
        workflow: workflow,
        currentStage: 0, // Start at first stage
        completedStages: workflow.map(() => false), // Array of false for each stage
        shoppingLists: workflow.map(() => []), // Initialize empty shopping list for each stage
        createdAt: new Date().toISOString(),
        status: "in-progress",
      };

      console.log(`💾 Menyimpan queue item:`, queueItem);

      await saveProductionQueueItem(queueItem);
      createdCards++;
      console.log(
        `✅ Card ${createdCards} dibuat untuk ${category} dengan ${items.length} item`
      );
    }

    console.log(
      `🎉 Total ${createdCards} card produksi dibuat untuk invoice ${invoiceData.invoiceNumber}`
    );
  };

  // Function to update production badge
  async function updateProductionBadge() {
    const queue = await getAllProductionQueue();
    const activeCount = queue.filter(
      (item) => item.status !== "completed"
    ).length;

    const produksiCard = document.querySelector(
      '.icon-card[data-page="produksi"]'
    );
    if (!produksiCard) return;

    // Remove existing badge
    const existingBadge = produksiCard.querySelector(".notification-badge");
    if (existingBadge) existingBadge.remove();

    // Add badge if there are active items
    if (activeCount > 0) {
      const badge = document.createElement("div");
      badge.className = "notification-badge";
      badge.textContent = activeCount;
      produksiCard.appendChild(badge);
    }
  }

  // === DEADLINE WARNING SYSTEM ===
  // Check approaching deadlines and show notifications
  
  // Parse dateline string to Date object
  function parseDateline(datelineStr) {
    if (!datelineStr) return null;
    
    // Try various date formats
    // Format: "DD/MM/YYYY", "DD-MM-YYYY", "YYYY-MM-DD", "DD MMM YYYY"
    let date = null;
    
    // Try ISO format first (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}/.test(datelineStr)) {
      date = new Date(datelineStr);
    }
    // Try DD/MM/YYYY or DD-MM-YYYY
    else if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}/.test(datelineStr)) {
      const parts = datelineStr.split(/[\/\-]/);
      date = new Date(parts[2], parts[1] - 1, parts[0]);
    }
    // Try DD MMM YYYY (e.g., "15 Jan 2026")
    else if (/^\d{1,2}\s+\w+\s+\d{4}/.test(datelineStr)) {
      date = new Date(datelineStr);
    }
    // Try parsing as is
    else {
      date = new Date(datelineStr);
    }
    
    return isNaN(date?.getTime()) ? null : date;
  }
  
  // Calculate days until deadline
  function getDaysUntilDeadline(datelineStr) {
    const deadline = parseDateline(datelineStr);
    if (!deadline) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }
  
  // Get deadline warning level and message
  function getDeadlineWarning(daysLeft) {
    if (daysLeft === null || daysLeft === undefined) return null;
    
    if (daysLeft < 0) {
      return { level: 'overdue', icon: '🚨', text: `TERLAMBAT ${Math.abs(daysLeft)} hari!`, color: '#dc2626', bgColor: '#fef2f2' };
    } else if (daysLeft === 0) {
      return { level: 'today', icon: '⚠️', text: 'HARI INI!', color: '#dc2626', bgColor: '#fef2f2' };
    } else if (daysLeft === 1) {
      return { level: 'tomorrow', icon: '⏰', text: 'BESOK!', color: '#ea580c', bgColor: '#fff7ed' };
    } else if (daysLeft === 2) {
      return { level: 'urgent', icon: '⏰', text: '2 hari lagi', color: '#ea580c', bgColor: '#fff7ed' };
    } else if (daysLeft === 3) {
      return { level: 'soon', icon: '📅', text: '3 hari lagi', color: '#d97706', bgColor: '#fffbeb' };
    } else if (daysLeft === 4) {
      return { level: 'upcoming', icon: '📅', text: '4 hari lagi', color: '#ca8a04', bgColor: '#fefce8' };
    } else if (daysLeft === 5) {
      return { level: 'upcoming', icon: '📅', text: '5 hari lagi', color: '#65a30d', bgColor: '#f7fee7' };
    }
    
    return null; // No warning needed for > 5 days
  }
  
  // Get all items with approaching deadlines
  async function getApproachingDeadlines() {
    const warnings = [];
    
    try {
      // Get production queue items
      const queue = await getAllProductionQueue();
      
      for (const item of queue) {
        if (item.status === 'completed') continue; // Skip completed items
        
        const daysLeft = getDaysUntilDeadline(item.dateline);
        const warning = getDeadlineWarning(daysLeft);
        
        if (warning) {
          warnings.push({
            type: 'production',
            invoiceNumber: item.invoiceNumber,
            customerName: item.customerName,
            orderName: item.orderName || item.orderCategory,
            dateline: item.dateline,
            daysLeft: daysLeft,
            warning: warning,
            key: item.key
          });
        }
      }
      
      // Sort by urgency (most urgent first)
      warnings.sort((a, b) => a.daysLeft - b.daysLeft);
      
    } catch (error) {
      console.error('Error checking deadlines:', error);
    }
    
    return warnings;
  }
  
  // Create/Update deadline notification widget
  async function updateDeadlineNotifications() {
    const warnings = await getApproachingDeadlines();
    
    // Remove existing notification widget
    const existingWidget = document.getElementById('deadline-notification-widget');
    if (existingWidget) existingWidget.remove();
    
    if (warnings.length === 0) return;
    
    // Only show on homepage - check if home page is visible
    const homePage = document.getElementById('home-page');
    if (!homePage || homePage.style.display === 'none') {
      return; // Don't show notification if not on homepage
    }
    
    // Create notification widget
    const widget = document.createElement('div');
    widget.id = 'deadline-notification-widget';
    widget.innerHTML = `
      <div class="deadline-widget-header" onclick="toggleDeadlineWidget()">
        <img src="assets/images/expired.gif" class="deadline-widget-icon" alt="deadline" style="width: 24px; height: 24px;">
        <span class="deadline-widget-count">${warnings.length}</span>
        <span class="deadline-widget-toggle" style="transform: rotate(-90deg);">▼</span>
      </div>
      <div class="deadline-widget-body collapsed" id="deadline-widget-body">
        ${warnings.map(w => `
          <div class="deadline-item" style="border-left: 4px solid ${w.warning.color}; background: ${w.warning.bgColor};" onclick="goToProductionItem('${w.key}')">
            <div class="deadline-item-info">
              <div class="deadline-item-badge" style="background: ${w.warning.color}; color: white; font-size: 0.75em; padding: 2px 6px; border-radius: 8px; display: inline-block; margin-bottom: 4px;">${w.warning.icon} ${w.warning.text}</div>
              <div class="deadline-item-invoice">${w.invoiceNumber}</div>
              <div class="deadline-item-customer">${w.customerName}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    
    // Add styles if not exists
    if (!document.getElementById('deadline-widget-styles')) {
      const styles = document.createElement('style');
      styles.id = 'deadline-widget-styles';
      styles.textContent = `
        #deadline-notification-widget {
          position: fixed;
          bottom: 16px;
          right: 16px;
          width: auto;
          min-width: 50px;
          max-width: 280px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08);
          border: 1px solid rgba(255,255,255,0.8);
          z-index: 100;
          font-family: 'Exo 2', 'Segoe UI', sans-serif;
          overflow: hidden;
          animation: fadeInScale 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transition: all 0.3s ease;
        }
        
        #deadline-notification-widget:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.15), 0 4px 12px rgba(0,0,0,0.1);
        }
        
        @keyframes fadeInScale {
          from { 
            transform: scale(0.8) translateY(-20px); 
            opacity: 0; 
          }
          to { 
            transform: scale(1) translateY(0); 
            opacity: 1; 
          }
        }
        
        .deadline-widget-header {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: linear-gradient(135deg, #ffffff 0%, #f0c3c9 100%);
          color: white;
          cursor: pointer;
          user-select: none;
          border-radius: 20px;
          transition: all 0.2s ease;
        }
        
        .deadline-widget-header:hover {
          background: linear-gradient(135deg, #ee5a6f 0%, #dc2f55 100%);
          transform: scale(1.02);
        }
        
        .deadline-widget-count {
          background: white;
          color: #ff6b6b;
          padding: 4px 10px;
          border-radius: 15px;
          font-weight: 700;
          font-size: 0.8em;
          margin-left: auto;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          min-width: 24px;
          text-align: center;
        }
        
        .deadline-widget-toggle {
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          font-size: 0.7em;
          opacity: 0.9;
        }
        
        .deadline-widget-body {
          max-height: 300px;
          overflow-y: auto;
          transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 4px;
        }
        
        .deadline-widget-body.collapsed {
          max-height: 0;
          overflow: hidden;
          padding: 0;
        }
        
        .deadline-widget-body::-webkit-scrollbar {
          width: 4px;
        }
        
        .deadline-widget-body::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .deadline-widget-body::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.2);
          border-radius: 4px;
        }
        
        .deadline-widget-body::-webkit-scrollbar-thumb:hover {
          background: rgba(0,0,0,0.3);
        }
        
        .deadline-item {
          padding: 10px;
          margin: 4px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        
        .deadline-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          background: currentColor;
          opacity: 0.6;
        }
        
        .deadline-item:hover {
          transform: translateX(-4px) scale(1.02);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        .deadline-item-info {
          font-size: 0.8em;
          padding-left: 8px;
        }
        
        .deadline-item-invoice {
          font-weight: 700;
          color: #1e293b;
          font-size: 0.95em;
          margin-bottom: 2px;
        }
        
        .deadline-item-customer {
          color: #64748b;
          margin-top: 2px;
          font-size: 0.85em;
        }
        
        /* Mobile responsive */
        @media (max-width: 480px) {
          #deadline-notification-widget {
            bottom: 20px;
            top: auto;
            right: 12px;
            max-width: 200px;
            font-size: 0.9em;
          }
          
          .deadline-widget-body {
            max-height: 180px;
          }
          
          .deadline-widget-header {
            padding: 6px 10px;
          }
        }
        
        /* Pulse animation for highlighted cards */
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        /* Blink animation for urgent deadline warnings */
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `;
      document.head.appendChild(styles);
    }
    
    document.body.appendChild(widget);
  }
  
  // Toggle deadline widget expand/collapse
  window.toggleDeadlineWidget = function() {
    const body = document.getElementById('deadline-widget-body');
    const toggle = document.querySelector('.deadline-widget-toggle');
    if (body && toggle) {
      body.classList.toggle('collapsed');
      toggle.style.transform = body.classList.contains('collapsed') ? 'rotate(-90deg)' : 'rotate(0)';
    }
  };
  
  // Navigate to production item
  window.goToProductionItem = async function(key) {
    // Close widget first
    const widget = document.getElementById('deadline-notification-widget');
    if (widget) widget.remove();
    
    // Navigate to production page
    await showProductionManagement();
    
    // Highlight the item after a brief delay
    setTimeout(() => {
      const card = document.querySelector(`[data-key="${key}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.style.animation = 'pulse 0.5s ease 3';
        card.style.boxShadow = '0 0 20px rgba(239, 68, 68, 0.5)';
        setTimeout(() => {
          card.style.boxShadow = '';
          card.style.animation = '';
        }, 3000);
      }
    }, 500);
  };
  
  // Export function for external use
  window.updateDeadlineNotifications = updateDeadlineNotifications;
  window.getApproachingDeadlines = getApproachingDeadlines;

  // Function to show production management page
  async function showProductionManagement() {
    showLoading("Memuat manajemen produksi...");
    try {
      const container = document.getElementById("production-container");
      const backBtn = document.getElementById("back-home-btn");
      const homePage = document.getElementById("home-page");
      const searchBarContainer = document.getElementById("search-bar-container");
      const invoiceMainContent = document.querySelector(".invoice-main-content");
      const shoppingListContainer = document.getElementById("shopping-list-container");
      const supplierContainer = document.getElementById("supplier-container");
      const stokContainer = document.getElementById("stok-container");
      const modal = document.getElementById("modal");

      // Hide ALL other pages first
      if (homePage) homePage.style.display = "none";
      if (invoiceMainContent) invoiceMainContent.style.display = "none";
      if (shoppingListContainer) shoppingListContainer.style.display = "none";
      if (supplierContainer) supplierContainer.style.display = "none";
      if (stokContainer) stokContainer.style.display = "none";
      if (modal) modal.style.display = "none";
      if (searchBarContainer) searchBarContainer.style.display = "flex";

      // Show production container and back button
      container.style.display = "block";
      backBtn.style.display = "block";

      await renderProductionQueue();

      // Update badge count
      await updateProductionBadge();

      // Add event listener for workflow settings button
      const settingsBtn = document.getElementById("workflow-settings-btn");
      if (settingsBtn) {
        settingsBtn.onclick = () => window.showWorkflowManagement();
      }

      // Listen for localStorage updates from other tabs/windows
      window.addEventListener("storage", async (e) => {
        if (e.key === "productionQueue") {
          await renderProductionQueue();
        }
      });
    } finally {
      hideLoading();
    }
  }

  // Function to show shopping list page
  async function showShoppingListPage() {
    showLoading("Memuat daftar belanja...");
    try {
      const container = document.getElementById("shopping-list-container");
      const backBtn = document.getElementById("back-home-btn");
      const homePage = document.getElementById("home-page");
      const searchBarContainer = document.getElementById("search-bar-container");
      const invoiceMainContent = document.querySelector(".invoice-main-content");
      const prodContainer = document.getElementById("production-container");
      const supplierContainer = document.getElementById("supplier-container");
      const stokContainer = document.getElementById("stok-container");
      const modal = document.getElementById("modal");

      // Hide ALL other pages first
      if (homePage) homePage.style.display = "none";
      if (invoiceMainContent) invoiceMainContent.style.display = "none";
      if (prodContainer) prodContainer.style.display = "none";
      if (supplierContainer) supplierContainer.style.display = "none";
      if (stokContainer) stokContainer.style.display = "none";
      if (modal) modal.style.display = "none";
      if (searchBarContainer) searchBarContainer.style.display = "flex";

      // Show shopping list container and back button
      container.style.display = "block";
      backBtn.style.display = "block";

      // Show page close button
      createPageCloseButton();

      await renderAllShoppingLists();
    } finally {
      hideLoading();
    }
  }

  // ===== SUPPLIER PAGE =====
  async function showSuppliersPage() {
    showLoading("Memuat data supplier...");
    try {
      const container = document.getElementById("supplier-container");
      const backBtn = document.getElementById("back-home-btn");
      const homePage = document.getElementById("home-page");
      const searchBarContainer = document.getElementById("search-bar-container");
      const invoiceMainContent = document.querySelector(".invoice-main-content");
      const modal = document.getElementById("modal");

      // Close modal if open (important when navigating from pelanggan page)
      if (modal) modal.style.display = "none";

      // Hide other pages
      if (homePage) homePage.style.display = "none";
      if (searchBarContainer) searchBarContainer.style.display = "flex";
      if (invoiceMainContent) invoiceMainContent.style.display = "none";
      const prodContainer = document.getElementById("production-container");
      if (prodContainer) prodContainer.style.display = "none";
      const shoppingContainer = document.getElementById(
        "shopping-list-container"
      );
      if (shoppingContainer) shoppingContainer.style.display = "none";
      const stokContainer = document.getElementById("stok-container");
      if (stokContainer) stokContainer.style.display = "none";

      // Show supplier container and back button
      container.style.display = "block";
      backBtn.style.display = "block";

      // Show page close button
      createPageCloseButton();

      await renderSuppliers();
    } finally {
      hideLoading();
    }
  }

  // Function to render suppliers
  async function renderSuppliers() {
    const contentDiv = document.getElementById("supplier-content");
    if (!contentDiv) return;

    // Get supplier data from expenses
    const expenses = await getAllExpenses();
    const supplierMap = {};

    // Extract unique suppliers from expenses
    expenses.forEach((expense) => {
      if (expense.supplier && expense.supplier.trim()) {
        const supplierName = expense.supplier.toUpperCase();
        if (!supplierMap[supplierName]) {
          supplierMap[supplierName] = {
            name: supplierName,
            transactions: [],
            totalAmount: 0,
            categories: new Set(),
            lastTransaction: null,
          };
        }
        supplierMap[supplierName].transactions.push(expense);
        supplierMap[supplierName].totalAmount += expense.amount || 0;
        if (expense.type) {
          supplierMap[supplierName].categories.add(expense.type);
        }

        // Track last transaction
        const expenseDate = new Date(expense.date);
        if (
          !supplierMap[supplierName].lastTransaction ||
          expenseDate > new Date(supplierMap[supplierName].lastTransaction)
        ) {
          supplierMap[supplierName].lastTransaction = expense.date;
        }
      }
    });

    // Convert to array and sort by total amount
    const suppliers = Object.values(supplierMap)
      .map((s) => ({
        name: s.name,
        category: Array.from(s.categories).join(", ") || "Umum",
        transactions: s.transactions.length,
        totalAmount: s.totalAmount,
        lastTransaction: s.lastTransaction,
        transactionDetails: s.transactions,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    // Calculate total transactions
    const totalTransactions = suppliers.reduce((sum, s) => sum + s.transactions, 0);

    let html = `
      <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
        <div style="background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);">
          <!-- Modern Header -->
          <div class="modern-page-header">
            <div class="header-left">
              <div class="header-icon" style="background: linear-gradient(135deg, #475569, #334155);">
                <img src="assets/images/warehouse.gif" alt="Supplier" style="width: 28px; height: 28px;">
              </div>
              <div class="header-info">
                <h2>Data Supplier</h2>
                <p class="header-subtitle">${suppliers.length} supplier • ${totalTransactions} transaksi</p>
              </div>
            </div>
          </div>
          
          <!-- Search Bar -->
          <div style="max-width: 500px; margin: 0 auto 24px auto;">
            <input 
              type="text" 
              id="supplier-search-input" 
              placeholder="🔍 Cari nama supplier..." 
              style="width: 100%; padding: 12px 20px; border: 2px solid #e2e8f0; border-radius: 12px; font-size: 1em; outline: none; transition: all 0.3s; background: #f8fafc;"
              onkeyup="filterSuppliers(this.value)"
              onfocus="this.style.borderColor='#667eea'; this.style.boxShadow='0 0 0 3px rgba(102, 126, 234, 0.1)'; this.style.background='white'"
              onblur="this.style.borderColor='#e2e8f0'; this.style.boxShadow='none'; this.style.background='#f8fafc'"
            />
          </div>

          <div id="suppliers-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px;">
    `;

    if (suppliers.length === 0) {
      html += `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
          <img src="assets/images/warehouse.gif" alt="Supplier" style="width: 80px; height: 80px; opacity: 0.6; margin-bottom: 20px;" />
          <h3 style="color: #64748b; font-weight: 600; margin: 0 0 10px 0;">Belum Ada Data Supplier</h3>
          <p style="color: #94a3b8; margin: 0;">Buat pengeluaran dengan nama supplier untuk menambahkan data</p>
        </div>
      `;
    } else {
      suppliers.forEach((supplier) => {
        const categoryColors = {
          "Kain & Tekstil": "#3b82f6",
          "Sablon & Printing": "#10b981",
          "Benang & Jahit": "#f59e0b",
          "Kemasan & Packaging": "#8b5cf6",
          "Kaos & Garment": "#ef4444",
          Aksesoris: "#ec4899",
          Bahan: "#3b82f6",
          Produksi: "#10b981",
          "Belum Ada Data": "#94a3b8",
        };

        const categoryColor = categoryColors[supplier.category] || "#667eea";
        const lastDate = supplier.lastTransaction || "-";

        // Sort transactions by date (newest first)
        const sortedTransactions = supplier.transactionDetails
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        html += `
          <div class="supplier-card" data-supplier-name="${supplier.name}" style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1); border: 2px solid #e2e8f0; transition: all 0.3s ease; cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-bottom: 16px; border-bottom: 2px solid #f1f5f9;">
              <div style="width: 50px; height: 50px; background: #475569; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5em; color: white; flex-shrink: 0; box-shadow: 0 4px 12px rgba(71, 85, 105, 0.3);">
                🏭
              </div>
              <div style="flex: 1; min-width: 0;">
                <h3 style="margin: 0 0 4px 0; color: #1e293b; font-size: 1.2em; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${supplier.name}">
                  ${supplier.name}
                </h3>
                <p style="margin: 0; color: #64748b; font-size: 0.85em;">
                  Terakhir: ${lastDate}
                </p>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
              <div style="background: #f8fafc; padding: 12px; border-radius: 10px; text-align: center;">
                <div style="font-size: 1.8em; font-weight: 700; color: #667eea; margin-bottom: 4px;">
                  ${supplier.transactions}
                </div>
                <div style="font-size: 0.8em; color: #64748b; font-weight: 600;">
                  Transaksi
                </div>
              </div>
              <div style="background: #f8fafc; padding: 12px; border-radius: 10px; text-align: center;">
                <div style="font-size: 1.3em; font-weight: 700; color: #10b981; margin-bottom: 4px;">
                  ${formatNumber(supplier.totalAmount)}
                </div>
                <div style="font-size: 0.8em; color: #64748b; font-weight: 600;">
                  Total Belanja
                </div>
              </div>
            </div>

            <div style="margin-bottom: 12px;">
              <div style="font-weight: 600; color: #475569; margin-bottom: 8px; font-size: 0.9em;">
                📋 Riwayat Transaksi (${Math.min(5, sortedTransactions.length)} Terakhir):
              </div>
              <div style="max-height: 180px; overflow-y: auto; padding-right: 4px;">
        `;

        // Show last 5 transactions
        sortedTransactions.slice(0, 5).forEach((trans) => {
          const transDate = trans.date || "-";
          const transType = trans.type || "Umum";

          html += `
            <div style="background: #f8fafc; padding: 10px 12px; border-radius: 8px; margin-bottom: 6px; border-left: 3px solid #10b981;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span style="font-weight: 600; color: #1e293b; font-size: 0.9em;">
                  ${transType}
                </span>
                <span style="font-size: 0.85em; color: #ef4444; font-weight: 700;">
                  ${formatNumber(trans.amount || 0)}
                </span>
              </div>
              <div style="font-size: 0.8em; color: #64748b;">
                📅 ${transDate}
              </div>
            </div>
          `;
        });

        if (sortedTransactions.length > 5) {
          html += `
            <div style="text-align: center; padding: 8px; color: #94a3b8; font-size: 0.85em; font-style: italic;">
              + ${sortedTransactions.length - 5} transaksi lainnya
            </div>
          `;
        }

        html += `
              </div>
            </div>

            <button class="view-supplier-detail" data-supplier="${supplier.name}" style="width: 100%; background: #475569; color: white; border: none; padding: 10px; border-radius: 8px; font-size: 0.9em; font-weight: 600; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(71, 85, 105, 0.3);">
              📊 Lihat Semua Transaksi
            </button>
          </div>
        `;
      });
    }

    html += `
          </div>
        </div>
      </div>

      <style>
        .supplier-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          border-color: #667eea;
        }
        .view-supplier-detail:hover {
          background: #334155;
          box-shadow: 0 4px 12px rgba(71, 85, 105, 0.4);
          transform: translateY(-2px);
        }
        .supplier-card > div > div::-webkit-scrollbar {
          width: 6px;
        }
        .supplier-card > div > div::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .supplier-card > div > div::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
      </style>
    `;

    contentDiv.innerHTML = html;

    // Add filter function to global scope
    window.filterSuppliers = function(searchTerm) {
      const cards = document.querySelectorAll('.supplier-card');
      const term = searchTerm.toLowerCase().trim();
      
      cards.forEach(card => {
        const name = card.getAttribute('data-supplier-name').toLowerCase();
        if (name.includes(term)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    };

    // Add event listeners for detail buttons
    document.querySelectorAll(".view-supplier-detail").forEach((btn) => {
      btn.addEventListener("click", async function (e) {
        e.stopPropagation();
        const supplierName = this.getAttribute("data-supplier");
        await showSupplierDetail(supplierName);
      });
    });
  }

  // Function to show supplier transaction details
  async function showSupplierDetail(supplierName) {
    const expenses = await getAllExpenses();
    const supplierExpenses = expenses
      .filter((e) => e.supplier && e.supplier.toUpperCase() === supplierName)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (supplierExpenses.length === 0) {
      await modernAlert(
        "Tidak ada transaksi untuk supplier ini",
        "Info",
        "info"
      );
      return;
    }

    // Calculate totals
    const totalAmount = supplierExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const categories = [...new Set(supplierExpenses.map(e => e.type || "Umum"))];
    const firstTransaction = supplierExpenses[supplierExpenses.length - 1]?.date || "-";

    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modal-body");

    let html = `
      <div style="max-width: 1000px; margin: 0 auto; padding: 20px;">
        <button id="back-to-suppliers" style="background: #f1f5f9; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; margin-bottom: 20px; font-weight: 600; color: #475569; transition: all 0.2s;">
          ← Kembali ke Daftar Supplier
        </button>

        <div style="background: #475569; border-radius: 16px; padding: 30px; color: white; margin-bottom: 30px; box-shadow: 0 8px 25px rgba(71, 85, 105, 0.3);">
          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="width: 70px; height: 70px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2em; backdrop-filter: blur(10px);">
              🏭
            </div>
            <div>
              <h2 style="margin: 0 0 8px 0; font-size: 2em; font-weight: 700;">
                ${supplierName}
              </h2>
              <p style="margin: 0; font-size: 1em; opacity: 0.9;">
                Supplier sejak ${firstTransaction}
              </p>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px;">
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 16px; border-radius: 12px; text-align: center;">
              <div style="font-size: 2.2em; font-weight: 700; margin-bottom: 4px;">
                ${supplierExpenses.length}
              </div>
              <div style="font-size: 0.9em; opacity: 0.9;">Total Transaksi</div>
            </div>
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 16px; border-radius: 12px; text-align: center;">
              <div style="font-size: 1.5em; font-weight: 700; margin-bottom: 4px;">
                ${formatNumber(totalAmount)}
              </div>
              <div style="font-size: 0.9em; opacity: 0.9;">Total Belanja</div>
            </div>
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 16px; border-radius: 12px; text-align: center;">
              <div style="font-size: 1.5em; font-weight: 700; margin-bottom: 4px;">
                ${formatNumber(totalAmount / supplierExpenses.length)}
              </div>
              <div style="font-size: 0.9em; opacity: 0.9;">Rata-rata/Transaksi</div>
            </div>
          </div>
        </div>

        <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);">
          <h3 style="margin: 0 0 20px 0; color: #1e293b; font-size: 1.3em; font-weight: 700;">
            📋 Semua Transaksi (${supplierExpenses.length})
          </h3>

          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #f8fafc; text-align: left;">
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">No</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">Tanggal</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">Jenis</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">Keterangan</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0; text-align: right;">Jumlah</th>
                </tr>
              </thead>
              <tbody>
    `;

    supplierExpenses.forEach((expense, idx) => {
      html += `
        <tr style="border-bottom: 1px solid #f1f5f9; transition: background 0.2s;" class="expense-row">
          <td style="padding: 12px; font-size: 0.9em; color: #64748b;">${idx + 1}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #1e293b; font-weight: 500;">${expense.date || "-"}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #667eea; font-weight: 600;">${expense.type || "Umum"}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #1e293b;">${expense.note || expense.description || "-"}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #ef4444; font-weight: 700; text-align: right;">${formatNumber(expense.amount || 0)}</td>
        </tr>
      `;
    });

    html += `
              </tbody>
              <tfoot>
                <tr style="background: #f8fafc; font-weight: 700;">
                  <td colspan="4" style="padding: 16px; text-align: right; color: #1e293b; font-size: 1.1em;">GRAND TOTAL:</td>
                  <td style="padding: 16px; text-align: right; color: #ef4444; font-size: 1.3em;">${formatNumber(totalAmount)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <style>
        .expense-row:hover {
          background: #f8fafc;
        }
        #back-to-suppliers:hover {
          background: #e2e8f0;
        }
      </style>
    `;

    modalBody.innerHTML = html;
    modal.style.display = "flex";
    
    // Show close button for this modal
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) closeModalBtn.style.display = "block";

    // Back button handler
    document.getElementById("back-to-suppliers").addEventListener("click", function() {
      modal.style.display = "none";
      renderSuppliers();
    });
  }

  // Function to render all shopping lists from all production items
  // Helper function to format quantity based on unit
  function formatQty(qty, unit) {
    const noDecimalUnits = ['Pcs', 'PCS', 'pcs', 'Lusin', 'LUSIN', 'lusin', 'Box', 'BOX', 'box', 'Roll', 'ROLL', 'roll'];
    if (noDecimalUnits.includes(unit)) {
      return Math.round(qty).toString();
    }
    return qty.toFixed(2);
  }

  async function renderAllShoppingLists() {
    const contentDiv = document.getElementById("shopping-list-content");
    if (!contentDiv) return;

    const queue = await getAllProductionQueue();

    // Filter only active items with shopping lists
    const itemsWithShopping = queue.filter(
      (item) =>
        item.status !== "completed" &&
        item.shoppingLists &&
        Object.keys(item.shoppingLists).length > 0
    );

    if (itemsWithShopping.length === 0) {
      contentDiv.innerHTML = `
        <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
          <div style="background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);">
            <!-- Modern Header -->
            <div class="modern-page-header">
              <div class="header-left">
                <div class="header-icon" style="background: linear-gradient(135deg, #3b82f6, #2563eb);">
                  <img src="assets/images/shopping-cart.gif" alt="Belanja" style="width: 28px; height: 28px;">
                </div>
                <div class="header-info">
                  <h2>Daftar Belanja</h2>
                  <p class="header-subtitle">0 item belanja</p>
                </div>
              </div>
            </div>
            <div style="text-align: center; padding: 40px; color: #999;">
              <img src="assets/images/shopping-cart.gif" alt="Belanja" style="width: 80px; height: 80px; opacity: 0.6; margin-bottom: 20px;" />
              <h3 style="color: #64748b; font-weight: 600; margin: 0 0 10px 0;">Belum Ada Daftar Belanja</h3>
              <p style="color: #94a3b8; margin: 0;">Buat daftar belanja di Manajemen Produksi</p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // Group shopping items by category - BELUM (not purchased) and SUDAH (purchased or from stock)
    const belumItems = {
      KAIN: [],
      "KAOS POLOS": [],
      "TINTA DAN BAHAN": [],
    };

    const sudahItems = {
      KAIN: [],
      "KAOS POLOS": [],
      "TINTA DAN BAHAN": [],
    };

    // Process all items and categorize them
    itemsWithShopping.forEach((item) => {
      Object.keys(item.shoppingLists).forEach((stageIndex) => {
        const shoppingList = item.shoppingLists[stageIndex];
        if (
          !shoppingList ||
          !Array.isArray(shoppingList) ||
          shoppingList.length === 0
        )
          return;

        const stageName = item.workflow[parseInt(stageIndex)];

        shoppingList.forEach((shopItem) => {
          const itemName = shopItem.name.toUpperCase();
          const itemData = {
            ...shopItem,
            source: {
              invoice: item.invoiceNumber,
              customer: item.customerName,
              category: item.orderCategory,
              stage: stageName,
              dateline: item.dateline,
              itemKey: item.key,
              stageIndex: stageIndex,
            },
          };

          // Prioritize saved category, then categorize based on item name or type
          let targetCategory = "TINTA DAN BAHAN"; // default

          if (shopItem.category) {
            // Use saved category from metadata
            targetCategory = shopItem.category;
          } else {
            // Fallback to name-based categorization
            if (
              itemName.includes("KAIN") ||
              itemName.includes("BAHAN KAIN") ||
              shopItem.unit === "Meter"
            ) {
              targetCategory = "KAIN";
            } else if (
              itemName.includes("KAOS") ||
              itemName.includes("POLO") ||
              itemName.includes("SHIRT")
            ) {
              targetCategory = "KAOS POLOS";
            } else if (
              itemName.includes("TINTA") ||
              itemName.includes("SABLON") ||
              itemName.includes("CAT") ||
              itemName.includes("AFDRUK") ||
              itemName.includes("RAKEL") ||
              itemName.includes("SCREEN")
            ) {
              targetCategory = "TINTA DAN BAHAN";
            }
          }

          // Separate items into BELUM and SUDAH
          // SUDAH = completed (purchased) OR has stock taken
          // BELUM = not completed AND remaining quantity after stock
          if (shopItem.completed) {
            // Marked as purchased - goes to SUDAH
            sudahItems[targetCategory].push({
              ...itemData,
              sudahType: "purchased", // purchased from store
            });
          } else if (shopItem.stokTaken && (shopItem.stokQuantity || 0) > 0) {
            // Item taken from stock - goes to SUDAH
            sudahItems[targetCategory].push({
              ...itemData,
              sudahType: "fromStok", // taken from stock
              sudahQty: shopItem.stokQuantity,
            });
            
            // If there's remaining quantity after stock, also add to BELUM
            const remainingQty = shopItem.quantity - (shopItem.stokQuantity || 0);
            if (remainingQty > 0) {
              belumItems[targetCategory].push({
                ...itemData,
                quantity: remainingQty,
              });
            }
          } else {
            // Not purchased and no stock taken - goes to BELUM
            belumItems[targetCategory].push(itemData);
          }
        });
      });
    });

    // Merge duplicate items in BELUM category
    Object.keys(belumItems).forEach((category) => {
      const items = belumItems[category];
      const mergedMap = {};

      items.forEach((item) => {
        const key = `${item.name}|${item.unit}`;
        
        if (mergedMap[key]) {
          mergedMap[key].quantity += item.quantity;
          mergedMap[key].sources.push(item.source);
          
          if (item.notes && !mergedMap[key].notes.includes(item.notes)) {
            mergedMap[key].notes += (mergedMap[key].notes ? ", " : "") + item.notes;
          }
        } else {
          mergedMap[key] = {
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
            notes: item.notes || "",
            sources: [item.source],
          };
        }
      });

      belumItems[category] = Object.values(mergedMap).filter(item => item.quantity > 0);
    });

    // Merge duplicate items in SUDAH category
    Object.keys(sudahItems).forEach((category) => {
      const items = sudahItems[category];
      const mergedMap = {};

      items.forEach((item) => {
        const key = `${item.name}|${item.unit}|${item.sudahType}`;
        const qty = item.sudahType === "fromStok" ? (item.sudahQty || item.quantity) : item.quantity;
        
        if (mergedMap[key]) {
          mergedMap[key].quantity += qty;
          mergedMap[key].sources.push(item.source);
          
          // Combine stokDetails if from stock
          if (item.stokDetails) {
            mergedMap[key].stokDetails = [...(mergedMap[key].stokDetails || []), ...item.stokDetails];
          }
          
          if (item.notes && !mergedMap[key].notes.includes(item.notes)) {
            mergedMap[key].notes += (mergedMap[key].notes ? ", " : "") + item.notes;
          }
        } else {
          mergedMap[key] = {
            name: item.name,
            quantity: qty,
            unit: item.unit,
            notes: item.notes || "",
            sources: [item.source],
            sudahType: item.sudahType,
            stokDetails: item.stokDetails || [],
            stokId: item.stokId,
          };
        }
      });

      sudahItems[category] = Object.values(mergedMap);
    });

    // Define category colors and icons
    const categoryConfig = {
      KAIN: {
        color: "#8b5cf6",
        icon: `<img src="assets/images/fabric.png" alt="Kain" style="width: 40px; height: 40px;">`,
        bgColor: "#f3e8ff",
      },
      "KAOS POLOS": {
        color: "#3b82f6",
        icon: `<img src="assets/images/clothes-hanger.png" alt="Kaos Polos" style="width: 40px; height: 40px;">`,
        bgColor: "#dbeafe",
      },
      "TINTA DAN BAHAN": {
        color: "#10b981",
        icon: "🎨",
        bgColor: "#d1fae5",
      },
    };

    // Calculate total items for BELUM
    const totalBelumItems = Object.values(belumItems).reduce((sum, items) => sum + items.length, 0);
    const totalBelumQty = Object.values(belumItems).reduce((sum, items) => 
      sum + items.reduce((s, item) => s + item.quantity, 0), 0);
    
    // Calculate total items for SUDAH
    const totalSudahItems = Object.values(sudahItems).reduce((sum, items) => sum + items.length, 0);
    const totalSudahQty = Object.values(sudahItems).reduce((sum, items) => 
      sum + items.reduce((s, item) => s + item.quantity, 0), 0);

    let html = `
      <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
        <div style="background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);">
          <!-- Modern Header -->
          <div class="modern-page-header">
            <div class="header-left">
              <div class="header-icon" style="background: linear-gradient(135deg, #3b82f6, #2563eb);">
                <img src="assets/images/shopping-cart.gif" alt="Belanja" style="width: 28px; height: 28px;">
              </div>
              <div class="header-info">
                <h2>Daftar Belanja</h2>
                <p class="header-subtitle">${totalBelumItems + totalSudahItems} item total</p>
              </div>
            </div>
          </div>
          
          <!-- Search Bar -->
          <div style="max-width: 500px; margin: 0 auto 24px auto;">
            <input 
              type="text" 
              id="shopping-search-input" 
              placeholder="🔍 Cari nama item..." 
              style="width: 100%; padding: 12px 20px; border: 2px solid #e2e8f0; border-radius: 12px; font-size: 1em; outline: none; transition: all 0.3s; background: #f8fafc;"
              onkeyup="filterShoppingItems(this.value)"
              onfocus="this.style.borderColor='#667eea'; this.style.boxShadow='0 0 0 3px rgba(102, 126, 234, 0.1)'; this.style.background='white'"
              onblur="this.style.borderColor='#e2e8f0'; this.style.boxShadow='none'; this.style.background='#f8fafc'"
            />
          </div>

          <!-- ========== TABEL 1: BELUM DIBELANJAKAN ========== -->
          <div style="margin-bottom: 40px;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding: 16px; background: linear-gradient(135deg, #fef3c7, #fde68a); border-radius: 12px; border-left: 6px solid #f59e0b;">
              <span style="font-size: 2em;">🛒</span>
              <div>
                <h3 style="margin: 0; color: #92400e; font-size: 1.3em; font-weight: 700;">Belum Dibelanjakan</h3>
                <p style="margin: 4px 0 0 0; color: #b45309; font-size: 0.9em;">${totalBelumItems} item • ${Math.round(totalBelumQty)} qty perlu dibeli</p>
              </div>
            </div>
            
            <div id="shopping-belum-categories" style="display: flex; flex-direction: column; gap: 20px;">
    `;

    // Render BELUM items by category
    Object.keys(belumItems).forEach((category) => {
      const items = belumItems[category];
      if (items.length === 0) return;

      const config = categoryConfig[category];
      const totalItems = items.length;
      const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

      html += `
        <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border-left: 6px solid ${
          config.color
        };">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 3px solid ${
            config.bgColor
          };">
            <div style="display: flex; align-items: center; gap: 12px;">
              <span style="display: flex; align-items: center; justify-content: center;">${config.icon}</span>
              <div>
                <h3 style="margin: 0; color: ${
                  config.color
                }; font-size: 1.4em; font-weight: 700;">${category}</h3>
                <p style="margin: 4px 0 0 0; color: #666; font-size: 0.9em;">${totalItems} item unik</p>
              </div>
            </div>
            <div style="background: ${
              config.color
            }; color: white; padding: 8px 16px; border-radius: 10px; font-weight: 700; font-size: 1em; box-shadow: 0 2px 6px rgba(0,0,0,0.15);">
              Total: ${category === 'KAOS POLOS' ? Math.round(totalQty) : totalQty.toFixed(2)}
            </div>
          </div>

          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: ${config.bgColor}; text-align: left;">
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${config.color}; font-weight: 700; width: 50px;">No</th>
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${config.color}; font-weight: 700;">Nama Item</th>
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${config.color}; font-weight: 700; width: 80px;">Jumlah</th>
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${config.color}; font-weight: 700; width: 70px;">Satuan</th>
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${config.color}; font-weight: 700;">Keterangan</th>
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${config.color}; font-weight: 700;">Dari Nota</th>
                  <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${
                    config.color
                  }; color: ${
        config.color
      }; font-weight: 700; text-align: center; width: 180px;">Aksi</th>
                </tr>
              </thead>
              <tbody>
      `;

      items.forEach((item, idx) => {
        // Create source list
        const sourceList = item.sources
          .map(
            (s) =>
              `<div style="font-size: 0.85em; margin-bottom: 2px;">
            📄 ${s.invoice} - ${s.customer}
            ${
              s.dateline
                ? `<span style="color: #e74c3c;">⏰ ${s.dateline}</span>`
                : ""
            }
          </div>`
          )
          .join("");

        // Create unique identifier for this merged item
        const itemId = `belum-${category}-${item.name}-${item.unit}`
          .replace(/\s+/g, "-")
          .replace(/[^\w-]/g, "");

        // Encode sources data
        const sourcesData = encodeURIComponent(JSON.stringify(item.sources));

        html += `
          <tr class="shopping-item-row" data-item-id="${itemId}" data-sources="${sourcesData}" data-item-name="${item.name}" data-item-unit="${item.unit}" data-category="${category}" style="border-bottom: 1px solid #eee; transition: background 0.2s;" onmouseover="this.style.background='${
            config.bgColor
          }'" onmouseout="this.style.background='white'">
            <td style="padding: 12px; font-size: 0.9em; font-weight: 600;">${
              idx + 1
            }</td>
            <td style="padding: 12px; font-size: 0.95em; font-weight: 600; color: #1e293b;">${
              item.name
            }</td>
            <td style="padding: 12px; font-size: 1em; font-weight: 700; color: ${
              config.color
            };">${formatQty(item.quantity, item.unit)}</td>
            <td style="padding: 12px; font-size: 0.9em;">${item.unit}</td>
            <td style="padding: 12px; font-size: 0.9em; color: #666;">${item.notes || "-"}</td>
            <td style="padding: 12px; font-size: 0.85em; color: #666;">
              <div style="max-width: 250px;">
                ${sourceList}
                ${
                  item.sources.length > 1
                    ? `<div style="margin-top: 4px; font-weight: 600; color: ${config.color};">Dari ${item.sources.length} nota</div>`
                    : ""
                }
              </div>
            </td>
            <td style="padding: 12px; text-align: center;">
              <div style="display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap;">
                ${category === "KAOS POLOS" ? `
                  <button class="ambil-stok-btn" 
                    data-item-name="${item.name}" 
                    data-item-unit="${item.unit}" 
                    data-item-category="${category}"
                    data-sources="${sourcesData}"
                    style="background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; box-shadow: 0 2px 4px rgba(139,92,246,0.3); white-space: nowrap;">
                    📦 Ambil Stok
                  </button>
                ` : ''}
                <button class="complete-shopping-btn" 
                  data-item-name="${item.name}" 
                  data-item-unit="${item.unit}" 
                  data-item-category="${category}"
                  data-sources="${sourcesData}"
                  style="background: #10b981; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; box-shadow: 0 2px 4px rgba(16,185,129,0.3); white-space: nowrap;">
                  ✔ Selesai
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      html += `
              </tbody>
            </table>
          </div>
        </div>
      `;
    });

    // Empty state for BELUM if no items
    if (totalBelumItems === 0) {
      html += `
        <div style="text-align: center; padding: 30px; color: #92400e; background: #fef3c7; border-radius: 12px;">
          <p style="margin: 0; font-size: 1em;">✅ Semua item sudah dibelanjakan atau diambil dari stok!</p>
        </div>
      `;
    }

    html += `</div></div>`; // Close BELUM section

    // ========== TABEL 2: SUDAH DIAMBIL/DIBELANJAKAN ==========
    const hasSudahItems = totalSudahItems > 0;
    
    html += `
          <!-- ========== TABEL 2: SUDAH DIAMBIL/DIBELANJAKAN ========== -->
          <div style="margin-top: 40px;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding: 16px; background: linear-gradient(135deg, #d1fae5, #a7f3d0); border-radius: 12px; border-left: 6px solid #10b981;">
              <span style="font-size: 2em;">✅</span>
              <div>
                <h3 style="margin: 0; color: #065f46; font-size: 1.3em; font-weight: 700;">Sudah Diambil / Dibelanjakan</h3>
                <p style="margin: 4px 0 0 0; color: #047857; font-size: 0.9em;">${totalSudahItems} item • ${Math.round(totalSudahQty)} qty sudah terpenuhi</p>
              </div>
            </div>
            
            <div id="shopping-sudah-categories" style="display: flex; flex-direction: column; gap: 20px;">
    `;

    if (hasSudahItems) {
      // Render SUDAH items by category
      Object.keys(sudahItems).forEach((category) => {
        const items = sudahItems[category];
        if (items.length === 0) return;

        const config = categoryConfig[category];
        const totalItems = items.length;
        const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

        html += `
          <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border-left: 6px solid ${config.color};">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 3px solid ${config.bgColor};">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span style="display: flex; align-items: center; justify-content: center;">${config.icon}</span>
                <div>
                  <h3 style="margin: 0; color: ${config.color}; font-size: 1.4em; font-weight: 700;">${category}</h3>
                  <p style="margin: 4px 0 0 0; color: #666; font-size: 0.9em;">${totalItems} item</p>
                </div>
              </div>
              <div style="background: ${config.color}; color: white; padding: 8px 16px; border-radius: 10px; font-weight: 700; font-size: 1em; box-shadow: 0 2px 6px rgba(0,0,0,0.15);">
                Total: ${category === 'KAOS POLOS' ? Math.round(totalQty) : totalQty.toFixed(2)}
              </div>
            </div>

            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background: ${config.bgColor}; text-align: left;">
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700; width: 50px;">No</th>
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700;">Nama Item</th>
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700; width: 80px;">Jumlah</th>
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700; width: 70px;">Satuan</th>
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700;">Sumber</th>
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700;">Dari Nota</th>
                    <th style="padding: 12px; font-size: 0.95em; border-bottom: 2px solid ${config.color}; color: ${config.color}; font-weight: 700; text-align: center; width: 120px;">Aksi</th>
                  </tr>
                </thead>
                <tbody>
        `;

        items.forEach((item, idx) => {
          const sourceList = item.sources
            .map((s) => `<div style="font-size: 0.85em; margin-bottom: 2px;">📄 ${s.invoice} - ${s.customer}</div>`)
            .join("");

          const itemId = `sudah-${category}-${item.name}-${item.unit}-${item.sudahType}`
            .replace(/\s+/g, "-")
            .replace(/[^\w-]/g, "");

          const sourcesData = encodeURIComponent(JSON.stringify(item.sources));
          
          // Badge for source type
          const sourceBadge = item.sudahType === "fromStok" 
            ? `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: #dbeafe; color: #1d4ed8; border-radius: 6px; font-size: 0.85em; font-weight: 600;">📦 Dari Stok</span>`
            : `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: #dcfce7; color: #166534; border-radius: 6px; font-size: 0.85em; font-weight: 600;">🛒 Dibelanjakan</span>`;

          html += `
            <tr class="shopping-sudah-row" data-item-id="${itemId}" data-sources="${sourcesData}" data-item-name="${item.name}" data-item-unit="${item.unit}" data-category="${category}" data-sudah-type="${item.sudahType}" style="border-bottom: 1px solid #eee; transition: background 0.2s;" onmouseover="this.style.background='${config.bgColor}'" onmouseout="this.style.background='white'">
              <td style="padding: 12px; font-size: 0.9em; font-weight: 600;">${idx + 1}</td>
              <td style="padding: 12px; font-size: 0.95em; font-weight: 600; color: #1e293b;">${item.name}</td>
              <td style="padding: 12px; font-size: 1em; font-weight: 700; color: ${config.color};">${formatQty(item.quantity, item.unit)}</td>
              <td style="padding: 12px; font-size: 0.9em;">${item.unit}</td>
              <td style="padding: 12px; font-size: 0.9em;">${sourceBadge}</td>
              <td style="padding: 12px; font-size: 0.85em; color: #666;">
                <div style="max-width: 200px;">
                  ${sourceList}
                  ${item.sources.length > 1 ? `<div style="margin-top: 4px; font-weight: 600; color: ${config.color};">Dari ${item.sources.length} nota</div>` : ""}
                </div>
              </td>
              <td style="padding: 12px; text-align: center;">
                <button class="retur-sudah-btn" 
                  data-item-name="${item.name}" 
                  data-item-unit="${item.unit}" 
                  data-item-category="${category}"
                  data-sudah-type="${item.sudahType}"
                  data-sources="${sourcesData}"
                  style="background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; box-shadow: 0 2px 4px rgba(245,158,11,0.3); white-space: nowrap;">
                  ↩️ Retur
                </button>
              </td>
            </tr>
          `;
        });

        html += `
                </tbody>
              </table>
            </div>
          </div>
        `;
      });
    } else {
      html += `
        <div style="text-align: center; padding: 30px; color: #065f46; background: #d1fae5; border-radius: 12px;">
          <p style="margin: 0; font-size: 1em;">📋 Belum ada item yang diambil atau dibelanjakan.</p>
        </div>
      `;
    }

    html += `</div></div>`; // Close SUDAH section

    html += `
        </div>
      </div>

      <style>
        .complete-shopping-btn:hover {
          background: #059669 !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(16,185,129,0.4) !important;
        }
        .ambil-stok-btn:hover {
          background: linear-gradient(135deg, #7c3aed, #6d28d9) !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(139,92,246,0.5) !important;
        }
        .retur-sudah-btn:hover {
          background: linear-gradient(135deg, #d97706, #b45309) !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(245,158,11,0.5) !important;
        }
      </style>
    `;

    contentDiv.innerHTML = html;

    // Add filter function to global scope - filter both BELUM and SUDAH tables
    window.filterShoppingItems = function(searchTerm) {
      const term = searchTerm.toLowerCase().trim();
      
      // Filter BELUM tables
      contentDiv.querySelectorAll('#shopping-belum-categories table tbody tr').forEach(row => {
        const itemName = row.querySelector('td:nth-child(2)')?.textContent.toLowerCase() || '';
        row.style.display = (term === '' || itemName.includes(term)) ? '' : 'none';
      });
      
      // Filter SUDAH tables
      contentDiv.querySelectorAll('#shopping-sudah-categories table tbody tr').forEach(row => {
        const itemName = row.querySelector('td:nth-child(2)')?.textContent.toLowerCase() || '';
        row.style.display = (term === '' || itemName.includes(term)) ? '' : 'none';
      });
    };

    // Add event listeners for complete buttons (mark as purchased)
    contentDiv.querySelectorAll(".complete-shopping-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const itemName = this.getAttribute("data-item-name");
        const itemUnit = this.getAttribute("data-item-unit");

        const confirmed = await modernConfirm(
          `Tandai <strong>${itemName}</strong> (${itemUnit}) sebagai sudah dibelanjakan?`,
          "Konfirmasi Selesai Belanja",
          "✔ Ya, Selesai",
          "Batal"
        );

        if (confirmed) {
          await markShoppingItemComplete(itemName, itemUnit);
          await renderAllShoppingLists();
        }
      });
    });

    // Add event listeners for ambil stok buttons (KAOS POLOS only)
    contentDiv.querySelectorAll(".ambil-stok-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const itemName = this.getAttribute("data-item-name");
        const sourcesData = this.getAttribute("data-sources");

        try {
          const sources = JSON.parse(decodeURIComponent(sourcesData));
          if (sources.length === 0) return;

          // Show stok picker modal for daftar belanja
          await showStokPickerForShoppingList(itemName, sources);
        } catch (e) {
          console.error("Error parsing sources:", e);
          await modernAlert("Terjadi kesalahan saat memproses data.", "Error", "error");
        }
      });
    });

    // Add event listeners for retur buttons in SUDAH table
    contentDiv.querySelectorAll(".retur-sudah-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const itemName = this.getAttribute("data-item-name");
        const itemUnit = this.getAttribute("data-item-unit");
        const sudahType = this.getAttribute("data-sudah-type");
        const sourcesData = this.getAttribute("data-sources");

        try {
          const sources = JSON.parse(decodeURIComponent(sourcesData));
          if (sources.length === 0) return;

          if (sudahType === "fromStok") {
            // Retur stok - return stock and move back to BELUM
            await returStokFromShoppingList(itemName, itemUnit, sources);
          } else {
            // Retur purchased - just unmark as completed
            await unmarkShoppingItemComplete(itemName, itemUnit, sources);
          }
        } catch (e) {
          console.error("Error retur:", e);
          await modernAlert("Terjadi kesalahan saat meretur item.", "Error", "error");
        }
      });
    });
  }

  // Function to unmark shopping item as complete (return to BELUM)
  async function unmarkShoppingItemComplete(itemName, itemUnit, sources) {
    const confirmed = await modernConfirm(
      `Batalkan pembelian <strong>${itemName}</strong> dan kembalikan ke daftar belum?`,
      "Retur Item Belanja",
      "↩️ Ya, Retur",
      "Batal"
    );

    if (!confirmed) return;

    try {
      const queue = await getAllProductionQueue();

      // Find and update all matching items
      for (const source of sources) {
        const item = queue.find(q => q.key === source.itemKey);
        if (!item || !item.shoppingLists) continue;

        const stageIndex = parseInt(source.stageIndex);
        if (!item.shoppingLists[stageIndex]) continue;

        const shoppingList = item.shoppingLists[stageIndex];
        shoppingList.forEach((shopItem) => {
          if (shopItem.name === itemName && shopItem.unit === itemUnit && shopItem.completed) {
            shopItem.completed = false;
            delete shopItem.completedAt;
          }
        });

        await updateProductionQueueItem(item.key, {
          shoppingLists: item.shoppingLists,
        });
      }

      await modernAlert(
        "✅ Item berhasil dikembalikan ke daftar belum dibelanjakan!",
        "Sukses",
        "success"
      );
      await renderAllShoppingLists();
    } catch (error) {
      await modernAlert(
        "❌ Gagal meretur item: " + error.message,
        "Error",
        "error"
      );
    }
  }

  // Function to delete shopping items from production queue
  async function deleteShoppingItems(itemsToDelete) {
    try {
      const queue = await getAllProductionQueue();
      
      // Group by itemKey for efficient processing
      const itemsByKey = {};
      itemsToDelete.forEach(item => {
        if (!itemsByKey[item.itemKey]) {
          itemsByKey[item.itemKey] = [];
        }
        itemsByKey[item.itemKey].push(item);
      });

      // Update each production queue item
      for (const itemKey of Object.keys(itemsByKey)) {
        const queueItem = queue.find(q => q.key === itemKey);
        if (!queueItem || !queueItem.shoppingLists) continue;

        const itemsForThisQueue = itemsByKey[itemKey];
        
        itemsForThisQueue.forEach(deleteItem => {
          const stageIndex = parseInt(deleteItem.stageIndex);
          if (queueItem.shoppingLists[stageIndex]) {
            // Remove matching items from shopping list
            queueItem.shoppingLists[stageIndex] = queueItem.shoppingLists[stageIndex].filter(
              shopItem => !(shopItem.name === deleteItem.itemName && shopItem.unit === deleteItem.itemUnit)
            );
          }
        });

        await updateProductionQueueItem(itemKey, {
          shoppingLists: queueItem.shoppingLists
        });
      }
    } catch (error) {
      console.error("Error deleting shopping items:", error);
      throw error;
    }
  }

  // Function to mark shopping item as complete
  async function markShoppingItemComplete(itemName, itemUnit) {
    try {
      const queue = await getAllProductionQueue();

      // Find and update all matching items
      for (const item of queue) {
        if (item.status === "completed" || !item.shoppingLists) continue;

        let updated = false;
        Object.keys(item.shoppingLists).forEach((stageIndex) => {
          const shoppingList = item.shoppingLists[stageIndex];
          shoppingList.forEach((shopItem) => {
            if (
              shopItem.name === itemName &&
              shopItem.unit === itemUnit &&
              !shopItem.completed
            ) {
              shopItem.completed = true;
              shopItem.completedAt = new Date().toISOString();
              updated = true;
            }
          });
        });

        if (updated) {
          await updateProductionQueueItem(item.key, {
            shoppingLists: item.shoppingLists,
          });
        }
      }

      await modernAlert(
        "✅ Item berhasil ditandai selesai!",
        "Sukses",
        "success"
      );
    } catch (error) {
      await modernAlert(
        "❌ Gagal menandai item: " + error.message,
        "Error",
        "error"
      );
    }
  }

  // Function to show stok picker for shopping list items
  async function showStokPickerForShoppingList(itemName, sources) {
    const allStok = await getAllStok();
    const stokArray = Object.entries(allStok)
      .map(([id, data]) => ({ id, ...data }))
      .filter(s => s.jumlah > 0)
      .sort((a, b) => {
        if (a.warna !== b.warna) return a.warna.localeCompare(b.warna);
        if (a.jenis !== b.jenis) return a.jenis.localeCompare(b.jenis);
        return a.ukuran.localeCompare(b.ukuran);
      });

    if (stokArray.length === 0) {
      await modernAlert(
        "Tidak ada stok yang tersedia. Tambahkan stok terlebih dahulu di halaman Stok.",
        "Stok Kosong",
        "info"
      );
      return;
    }

    // Create picker modal
    const pickerModal = document.createElement("div");
    pickerModal.id = "stok-picker-shopping-modal";
    pickerModal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100001;
      padding: 20px;
    `;

    pickerModal.innerHTML = `
      <div style="background: white; border-radius: 16px; max-width: 700px; width: 100%; max-height: 80vh; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
        <div style="padding: 16px 20px; border-bottom: 2px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #8b5cf6, #7c3aed);">
          <h3 style="margin: 0; color: white; font-size: 1.2em;">👕 Ambil dari Stok</h3>
          <button id="close-stok-picker-shopping" style="background: rgba(255,255,255,0.2); border: none; cursor: pointer; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center;"><img src="assets/images/delete.png" style="width: 20px; height: 20px; filter: brightness(0) invert(1);" alt="Tutup"></button>
        </div>
        
        <div style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f8fafc;">
          <input type="text" id="stok-picker-shopping-search" placeholder="🔍 Cari warna, ukuran, atau jenis..." style="width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 0.95em; margin-bottom: 10px;">
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
            <select id="stok-picker-filter-jenis" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Jenis</option>
              ${STOK_JENIS.map(j => `<option value="${j}">${j}</option>`).join("")}
            </select>
            <select id="stok-picker-filter-lengan" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Lengan</option>
              ${STOK_LENGAN.map(l => `<option value="${l}">${l}</option>`).join("")}
            </select>
            <select id="stok-picker-filter-gramasi" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Gramasi</option>
              ${STOK_GRAMASI.map(g => `<option value="${g}">${g}</option>`).join("")}
            </select>
            <select id="stok-picker-filter-ukuran" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Ukuran</option>
              ${["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "7XL"].map(u => `<option value="${u}">${u}</option>`).join("")}
            </select>
          </div>
        </div>
        
        <div style="padding: 0; max-height: 350px; overflow-y: auto;">
          <table id="stok-picker-shopping-list" style="width: 100%; border-collapse: collapse; font-size: 0.8em;">
            <thead style="position: sticky; top: 0; background: #f1f5f9; z-index: 1;">
              <tr>
                <th style="padding: 8px 6px; text-align: left; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Warna</th>
                <th style="padding: 8px 4px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Ukuran</th>
                <th style="padding: 8px 4px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Jenis</th>
                <th style="padding: 8px 4px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Stok</th>
                <th style="padding: 8px 6px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Ambil</th>
              </tr>
            </thead>
            <tbody>
            ${stokArray.map((stok, i) => {
              const colorHex = stok.colorHex || getColorHex(stok.warna);
              return `
              <tr class="stok-picker-shopping-item" data-id="${stok.id}" data-warna="${stok.warna}" data-jenis="${stok.jenis}" data-lengan="${stok.lengan || 'Pendek'}" data-ukuran="${stok.ukuran}" data-gramasi="${stok.gramasi}" data-max="${stok.jumlah}"
                  style="background: ${i % 2 === 0 ? '#fff' : '#f8fafc'}; border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 6px;"><span style="display: inline-block; width: 14px; height: 14px; background: ${colorHex}; border-radius: 3px; vertical-align: middle; margin-right: 6px;"></span>${stok.warna}</td>
                <td style="padding: 6px 4px; text-align: center; font-weight: 700;">${stok.ukuran}</td>
                <td style="padding: 6px 4px; text-align: center; color: #64748b; font-size: 0.9em;">${stok.jenis} ${stok.gramasi || '24S'}</td>
                <td style="padding: 6px 4px; text-align: center; color: #10b981; font-weight: 600;">${stok.jumlah}</td>
                <td style="padding: 4px 6px; text-align: center;">
                  <div style="display: flex; align-items: center; justify-content: center; gap: 2px;">
                    <button class="stok-qty-minus" data-id="${stok.id}" style="width: 20px; height: 20px; background: #fee2e2; color: #ef4444; border: none; border-radius: 3px; cursor: pointer; font-weight: 700; font-size: 0.9em;">−</button>
                    <input type="number" class="stok-qty-shopping-input" data-id="${stok.id}" value="0" min="0" max="${stok.jumlah}" style="width: 32px; text-align: center; border: 1px solid #e2e8f0; border-radius: 3px; padding: 2px; font-weight: 600; font-size: 0.85em;">
                    <button class="stok-qty-plus" data-id="${stok.id}" style="width: 20px; height: 20px; background: #d1fae5; color: #10b981; border: none; border-radius: 3px; cursor: pointer; font-weight: 700; font-size: 0.9em;">+</button>
                  </div>
                </td>
              </tr>
            `}).join('')}
            </tbody>
          </table>
        </div>
        
        <div style="padding: 14px 16px; border-top: 2px solid #e2e8f0; background: #f8fafc;">
          <div id="stok-picker-shopping-summary" style="margin-bottom: 10px; padding: 10px; background: #f5f3ff; border-radius: 8px; display: none;">
            <span style="color: #7c3aed; font-weight: 600;" id="stok-picker-shopping-summary-text">0 item dipilih</span>
          </div>
          <div style="display: flex; gap: 10px;">
            <button id="confirm-stok-picker-shopping" style="flex: 1; background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; border: none; padding: 12px; border-radius: 10px; font-size: 0.95em; font-weight: 600; cursor: pointer;">
              ✔ Ambil dari Stok
            </button>
            <button id="cancel-stok-picker-shopping" style="background: #e2e8f0; color: #475569; border: none; padding: 12px 20px; border-radius: 10px; font-size: 0.95em; font-weight: 600; cursor: pointer;">
              Batal
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(pickerModal);

    // Filter function - apply all filters together
    const applyFilters = () => {
      const searchTerm = pickerModal.querySelector("#stok-picker-shopping-search").value.toLowerCase();
      const filterJenis = pickerModal.querySelector("#stok-picker-filter-jenis").value;
      const filterLengan = pickerModal.querySelector("#stok-picker-filter-lengan").value;
      const filterGramasi = pickerModal.querySelector("#stok-picker-filter-gramasi").value;
      const filterUkuran = pickerModal.querySelector("#stok-picker-filter-ukuran").value;
      
      pickerModal.querySelectorAll(".stok-picker-shopping-item").forEach(item => {
        const text = (item.dataset.warna + ' ' + item.dataset.jenis + ' ' + item.dataset.lengan + ' ' + item.dataset.ukuran + ' ' + item.dataset.gramasi).toLowerCase();
        const matchSearch = !searchTerm || text.includes(searchTerm);
        const matchJenis = !filterJenis || item.dataset.jenis === filterJenis;
        const matchLengan = !filterLengan || item.dataset.lengan === filterLengan;
        const matchGramasi = !filterGramasi || item.dataset.gramasi === filterGramasi;
        const matchUkuran = !filterUkuran || item.dataset.ukuran === filterUkuran;
        
        item.style.display = (matchSearch && matchJenis && matchLengan && matchGramasi && matchUkuran) ? '' : 'none';
      });
    };

    // Search filter
    const searchInput = pickerModal.querySelector("#stok-picker-shopping-search");
    searchInput.oninput = applyFilters;
    
    // Dropdown filters
    pickerModal.querySelector("#stok-picker-filter-jenis").onchange = applyFilters;
    pickerModal.querySelector("#stok-picker-filter-lengan").onchange = applyFilters;
    pickerModal.querySelector("#stok-picker-filter-gramasi").onchange = applyFilters;
    pickerModal.querySelector("#stok-picker-filter-ukuran").onchange = applyFilters;

    // Item control handlers
    const updateSummary = () => {
      let totalSelected = 0;
      pickerModal.querySelectorAll(".stok-qty-shopping-input").forEach(input => {
        totalSelected += parseInt(input.value) || 0;
      });
      
      const summary = pickerModal.querySelector("#stok-picker-shopping-summary");
      const summaryText = pickerModal.querySelector("#stok-picker-shopping-summary-text");
      
      if (totalSelected > 0) {
        summary.style.display = 'block';
        summaryText.textContent = `${totalSelected} pcs dipilih`;
      } else {
        summary.style.display = 'none';
      }
    };
    
    const updateCardStyle = (item, value) => {
      if (value > 0) {
        item.style.borderColor = '#8b5cf6';
        item.style.borderWidth = '3px';
        item.style.boxShadow = '0 4px 12px rgba(139,92,246,0.3)';
      } else {
        item.style.borderColor = item.dataset.originalBorder || '#e2e8f0';
        item.style.borderWidth = '2px';
        item.style.boxShadow = 'none';
      }
    };

    pickerModal.querySelectorAll(".stok-picker-shopping-item").forEach(item => {
      const maxQty = parseInt(item.dataset.max);
      const stokId = item.dataset.id;
      const input = item.querySelector(".stok-qty-shopping-input");
      const minusBtn = item.querySelector(".stok-qty-minus");
      const plusBtn = item.querySelector(".stok-qty-plus");
      
      // Store original border color
      item.dataset.originalBorder = item.style.borderColor;

      // Plus button
      plusBtn.onclick = (e) => {
        e.stopPropagation();
        let current = parseInt(input.value) || 0;
        if (current < maxQty) {
          current++;
          input.value = current;
          updateCardStyle(item, current);
          updateSummary();
        }
      };

      // Minus button
      minusBtn.onclick = (e) => {
        e.stopPropagation();
        let current = parseInt(input.value) || 0;
        if (current > 0) {
          current--;
          input.value = current;
          updateCardStyle(item, current);
          updateSummary();
        }
      };
      
      // Input field change
      input.oninput = () => {
        let value = parseInt(input.value) || 0;
        if (value < 0) value = 0;
        if (value > maxQty) value = maxQty;
        input.value = value;
        updateCardStyle(item, value);
        updateSummary();
      };
      
      // Click on card to set max quantity
      item.onclick = (e) => {
        // Don't trigger if clicking on buttons or input
        if (e.target === minusBtn || e.target === plusBtn || e.target === input) {
          return;
        }
        const current = parseInt(input.value) || 0;
        if (current === 0) {
          // Set to max if currently 0
          input.value = maxQty;
        } else {
          // Reset to 0 if already selected
          input.value = 0;
        }
        updateCardStyle(item, parseInt(input.value));
        updateSummary();
      };
    });

    // Close handlers
    const closeModal = () => pickerModal.remove();
    pickerModal.querySelector("#close-stok-picker-shopping").onclick = closeModal;
    pickerModal.querySelector("#cancel-stok-picker-shopping").onclick = closeModal;
    pickerModal.onclick = (e) => {
      if (e.target === pickerModal) closeModal();
    };

    // Confirm handler
    pickerModal.querySelector("#confirm-stok-picker-shopping").onclick = async () => {
      const selectedItems = [];
      pickerModal.querySelectorAll(".stok-qty-shopping-input").forEach(input => {
        const qty = parseInt(input.value) || 0;
        if (qty > 0) {
          const stokId = input.dataset.id;
          const stok = stokArray.find(s => s.id === stokId);
          if (stok) {
            selectedItems.push({
              stokId: stokId,
              warna: stok.warna,
              jenis: stok.jenis,
              lengan: stok.lengan || 'Pendek',
              ukuran: stok.ukuran,
              gramasi: stok.gramasi,
              quantity: qty,
              maxStok: stok.jumlah
            });
          }
        }
      });

      if (selectedItems.length === 0) {
        await modernAlert("Pilih minimal 1 item dari stok.", "Tidak Ada Item Dipilih", "info");
        return;
      }

      // Process stock reduction and update shopping lists
      try {
        const queue = await getAllProductionQueue();
        
        // Update all affected items
        for (const source of sources) {
          const queueItem = queue.find(q => q.key === source.itemKey);
          if (!queueItem || !queueItem.shoppingLists) continue;

          const stageIndex = parseInt(source.stageIndex);
          if (!queueItem.shoppingLists[stageIndex]) continue;

          // Find the shopping item and mark it as taken from stock
          const shoppingList = queueItem.shoppingLists[stageIndex];
          const shopItemIndex = shoppingList.findIndex(
            item => item.name === itemName && item.unit === "Pcs"
          );

          if (shopItemIndex !== -1) {
            const shopItem = shoppingList[shopItemIndex];
            
            // Save original quantity if not yet saved
            if (shopItem.originalQuantity === undefined) {
              shopItem.originalQuantity = shopItem.quantity;
            }
            
            // Calculate total quantity to take
            const totalTaken = selectedItems.reduce((sum, s) => sum + s.quantity, 0);
            
            // Mark as taken from stock
            shopItem.stokTaken = true;
            shopItem.stokQuantity = (shopItem.stokQuantity || 0) + totalTaken;
            shopItem.stokDetails = selectedItems;
          }

          await updateProductionQueueItem(source.itemKey, {
            shoppingLists: queueItem.shoppingLists
          });
        }

        // Reduce stock quantities
        for (const item of selectedItems) {
          const invoiceInfo = {
            invoice: sources.map(s => s.invoice).join(", "),
            customer: sources[0]?.customer || "Daftar Belanja",
            note: "Diambil dari stok untuk produksi"
          };
          
          // Use reduceStokQuantity which updates the stock and saves transaction automatically
          await reduceStokQuantity(item.stokId, item.quantity, invoiceInfo);
        }

        closeModal();
        await modernAlert(
          `✅ ${selectedItems.length} item berhasil diambil dari stok!`,
          "Sukses",
          "success"
        );
        await renderAllShoppingLists();
      } catch (error) {
        await modernAlert(
          "❌ Gagal mengambil stok: " + error.message,
          "Error",
          "error"
        );
      }
    };
  }

  // Function to cancel stock taking from shopping list (return stock)
  async function cancelStokFromShopping(itemName, itemUnit, sources) {
    try {
      const queue = await getAllProductionQueue();
      
      // Collect all stok details that need to be returned
      const stokDetailsToReturn = [];
      
      // Update all affected items
      for (const source of sources) {
        const queueItem = queue.find(q => q.key === source.itemKey);
        if (!queueItem || !queueItem.shoppingLists) continue;

        const stageIndex = parseInt(source.stageIndex);
        if (!queueItem.shoppingLists[stageIndex]) continue;

        // Find the shopping item
        const shoppingList = queueItem.shoppingLists[stageIndex];
        const shopItemIndex = shoppingList.findIndex(
          item => item.name === itemName && item.unit === itemUnit
        );

        if (shopItemIndex !== -1) {
          const shopItem = shoppingList[shopItemIndex];
          
          // Collect stok details for return
          if (shopItem.stokDetails && Array.isArray(shopItem.stokDetails)) {
            stokDetailsToReturn.push(...shopItem.stokDetails);
          }
          
          // Reset stok flags
          shopItem.stokTaken = false;
          shopItem.stokQuantity = 0;
          shopItem.stokDetails = [];
        }

        await updateProductionQueueItem(source.itemKey, {
          shoppingLists: queueItem.shoppingLists
        });
      }

      // Return stock quantities (similar to retur)
      for (const detail of stokDetailsToReturn) {
        const stokId = detail.stokId;
        const quantity = detail.quantity;
        
        // Get fresh stock data for this specific item
        const snapshot = await db.ref(`stokKaos/${stokId}`).once('value');
        const currentStok = snapshot.val();
        const stokExists = !!currentStok;
        
        if (stokExists) {
          // Add quantity back to stock - use updateStokItem to trigger updatedAt
          const currentQty = currentStok.jumlah || 0;
          await updateStokItem(stokId, { jumlah: currentQty + quantity });
        } else {
          // Stock was deleted, get all stocks to find matching one
          const allStok = await getAllStok();
          const matchingStok = Object.entries(allStok).find(([id, s]) => 
            s.warna === detail.warna && 
            s.ukuran === detail.ukuran && 
            s.jenis === detail.jenis && 
            s.gramasi === detail.gramasi &&
            s.lengan === detail.lengan
          );
          
          if (matchingStok) {
            const currentQty = matchingStok[1].jumlah || 0;
            await updateStokItem(matchingStok[0], { jumlah: currentQty + quantity });
          } else {
            // Create new stock entry
            const newStokData = {
              warna: detail.warna,
              ukuran: detail.ukuran,
              jenis: detail.jenis || 'DEWASA',
              gramasi: detail.gramasi || '24S',
              lengan: detail.lengan || 'PENDEK',
              jumlah: quantity
            };
            await saveStokItem(newStokData);
          }
        }
        
        // Find and delete the transaction record if exists
        // Get all transactions and find matching one
        const allTransactions = await getAllStokTransactions();
        
        if (allTransactions && typeof allTransactions === 'object') {
          // Find matching transaction by stokId and details
          for (const [transId, trans] of Object.entries(allTransactions)) {
            if (trans.stokId === stokId &&
                trans.warna === detail.warna && 
                trans.ukuran === detail.ukuran &&
                trans.quantity === quantity &&
                trans.type === "keluar") {
              // Delete this transaction
              await db.ref(`stokTransactions/${transId}`).remove();
              break; // Only delete one matching transaction
            }
          }
        }
      }

      await modernAlert(
        `✅ Pengambilan stok berhasil dibatalkan!<br><small>${stokDetailsToReturn.length} item dikembalikan ke stok.</small>`,
        "Berhasil",
        "success"
      );
    } catch (error) {
      console.error("Error canceling stok:", error);
      await modernAlert(
        "❌ Gagal membatalkan pengambilan stok: " + error.message,
        "Error",
        "error"
      );
    }
  }

  // Function to retur stok from shopping list (same as retur in item terjual)
  async function returStokFromShoppingList(itemName, itemUnit, sources) {
    try {
      const queue = await getAllProductionQueue();
      
      // Collect all stok details and their transactions
      const stokDetailsToReturn = [];
      
      // Find shopping items with their stok details
      for (const source of sources) {
        const queueItem = queue.find(q => q.key === source.itemKey);
        if (!queueItem || !queueItem.shoppingLists) continue;

        const stageIndex = parseInt(source.stageIndex);
        if (!queueItem.shoppingLists[stageIndex]) continue;

        const shoppingList = queueItem.shoppingLists[stageIndex];
        const shopItem = shoppingList.find(
          item => item.name === itemName && item.unit === itemUnit
        );

        if (shopItem && shopItem.stokDetails && Array.isArray(shopItem.stokDetails)) {
          stokDetailsToReturn.push(...shopItem.stokDetails.map(detail => ({
            ...detail,
            itemKey: source.itemKey,
            stageIndex: stageIndex
          })));
        }
      }

      if (stokDetailsToReturn.length === 0) {
        await modernAlert("Tidak ada item stok yang perlu diretur.", "Info", "info");
        return;
      }

      // Show confirmation with all items to retur
      const totalQty = stokDetailsToReturn.reduce((sum, d) => sum + d.quantity, 0);
      const confirmed = await showPopup({
        title: "Retur Item dari Stok?",
        message: `Kembalikan <strong>${totalQty} pcs ${itemName}</strong> ke stok?<br><small>${stokDetailsToReturn.length} item akan diretur dan transaksi akan dihapus.</small>`,
        type: "confirm",
        showCancel: true,
        confirmText: "Ya, Retur",
        cancelText: "Batal"
      });

      if (!confirmed) return;

      // Find and delete all matching transactions, then update stock
      const allTransactionsObj = await getAllStokTransactions();
      const allTransactions = Object.values(allTransactionsObj);
      const transactionsToDelete = [];

      for (const detail of stokDetailsToReturn) {
        // Find matching transaction
        const matchingTrans = allTransactions.find(trans => 
          trans.stokId === detail.stokId &&
          trans.warna === detail.warna &&
          trans.ukuran === detail.ukuran &&
          trans.quantity === detail.quantity &&
          trans.type === 'keluar'
        );

        if (matchingTrans) {
          transactionsToDelete.push(matchingTrans);
          
          // Return stock
          const snapshot = await db.ref(`stokKaos/${detail.stokId}`).once('value');
          const currentStok = snapshot.val();
          if (currentStok) {
            const currentQty = currentStok.jumlah || 0;
            await updateStokItem(detail.stokId, { jumlah: currentQty + detail.quantity });
          }
        }
      }

      // Delete all transactions
      for (const trans of transactionsToDelete) {
        await db.ref(`stokTransactions/${trans.id}`).remove();
      }

      // Update shopping lists - reset stok flags
      for (const source of sources) {
        const queueItem = queue.find(q => q.key === source.itemKey);
        if (!queueItem || !queueItem.shoppingLists) continue;

        const stageIndex = parseInt(source.stageIndex);
        if (!queueItem.shoppingLists[stageIndex]) continue;

        const shoppingList = queueItem.shoppingLists[stageIndex];
        const shopItemIndex = shoppingList.findIndex(
          item => item.name === itemName && item.unit === itemUnit
        );

        if (shopItemIndex !== -1) {
          const shopItem = shoppingList[shopItemIndex];
          
          // Reset all stok-related fields
          shopItem.stokTaken = false;
          shopItem.stokQuantity = 0;
          delete shopItem.stokDetails;
          
          // Restore original quantity
          if (shopItem.originalQuantity !== undefined) {
            shopItem.quantity = shopItem.originalQuantity;
            delete shopItem.originalQuantity;
          }
        }

        await updateProductionQueueItem(source.itemKey, {
          shoppingLists: queueItem.shoppingLists
        });
      }

      await showPopup({
        title: "BERHASIL",
        message: `Item berhasil diretur ke stok (+${totalQty} pcs).<br><small>${transactionsToDelete.length} transaksi dihapus.</small>`,
        type: "success"
      });

      // Refresh both panels
      await renderAllShoppingLists();
      const stokContainer = document.getElementById('stok-container');
      if (stokContainer && stokContainer.style.display === 'block') {
        await renderStokPage(stokContainer);
      }
    } catch (error) {
      console.error("Error retur stok:", error);
      await modernAlert(
        "❌ Gagal meretur item: " + error.message,
        "Error",
        "error"
      );
    }
  }

  // Function to show production workflow modal
  async function showProductionWorkflowModal(item) {
    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modal-body");

    if (!modal || !modalBody) {
      console.error("Modal atau modalBody tidak ditemukan!");
      return;
    }

    console.log("📋 Membuka modal edit progress untuk:", item.invoiceNumber);

    // Ensure completedStages array exists and has correct length
    if (
      !item.completedStages ||
      item.completedStages.length !== item.workflow.length
    ) {
      item.completedStages = item.workflow.map(() => false);
    }

    // If mockup is not in production queue, try to get it from invoice
    if (!item.mockup && item.invoiceNumber) {
      try {
        const inv = await getInvoiceByNumber(item.invoiceNumber);
        if (inv && inv.mockup) {
          item.mockup = inv.mockup;
          // Update the production queue with mockup
          await updateProductionQueueItem(item.key, { mockup: inv.mockup });
        }
      } catch (e) {
        console.log("Could not load mockup from invoice:", e);
      }
    }

    const completedCount = item.completedStages.filter(Boolean).length;
    const progressPercentage = (completedCount / item.workflow.length) * 100;

    let html = `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="margin: 0 0 8px 0; color: slategray; font-size: 1.5em;">📋 Progress Alur Kerja</h2>
          <div style="font-size: 1.1em; font-weight: 600; color: #2c3e50; margin-bottom: 4px;">${
            item.orderCategory
          }</div>
          <div style="font-size: 0.9em; color: #666;">
            <div><strong>No Invoice:</strong> ${item.invoiceNumber}</div>
            <div><strong>Pelanggan:</strong> ${item.customerName}</div>
            ${
              item.items && item.items.length > 0
                ? `<div style="margin-top: 8px; background: #f8f9fa; padding: 8px; border-radius: 4px; text-align: left;">
                     <strong>Items:</strong>
                     <ul style="margin: 4px 0; padding-left: 20px; font-size: 0.9em;">
                       ${[...new Set(item.items.map((itm) => itm.name))]
                         .map((name) => `<li>${name}</li>`)
                         .join("")}
                     </ul>
                   </div>`
                : ""
            }
            ${
              item.dateline
                ? `<div style="color: #e74c3c; margin-top: 4px;">⏰ <strong>Deadline:</strong> ${item.dateline}</div>`
                : ""
            }
          </div>
        </div>
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="font-weight: 600; color: #555; margin-bottom: 8px;">🖼️ Mockup Desain</div>
          ${
            item.mockup
              ? `<img src="${item.mockup}" alt="Mockup" style="max-width: 300px; max-height: 300px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); border: 2px solid #e0e0e0;" />`
              : `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 40px; background: #f8fafc; border-radius: 8px; border: 2px dashed #cbd5e1;">
                   <img src="assets/images/no-image.png" alt="No Mockup" style="width: 40px; height: 40px; opacity: 0.5; object-fit: contain;">
                   <span style="font-size: 0.95em; color: #94a3b8; font-weight: 600;">Tanpa Mockup</span>
                 </div>`
          }
        </div>

        <div style="background: #f8f9fa; border-radius: 8px; padding: 12px; margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="font-weight: 600; color: #555;">Progress:</span>
            <span style="font-weight: 700; color: slategray;">${completedCount}/${
      item.workflow.length
    } Tahap</span>
          </div>
          <div style="background: #e0e0e0; height: 12px; border-radius: 6px; overflow: hidden;">
            <div style="background: #4CAF50; height: 100%; width: ${progressPercentage}%; transition: width 0.3s ease;"></div>
          </div>
        </div>

        <div id="workflow-stages" style="background: white; border-radius: 8px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid slategray;">
            <h3 style="margin: 0; color: slategray; font-size: 1.1em;">Tahapan Produksi</h3>
            <div style="display: flex; gap: 8px;">
              <button id="delete-selected-stages-btn" style="background: #e74c3c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; display: none;">
                🗑️ Hapus yang Dipilih
              </button>
              <button id="add-stage-btn" style="background: #27ae60; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; display: none;">
                ➕ Tambah Tahap
              </button>
              <button id="reorder-mode-btn" style="background: #4a90e2; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s;">
                ⚙️Atur Urutan
              </button>
            </div>
          </div>
          <div id="sortable-stages-container">
    `;

    item.workflow.forEach((stage, index) => {
      const isChecked = item.completedStages[index];
      const checkboxId = `stage-checkbox-${index}`;
      const hasShoppingItems =
        item.shoppingLists &&
        item.shoppingLists[index] &&
        item.shoppingLists[index].length > 0;

      html += `
        <div class="workflow-stage-item" draggable="false" data-stage="${stage}" data-index="${index}" style="display: flex; align-items: center; padding: 12px; margin-bottom: 8px; background: ${
        isChecked ? "#e8f5e9" : "#f8f9fa"
      }; border-radius: 6px; border-left: 4px solid ${
        isChecked ? "#27ae60" : "#cbd5e1"
      }; transition: all 0.2s;">
          <input 
            type="checkbox" 
            class="delete-checkbox"
            data-stage-index="${index}"
            style="width: 18px; height: 18px; cursor: pointer; margin-right: 8px; display: none; accent-color: #e74c3c;"
          />
          <span class="drag-handle" style="color: #94a3b8; margin-right: 8px; font-size: 1.2em; cursor: move; display: none;">☰</span>
          <input 
            type="checkbox" 
            id="${checkboxId}" 
            class="stage-checkbox"
            data-stage-index="${index}"
            ${isChecked ? "checked" : ""}
            style="width: 20px; height: 20px; cursor: pointer; margin-right: 12px;"
          />
          <label for="${checkboxId}" style="flex: 1; cursor: pointer; font-size: 1em; font-weight: ${
        isChecked ? "600" : "500"
      }; color: ${isChecked ? "#27ae60" : "#2c3e50"}; text-decoration: ${
        isChecked ? "line-through" : "none"
      };">
            ${index + 1}. ${stage}
          </label>
          ${
            stage.toUpperCase().includes("SUPPLY BAHAN") ||
            stage.toUpperCase().includes("BELANJA") ||
            stage.toUpperCase().includes("DAFTAR BELANJA")
              ? `<button class="btn-shopping-list" data-stage-index="${index}" style="margin-left: 8px; background: ${
                  hasShoppingItems ? "#27ae60" : "#3b82f6"
                }; color: white; border: none; padding: 4px 12px; border-radius: 4px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: background 0.2s;">${
                  hasShoppingItems ? "✔ " : ""
                }<svg class="cart-mini" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right:6px;"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>Daftar${
                  hasShoppingItems
                    ? " (" + item.shoppingLists[index].length + ")"
                    : ""
                }</button>`
              : ""
          }
          <button class="delete-stage-btn" data-stage-index="${index}" style="margin-left: 8px; background: none; border: none; cursor: pointer; padding: 4px; display: none; opacity: 0.6; transition: opacity 0.2s;" title="Hapus Tahap">
            <img src="assets/images/trash.png" style="width: 18px; height: 18px;" alt="Hapus">
          </button>
          ${
            isChecked
              ? '<span style="color: #27ae60; font-size: 1.2em;">✔</span>'
              : ""
          }
        </div>
      `;
    });

    html += `
          </div>
        </div>

        <div style="display: flex; gap: 12px; margin-top: 20px;">
          <button id="save-workflow-btn" style="flex: 1; background: slategray; color: white; border: none; padding: 12px; border-radius: 6px; font-size: 1em; font-weight: 600; cursor: pointer; transition: background 0.2s;">
            💾 Simpan Progress
          </button>
        </div>
      </div>
      
      <style>
        #save-workflow-btn:hover { background: #5a6c7d; }
        #reorder-mode-btn:hover { background: #357abd; }
        #add-stage-btn:hover { background: #229954; }
        #delete-selected-stages-btn:hover { background: #c0392b; }
        input[type="checkbox"] { accent-color: #27ae60; }
        .workflow-stage-item.dragging { 
          opacity: 0.5; 
          transform: scale(0.98); 
          box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        }
        .workflow-stage-item.drag-over { 
          border-top: 3px solid #4a90e2; 
          margin-top: 8px;
        }
        .workflow-stage-item:hover .drag-handle { 
          opacity: 1; 
          color: #4a90e2;
        }
        .drag-handle { 
          opacity: 0.5;
          transition: all 0.2s;
        }
        .workflow-stage-item[draggable="true"] {
          cursor: grab;
        }
        .workflow-stage-item[draggable="true"]:active {
          cursor: grabbing;
        }
        .delete-stage-btn:hover { opacity: 1 !important; }
      </style>
    `;

    modalBody.innerHTML = html;
    modal.style.display = "flex";
    
    // Show close button for workflow modal
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) closeModalBtn.style.display = "block";

    // Reorder mode toggle
    let isReorderMode = false;
    const reorderBtn = document.getElementById("reorder-mode-btn");
    const deleteSelectedBtn = document.getElementById(
      "delete-selected-stages-btn"
    );
    const stagesContainer = document.getElementById(
      "sortable-stages-container"
    );

    reorderBtn.addEventListener("click", async function () {
      isReorderMode = !isReorderMode;

      if (isReorderMode) {
        // Enable reorder mode
        reorderBtn.textContent = "✅ Selesai Atur";
        reorderBtn.style.background = "#27ae60";

        // Show add stage button and delete button
        addStageBtn.style.display = "inline-block";
        deleteSelectedBtn.style.display = "inline-block";

        // Show drag handles, delete buttons, and delete checkboxes
        document.querySelectorAll(".drag-handle").forEach((handle) => {
          handle.style.display = "inline";
        });
        document.querySelectorAll(".delete-stage-btn").forEach((btn) => {
          btn.style.display = "inline-block";
        });
        document.querySelectorAll(".delete-checkbox").forEach((cb) => {
          cb.style.display = "inline-block";
        });
        document.querySelectorAll(".workflow-stage-item").forEach((item) => {
          item.setAttribute("draggable", "true");
          item.style.cursor = "move";
        });

        // Disable checkboxes during reorder
        document.querySelectorAll(".stage-checkbox").forEach((cb) => {
          cb.disabled = true;
          cb.style.opacity = "0.5";
        });

        // Enable drag and drop
        enableWorkflowDragDrop(stagesContainer, item);
      } else {
        // Disable reorder mode
        reorderBtn.textContent = "⚙️Atur Urutan";
        reorderBtn.style.background = "#4a90e2";

        // Hide add stage button and delete button
        addStageBtn.style.display = "none";
        deleteSelectedBtn.style.display = "none";

        // Hide drag handles, delete buttons, and delete checkboxes
        document.querySelectorAll(".drag-handle").forEach((handle) => {
          handle.style.display = "none";
        });
        document.querySelectorAll(".delete-stage-btn").forEach((btn) => {
          btn.style.display = "none";
        });
        document.querySelectorAll(".delete-checkbox").forEach((cb) => {
          cb.style.display = "none";
          cb.checked = false; // Reset checkboxes
        });
        document.querySelectorAll(".workflow-stage-item").forEach((item) => {
          item.setAttribute("draggable", "false");
          item.style.cursor = "default";
        });

        // Enable checkboxes
        document.querySelectorAll(".stage-checkbox").forEach((cb) => {
          cb.disabled = false;
          cb.style.opacity = "1";
        });

        // Update item workflow based on new order
        const newWorkflow = [];
        const newCompletedStages = [];
        const newShoppingLists = [];

        document
          .querySelectorAll(".workflow-stage-item")
          .forEach((stageItem) => {
            const stageName = stageItem.getAttribute("data-stage");
            const oldIndex = parseInt(stageItem.getAttribute("data-index"));
            newWorkflow.push(stageName);
            newCompletedStages.push(item.completedStages[oldIndex] || false);
            newShoppingLists.push(item.shoppingLists?.[oldIndex] || []);
          });

        item.workflow = newWorkflow;
        item.completedStages = newCompletedStages;
        item.shoppingLists = newShoppingLists;

        // Show loading popup
        showLoading("Menyimpan perubahan urutan tahap...", 30);

        try {
          // Save updated workflow
          setLoadingProgress(50, "Menyimpan ke database...");
          await updateProductionQueueItem(item.key, {
            workflow: item.workflow,
            completedStages: item.completedStages,
            shoppingLists: item.shoppingLists,
          });

          // Sync to share links (so share.html updates in realtime)
          setLoadingProgress(80, "Sinkronisasi...");
          try {
            if (typeof updateInvoiceShares === "function" && item.invoiceNumber) {
              let currentStageForShare = 0;
              for (let i = 0; i < item.completedStages.length; i++) {
                if (item.completedStages[i]) currentStageForShare = i + 1;
              }
              await updateInvoiceShares(item.invoiceNumber, {
                prod: {
                  w: item.workflow,
                  cs: currentStageForShare,
                  notes: item.notes || "",
                },
              });
            }
          } catch (e) {
            console.error("⚠️ Failed to sync workflow reorder to shares:", e);
          }

          setLoadingProgress(100, "Selesai!");
          hideLoading();

          // Show success feedback
          await modernAlert(
            "✅ Urutan tahap berhasil disimpan!",
            "Sukses",
            "success"
          );
        } catch (err) {
          hideLoading();
          await modernAlert("❌ Gagal menyimpan: " + err.message, "Error", "error");
        }

        // Update numbering
        updateWorkflowNumbering(stagesContainer);
      }
    });

    // Add stage button
    const addStageBtn = document.getElementById("add-stage-btn");
    addStageBtn.addEventListener("click", async function () {
      const stageName = prompt("Masukkan nama tahap baru:", "");
      if (stageName && stageName.trim()) {
        // Show loading popup
        showLoading("Menambahkan tahap baru...", 30);

        try {
          // Add to workflow
          item.workflow.push(stageName.trim());
          item.completedStages.push(false);
          if (!item.shoppingLists) item.shoppingLists = [];
          item.shoppingLists.push([]);

          // Save to database
          setLoadingProgress(50, "Menyimpan ke database...");
          await updateProductionQueueItem(item.key, {
            workflow: item.workflow,
            completedStages: item.completedStages,
            shoppingLists: item.shoppingLists,
          });

          // Sync to share links
          setLoadingProgress(80, "Sinkronisasi...");
          try {
            if (typeof updateInvoiceShares === "function" && item.invoiceNumber) {
              let currentStageForShare = 0;
              for (let i = 0; i < item.completedStages.length; i++) {
                if (item.completedStages[i]) currentStageForShare = i + 1;
              }
              await updateInvoiceShares(item.invoiceNumber, {
                prod: {
                  w: item.workflow,
                  cs: currentStageForShare,
                  notes: item.notes || "",
                },
              });
            }
          } catch (e) {
            console.error("⚠️ Failed to sync added stage to shares:", e);
          }

          setLoadingProgress(100, "Selesai!");
          hideLoading();

          // Reload modal
          modal.style.display = "none";
          await showProductionWorkflowModal(item);
        } catch (err) {
          hideLoading();
          await modernAlert("❌ Gagal menambahkan tahap: " + err.message, "Error", "error");
        }
      }
    });

    // Delete selected stages button
    deleteSelectedBtn.addEventListener("click", async function () {
      const checkedBoxes = Array.from(
        document.querySelectorAll(".delete-checkbox:checked")
      );

      if (checkedBoxes.length === 0) {
        await modernAlert(
          "Silakan pilih tahap yang ingin dihapus dengan mencentang checkbox.",
          "Tidak Ada Tahap Dipilih",
          "info"
        );
        return;
      }

      // Get indices to delete (sort descending to delete from end)
      const indicesToDelete = checkedBoxes
        .map((cb) => parseInt(cb.getAttribute("data-stage-index")))
        .sort((a, b) => b - a);

      // Check if trying to delete all stages
      if (indicesToDelete.length >= item.workflow.length) {
        await modernAlert(
          "Tidak dapat menghapus semua tahap. Minimal harus ada 1 tahap produksi.",
          "Gagal Hapus",
          "error"
        );
        return;
      }

      const stageNames = indicesToDelete
        .map((idx) => item.workflow[idx])
        .join(", ");

      const confirmed = await modernConfirm(
        `Apakah Anda yakin ingin menghapus ${indicesToDelete.length} tahap berikut?<br><br><strong>${stageNames}</strong><br><br>⚠️ Data checklist dan shopping list untuk tahap-tahap ini akan ikut terhapus.`,
        "Konfirmasi Hapus Tahap",
        "Ya, Hapus Semua",
        "Batal"
      );

      if (confirmed) {
        // Show loading popup
        showLoading("Menghapus tahap yang dipilih...", 30);

        try {
          // Remove from arrays (from end to start to maintain correct indices)
          indicesToDelete.forEach((idx) => {
            item.workflow.splice(idx, 1);
            item.completedStages.splice(idx, 1);
            if (!item.shoppingLists) {
              item.shoppingLists = item.workflow.map(() => []);
            }
            item.shoppingLists.splice(idx, 1);
          });

          // Save to database
          setLoadingProgress(50, "Menyimpan perubahan...");
          await updateProductionQueueItem(item.key, {
            workflow: item.workflow,
            completedStages: item.completedStages,
            shoppingLists: item.shoppingLists,
          });

          // Sync to share links
          setLoadingProgress(80, "Sinkronisasi...");
          try {
            if (typeof updateInvoiceShares === "function" && item.invoiceNumber) {
              let currentStageForShare = 0;
              for (let i = 0; i < item.completedStages.length; i++) {
                if (item.completedStages[i]) currentStageForShare = i + 1;
              }
              await updateInvoiceShares(item.invoiceNumber, {
                prod: {
                  w: item.workflow,
                  cs: currentStageForShare,
                  notes: item.notes || "",
                },
              });
            }
          } catch (e) {
            console.error("⚠️ Failed to sync deleted stages to shares:", e);
          }

          setLoadingProgress(100, "Selesai!");
          hideLoading();

          // Reload modal
          modal.style.display = "none";
          await showProductionWorkflowModal(item);
        } catch (err) {
          hideLoading();
          await modernAlert("❌ Gagal menghapus tahap: " + err.message, "Error", "error");
        }
      }
    });

    // Delete stage button handlers
    document.querySelectorAll(".delete-stage-btn").forEach((btn) => {
      btn.addEventListener("click", async function (e) {
        e.stopPropagation();
        const stageIndex = parseInt(this.getAttribute("data-stage-index"));
        const stageName = item.workflow[stageIndex];

        const confirmed = await modernConfirm(
          `Apakah Anda yakin ingin menghapus tahap "<strong>${stageName}</strong>"?<br><br>⚠️ Data checklist dan shopping list untuk tahap ini akan ikut terhapus.`,
          "Konfirmasi Hapus Tahap",
          "Ya, Hapus",
          "Batal"
        );

        if (confirmed) {
          // Show loading popup
          showLoading("Menghapus tahap...", 30);

          try {
            // Remove from arrays
            item.workflow.splice(stageIndex, 1);
            item.completedStages.splice(stageIndex, 1);
            if (!item.shoppingLists) {
              item.shoppingLists = item.workflow.map(() => []);
            }
            item.shoppingLists.splice(stageIndex, 1);

            // Save to database
            setLoadingProgress(50, "Menyimpan perubahan...");
            await updateProductionQueueItem(item.key, {
              workflow: item.workflow,
              completedStages: item.completedStages,
              shoppingLists: item.shoppingLists,
            });

            // Sync to share links
            setLoadingProgress(80, "Sinkronisasi...");
            try {
              if (
                typeof updateInvoiceShares === "function" &&
                item.invoiceNumber
              ) {
                let currentStageForShare = 0;
                for (let i = 0; i < item.completedStages.length; i++) {
                  if (item.completedStages[i]) currentStageForShare = i + 1;
                }
                await updateInvoiceShares(item.invoiceNumber, {
                  prod: {
                    w: item.workflow,
                    cs: currentStageForShare,
                    notes: item.notes || "",
                  },
                });
              }
            } catch (e) {
              console.error("⚠️ Failed to sync deleted stage to shares:", e);
            }

            setLoadingProgress(100, "Selesai!");
            hideLoading();

            // Reload modal
            modal.style.display = "none";
            await showProductionWorkflowModal(item);
          } catch (err) {
            hideLoading();
            await modernAlert("❌ Gagal menghapus tahap: " + err.message, "Error", "error");
          }
        }
      });
    });

    // Add event listeners for stage checkboxes (progress)
    const checkboxes = modalBody.querySelectorAll(".stage-checkbox");
    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", async function () {
        const index = parseInt(this.getAttribute("data-stage-index"));
        item.completedStages[index] = this.checked;

        // Update visual feedback
        const parent = this.parentElement;
        if (this.checked) {
          parent.style.background = "#e8f5e9";
          parent.style.borderLeft = "4px solid #27ae60";
          parent.querySelector("label").style.fontWeight = "600";
          parent.querySelector("label").style.color = "#27ae60";
          parent.querySelector("label").style.textDecoration = "line-through";
          if (!parent.querySelector("span")) {
            parent.innerHTML +=
              '<span style="color: #27ae60; font-size: 1.2em;">✔</span>';
          }
        } else {
          parent.style.background = "#f8f9fa";
          parent.style.borderLeft = "4px solid #cbd5e1";
          parent.querySelector("label").style.fontWeight = "500";
          parent.querySelector("label").style.color = "#2c3e50";
          parent.querySelector("label").style.textDecoration = "none";
          const checkmark = parent.querySelector("span");
          if (checkmark) checkmark.remove();
        }

        // Update progress bar
        const completedCount = item.completedStages.filter(Boolean).length;
        const progressPercentage =
          (completedCount / item.workflow.length) * 100;
        const progressBar = document.querySelector(
          'div[style*="background: linear-gradient"]'
        );
        const progressText = document.querySelector(
          'span[style*="font-weight: 700"]'
        );
        if (progressBar) {
          progressBar.style.width = progressPercentage + "%";
        }
        if (progressText) {
          progressText.textContent = `${completedCount}/${item.workflow.length} Tahap`;
        }
      });
    });

    // Shopping list button handlers
    const shoppingListButtons =
      modalBody.querySelectorAll(".btn-shopping-list");
    shoppingListButtons.forEach((btn) => {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const stageIndex = parseInt(this.getAttribute("data-stage-index"));
        showShoppingListModal(item, stageIndex);
      });
    });

    // Drag and drop functions for workflow reordering
    function enableWorkflowDragDrop(container, item) {
      const items = container.querySelectorAll(".workflow-stage-item");
      let draggedItem = null;

      items.forEach((stageItem) => {
        stageItem.addEventListener("dragstart", function (e) {
          draggedItem = this;
          this.classList.add("dragging");
          e.dataTransfer.effectAllowed = "move";
        });

        stageItem.addEventListener("dragend", function () {
          this.classList.remove("dragging");
          draggedItem = null;
          container.querySelectorAll(".workflow-stage-item").forEach((item) => {
            item.classList.remove("drag-over");
          });
          updateWorkflowNumbering(container);
        });

        stageItem.addEventListener("dragover", function (e) {
          e.preventDefault();
          const afterElement = getDragAfterElement(container, e.clientY);
          if (afterElement == null) {
            container.appendChild(draggedItem);
          } else {
            container.insertBefore(draggedItem, afterElement);
          }
        });

        stageItem.addEventListener("dragenter", function (e) {
          e.preventDefault();
          if (this !== draggedItem) {
            this.classList.add("drag-over");
          }
        });

        stageItem.addEventListener("dragleave", function () {
          this.classList.remove("drag-over");
        });
      });
    }

    function getDragAfterElement(container, y) {
      const draggableElements = [
        ...container.querySelectorAll(".workflow-stage-item:not(.dragging)"),
      ];

      return draggableElements.reduce(
        (closest, child) => {
          const box = child.getBoundingClientRect();
          const offset = y - box.top - box.height / 2;

          if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
          } else {
            return closest;
          }
        },
        { offset: Number.NEGATIVE_INFINITY }
      ).element;
    }

    function updateWorkflowNumbering(container) {
      container
        .querySelectorAll(".workflow-stage-item")
        .forEach((stageItem, index) => {
          const label = stageItem.querySelector("label");
          const stageName = stageItem.getAttribute("data-stage");
          // Update data-index to reflect new position
          stageItem.setAttribute("data-index", index);
          // Update numbering in label
          label.innerHTML = label.innerHTML.replace(/^\d+\./, `${index + 1}.`);
          // Update all data-stage-index attributes within this item
          stageItem.querySelectorAll("[data-stage-index]").forEach((el) => {
            el.setAttribute("data-stage-index", index);
          });
          stageItem.setAttribute("data-index", index);
        });
    }

    // Save button
    document
      .getElementById("save-workflow-btn")
      .addEventListener("click", async function () {
        try {
          // Show loading popup
          showLoading("Menyimpan progress...");
          
          // Calculate current stage based on completed stages
          let currentStage = 0;
          for (let i = 0; i < item.completedStages.length; i++) {
            if (item.completedStages[i]) {
              currentStage = i + 1;
            }
          }

          const allCompleted = item.completedStages.every(
            (stage) => stage === true
          );
          const updatePayload = {
            completedStages: item.completedStages,
            currentStage: currentStage,
          };

          if (allCompleted) {
            updatePayload.status = "completed";
            updatePayload.completedAt = new Date().toISOString();
          }

          await updateProductionQueueItem(item.key, updatePayload);

          // Sync to share links (so share.html shows updated stages realtime)
          try {
            if (
              typeof updateInvoiceShares === "function" &&
              item.invoiceNumber
            ) {
              await updateInvoiceShares(item.invoiceNumber, {
                prod: {
                  w: item.workflow,
                  cs: currentStage,
                  notes: item.notes || "",
                },
              });
            }
          } catch (e) {
            console.error("⚠️ Failed to sync saved progress to shares:", e);
          }

          // Hide loading popup
          hideLoading();

          await modernAlert(
            allCompleted
              ? "✅ Semua tahap selesai! Progress berhasil disimpan."
              : "✅ Progress berhasil disimpan!",
            "Sukses",
            "success"
          );
          modal.style.display = "none";
          await renderProductionQueue();
          await updateProductionBadge();
        } catch (error) {
          // Hide loading popup on error
          hideLoading();
          
          await modernAlert(
            "❌ Gagal menyimpan: " + error.message,
            "Error",
            "error"
          );
        }
      });

    // Auto-complete is now handled in checkbox change event
  }

  // Function to show shopping list modal
  function showShoppingListModal(item, stageIndex) {
    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modal-body");
    const stageName = item.workflow[stageIndex];

    // Initialize shopping lists if not exists
    if (!item.shoppingLists) {
      item.shoppingLists = item.workflow.map(() => []);
    }
    if (!item.shoppingLists[stageIndex]) {
      item.shoppingLists[stageIndex] = [];
    }

    let html = `
      <div style="max-width: 700px; margin: 0 auto;">
        <h2 style="margin: 0 0 8px 0; color: slategray; font-size: 1.5em; display: flex; align-items: center; gap: 10px;">
          <svg class="cart-mini" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right:6px;"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>Daftar Belanja
        </h2>
        <p style="margin: 0 0 20px 0; color: #666; font-size: 0.95em;">
          <strong>Tahap:</strong> ${stageName} | <strong>Kategori:</strong> ${item.orderCategory} | <strong>Invoice:</strong> ${item.invoiceNumber}
        </p>

        <div id="shopping-items-container" style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); overflow: hidden;">
          <div style="margin-bottom: 12px; display: flex; gap: 8px; align-items: center;">
            <label style="font-size: 0.9em; color: #64748b; font-weight: 600;">Filter:</label>
            <select id="shopping-filter-category" style="padding: 6px 12px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.9em; background: #f8fafc; cursor: pointer;">
              <option value="">Semua Item</option>
              <option value="KAOS POLOS">Kaos Polos</option>
              <option value="KAIN">Kain</option>
            </select>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 70px 70px 36px; gap: 6px; margin-bottom: 12px; font-weight: 600; color: slategray; font-size: 0.85em; padding-bottom: 10px; padding-left: 2px; padding-right: 2px; border-bottom: 2px solid #e2e8f0; align-items: center;">
            <div>Nama Item</div>
            <div style="text-align: center;">Qty</div>
            <div style="text-align: center;">Satuan</div>
            <div></div>
          </div>
          <div id="shopping-items-list" style="max-height: 350px; overflow-y: auto; overflow-x: hidden; padding-right: 4px;">
    `;

    // Render existing items
    item.shoppingLists[stageIndex].forEach((shopItem, idx) => {
      const isFromStok = shopItem.fromStok || false;
      const stokId = shopItem.stokId || "";
      const stokTaken = shopItem.stokTaken || false;
      const stokQuantity = shopItem.stokQuantity || 0;
      // Calculate remaining quantity (total - taken from stock)
      const remainingQty = shopItem.quantity - stokQuantity;
      const hasStokTaken = stokTaken && stokQuantity > 0;
      html += `
        <div class="shopping-item-row" data-index="${idx}" data-category="${
        shopItem.category || ""
      }" data-from-stok="${stokId}" data-stok-taken="${stokTaken}" data-stok-quantity="${stokQuantity}" data-original-qty="${shopItem.quantity}" style="display: grid; grid-template-columns: 1fr 70px 70px 36px; gap: 6px; margin-bottom: 6px; align-items: center; padding: 4px 2px; box-sizing: border-box; ${isFromStok && stokTaken ? 'background: #f0fdf4; border-radius: 8px;' : ''}">
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <input type="text" value="${
              shopItem.name
            }" class="shop-item-name" style="width: 100%; min-width: 0; padding: 8px 10px; border: 1px solid ${stokTaken ? '#10b981' : '#e2e8f0'}; border-radius: 6px; font-size: 0.9em; ${stokTaken ? 'background: #f0fdf4;' : 'background: #f8fafc;'} box-sizing: border-box;" />
            ${hasStokTaken ? `<span style="font-size: 0.7em; color: #16a34a; padding-left: 4px;">📦 Dari stok: ${stokQuantity}</span>` : ''}
          </div>
          <input type="number" value="${
            hasStokTaken ? remainingQty : shopItem.quantity
          }" class="shop-item-quantity" step="any" min="0" style="width: 100%; min-width: 0; padding: 8px 4px; border: 1px solid ${hasStokTaken ? '#10b981' : '#e2e8f0'}; border-radius: 6px; font-size: 0.85em; text-align: center; ${hasStokTaken ? 'background: #f0fdf4; color: #16a34a; font-weight: 700;' : 'background: #f8fafc;'} box-sizing: border-box;" ${hasStokTaken ? 'title="Sisa yang perlu dibeli (sudah dikurangi stok)"' : ''} />
          <select class="shop-item-unit" style="width: 100%; min-width: 0; padding: 8px 2px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.8em; background: #f8fafc; cursor: pointer; box-sizing: border-box;">
            <option value="Kg" ${shopItem.unit === "Kg" ? "selected" : ""}>Kg</option>
            <option value="Pcs" ${shopItem.unit === "Pcs" ? "selected" : ""}>Pcs</option>
            <option value="Meter" ${shopItem.unit === "Meter" ? "selected" : ""}>Meter</option>
            <option value="Cm" ${shopItem.unit === "Cm" ? "selected" : ""}>Cm</option>
            <option value="Roll" ${shopItem.unit === "Roll" ? "selected" : ""}>Roll</option>
            <option value="Lusin" ${shopItem.unit === "Lusin" ? "selected" : ""}>Lusin</option>
            <option value="Box" ${shopItem.unit === "Box" ? "selected" : ""}>Box</option>
            <option value="Liter" ${shopItem.unit === "Liter" ? "selected" : ""}>Liter</option>
          </select>
          <button class="remove-shop-item-btn" data-index="${idx}" style="width: 36px; height: 36px; min-width: 36px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      `;
    });

    html += `
          </div>
          ${
              (item.orderCategory === "KAOS POLOS" ||
                item.orderCategory === "KAOS CUSTOM") &&
              (stageName === "SUPPLY BAHAN" ||
                stageName === "DAFTAR BELANJA" ||
                stageName === "BELANJA")
                ? `
          <div style="display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap;">
            <button id="import-from-invoice-btn" style="flex: 1; min-width: 140px; background: #10b981; color: white; border: none; padding: 12px 16px; border-radius: 8px; font-size: 0.95em; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 6px;">
              📋 Ambil data dari Nota
            </button>
          </div>
            `
                : ""
            }
        </div>

        <div style="display: flex; gap: 12px; margin-top: 16px;">
          <button id="save-shopping-list-btn" style="flex: 1; background: slategray; color: white; border: none; padding: 14px; border-radius: 6px; font-size: 1em; font-weight: 600; cursor: pointer; transition: background 0.2s;">
            💾 Update Daftar Belanja
          </button>
          <button id="cancel-shopping-list-btn" style="flex: 1; background: #95a5a6; color: white; border: none; padding: 14px; border-radius: 6px; font-size: 1em; font-weight: 600; cursor: pointer; transition: background 0.2s;">
            ❌ Batal
          </button>
        </div>
      </div>

      <style>
        #import-from-invoice-btn:hover { background: #059669; transform: translateY(-1px); }
        #save-shopping-list-btn:hover { background: #5a6c7d; transform: translateY(-1px); }
        #cancel-shopping-list-btn:hover { background: #7f8c8d; }
        .remove-shop-item-btn:hover { background: #c0392b; }
        .shopping-item-row input:focus, .shopping-item-row select:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,0.2); }
      </style>
    `;

    modalBody.innerHTML = html;
    modal.style.display = "flex";
    
    // Show close button for this modal
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) closeModalBtn.style.display = "block";

    // Filter category change handler
    const filterSelect = document.getElementById("shopping-filter-category");
    if (filterSelect) {
      filterSelect.addEventListener("change", function() {
        const selectedCategory = this.value;
        const allRows = document.querySelectorAll(".shopping-item-row");
        allRows.forEach(row => {
          const rowCategory = row.getAttribute("data-category") || "";
          if (!selectedCategory || rowCategory === selectedCategory) {
            row.style.display = "grid";
          } else {
            row.style.display = "none";
          }
        });
      });
    }

    // Import from invoice button (for KAOS POLOS)
    const importBtn = document.getElementById("import-from-invoice-btn");
    if (importBtn) {
      importBtn.addEventListener("click", async function () {
        const listContainer = document.getElementById("shopping-items-list");

        // Check if there are items from the invoice
        if (!item.items || item.items.length === 0) {
          modernAlert(
            "Tidak ada item yang ditemukan di nota invoice ini.",
            "Informasi",
            "info"
          );
          return;
        }

        // If KAOS CUSTOM, show options for KAOS POLOS or KAIN
        let itemType = "KAOS POLOS"; // default for KAOS POLOS
        if (item.orderCategory === "KAOS CUSTOM") {
          const choice = await modernConfirm(
            "Pilih jenis item yang akan ditambahkan ke daftar belanja:",
            "Pilih Jenis Item",
            "🧵 KAIN",
            "👕 KAOS POLOS"
          );
          itemType = choice ? "KAIN" : "KAOS POLOS";
        }

        // Clear existing items first (optional)
        const shouldClear = await modernConfirm(
          "Apakah Anda ingin menghapus item yang sudah ada dan menggantinya dengan item dari nota?",
          "Hapus Item yang Ada?",
          "Ya, Hapus & Ganti",
          "Tidak, Tambahkan Saja"
        );
        if (shouldClear) {
          listContainer.innerHTML = "";
        }

        // Get the current number of items
        let currentIndex = listContainer.children.length;

        // Add items from invoice based on selected type
        item.items.forEach((invoiceItem) => {
          let itemName, itemQty, itemUnit;

          if (itemType === "KAIN") {
            // For KAIN: only use name without size (size not needed for fabric)
            itemName = `KAIN ${invoiceItem.name}`;
            // Calculate total meters needed based on qty (each item needs fabric)
            itemQty = invoiceItem.qty || 1;
            itemUnit = "Kg"; // Default unit for fabric (weight-based)
          } else {
            // For KAOS POLOS: use original format with size
            itemName = invoiceItem.size
              ? `${invoiceItem.name} (${invoiceItem.size})`
              : invoiceItem.name;
            itemQty = invoiceItem.qty || 1;
            itemUnit = invoiceItem.unit || "Pcs";
          }

          const newRow = document.createElement("div");
          newRow.className = "shopping-item-row";
          newRow.setAttribute("data-index", currentIndex);
          newRow.setAttribute("data-category", itemType); // Store category
          newRow.setAttribute("data-from-stok", "");
          newRow.setAttribute("data-stok-taken", "false");
          newRow.style.cssText =
            "display: grid; grid-template-columns: 1fr 70px 70px 36px; gap: 6px; margin-bottom: 6px; align-items: center; padding: 4px 2px; box-sizing: border-box;";
          newRow.innerHTML = `
            <input type="text" value="${itemName}" class="shop-item-name" placeholder="Nama item" style="width: 100%; min-width: 0; padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.9em; background: #f8fafc; box-sizing: border-box;" />
            <input type="number" value="${itemQty}" class="shop-item-quantity" step="any" min="0" style="width: 100%; min-width: 0; padding: 8px 4px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.85em; text-align: center; background: #f8fafc; box-sizing: border-box;" />
            <select class="shop-item-unit" style="width: 100%; min-width: 0; padding: 8px 2px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.8em; background: #f8fafc; cursor: pointer; box-sizing: border-box;">
              <option value="Kg"${itemUnit === "Kg" ? " selected" : ""}>Kg</option>
              <option value="Pcs"${itemUnit === "Pcs" ? " selected" : ""}>Pcs</option>
              <option value="Meter"${itemUnit === "Meter" ? " selected" : ""}>Meter</option>
              <option value="Cm"${itemUnit === "Cm" ? " selected" : ""}>Cm</option>
              <option value="Roll"${itemUnit === "Roll" ? " selected" : ""}>Roll</option>
              <option value="Lusin"${itemUnit === "Lusin" ? " selected" : ""}>Lusin</option>
              <option value="Box"${itemUnit === "Box" ? " selected" : ""}>Box</option>
              <option value="Liter"${itemUnit === "Liter" ? " selected" : ""}>Liter</option>
            </select>
            <button class="remove-shop-item-btn" data-index="${currentIndex}" style="width: 36px; height: 36px; min-width: 36px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          `;

          listContainer.appendChild(newRow);

          // Add remove handler for new button
          newRow
            .querySelector(".remove-shop-item-btn")
            .addEventListener("click", function () {
              newRow.remove();
            });

          currentIndex++;
        });

        // Show success message
        modernAlert(
          `✅ Berhasil mengambil ${item.items.length} item dari nota!`,
          "Sukses",
          "success"
        );
      });
    }

    // Remove item buttons
    document.querySelectorAll(".remove-shop-item-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        this.closest(".shopping-item-row").remove();
      });
    });

    // Function to show stok picker for a specific row (kept for reference but not used)
    async function showRowStokPicker(row, item, stageIndex) {
      const allStok = await getAllStok();
      const stokArray = Object.entries(allStok)
        .map(([id, data]) => ({ id, ...data }))
        .filter(s => s.jumlah > 0)
        .sort((a, b) => {
          if (a.warna !== b.warna) return a.warna.localeCompare(b.warna);
          if (a.jenis !== b.jenis) return a.jenis.localeCompare(b.jenis);
          return a.ukuran.localeCompare(b.ukuran);
        });

      if (stokArray.length === 0) {
        await modernAlert(
          "Tidak ada stok yang tersedia. Tambahkan stok terlebih dahulu di halaman Stok.",
          "Stok Kosong",
          "info"
        );
        return;
      }

      // Get current quantity from the row
      const currentQty = parseInt(row.querySelector(".shop-item-quantity").value) || 1;

      // Create picker modal for single row
      const pickerModal = document.createElement("div");
      pickerModal.id = "row-stok-picker-modal";
      pickerModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100002;
        padding: 20px;
      `;

      pickerModal.innerHTML = `
        <div style="background: white; border-radius: 16px; max-width: 600px; width: 100%; max-height: 70vh; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
          <div style="padding: 16px 20px; border-bottom: 2px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #10b981, #059669);">
            <h3 style="margin: 0; color: white; font-size: 1.2em;">👕 Ambil dari Stok</h3>
            <button id="close-row-stok-picker" style="background: rgba(255,255,255,0.2); border: none; cursor: pointer; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center;"><img src="assets/images/delete.png" style="width: 20px; height: 20px; filter: brightness(0) invert(1);" alt="Tutup"></button>
          </div>
          
          <div style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f0fdf4;">
            <p style="margin: 0; color: #166534; font-size: 0.9em;">
              <strong>📊 Jumlah yang dibutuhkan:</strong> ${currentQty} pcs<br>
              <span style="font-size: 0.85em; color: #22c55e;">Pilih stok yang akan diambil. Stok akan berkurang saat disimpan.</span>
            </p>
          </div>
          
          <div style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f8fafc;">
            <input type="text" id="row-stok-picker-search" placeholder="🔍 Cari warna, ukuran, atau jenis..." style="width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 0.95em;">
          </div>
          
          <div style="padding: 12px; max-height: 300px; overflow-y: auto;">
            <div id="row-stok-picker-list" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px;">
              ${stokArray.map(stok => {
                const colorHex = stok.colorHex || getColorHex(stok.warna);
                const isLightColor = isColorLight(colorHex);
                const displayName = `${stok.warna} - ${stok.gramasi || '24S'}`;
                return `
                <div class="row-stok-picker-item" data-id="${stok.id}" data-max="${stok.jumlah}"
                     style="background: linear-gradient(145deg, ${colorHex}22, ${colorHex}44); border: 2px solid ${colorHex}44; border-radius: 12px; padding: 0; cursor: pointer; transition: all 0.15s; overflow: hidden;">
                  <!-- Color Header -->
                  <div style="background: ${colorHex}; padding: 10px 12px;">
                    <div style="color: ${isLightColor ? '#1e293b' : '#ffffff'}; font-weight: 700; font-size: 0.85em; text-transform: uppercase;">
                      ${displayName}
                    </div>
                  </div>
                  <!-- Size Badge -->
                  <div style="display: flex; justify-content: center; margin: -10px auto 0; position: relative; z-index: 2;">
                    <div style="background: white; color: #1e293b; font-size: 1.2em; font-weight: 900; padding: 6px 16px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); border: 2px solid ${colorHex};">
                      ${stok.ukuran}
                    </div>
                  </div>
                  <!-- Info Section -->
                  <div style="padding: 10px 12px;">
                    <div style="display: flex; justify-content: center; gap: 3px; flex-wrap: wrap; margin-bottom: 8px; font-size: 0.6em;">
                      <span style="background: rgba(0,0,0,0.06); color: #475569; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${stok.jenis}</span>
                      <span style="background: rgba(0,0,0,0.06); color: #475569; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${stok.lengan || 'Pendek'}</span>
                    </div>
                    <div style="text-align: center;">
                      <span style="color: #10b981; font-weight: 800; font-size: 1.1em;">Stok: ${stok.jumlah}</span>
                    </div>
                  </div>
                </div>
              `}).join('')}
            </div>
          </div>
          
          <div style="padding: 14px 16px; border-top: 2px solid #e2e8f0; background: #f8fafc;">
            <button id="cancel-row-stok-picker" style="width: 100%; background: #e2e8f0; color: #475569; border: none; padding: 12px; border-radius: 10px; font-size: 0.95em; font-weight: 600; cursor: pointer;">
              Batal
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(pickerModal);

      // Search filter
      document.getElementById("row-stok-picker-search").oninput = function() {
        const term = this.value.toLowerCase();
        document.querySelectorAll(".row-stok-picker-item").forEach(item => {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(term) ? "" : "none";
        });
      };

      // Close handlers
      const closePickerModal = () => pickerModal.remove();
      document.getElementById("close-row-stok-picker").onclick = closePickerModal;
      document.getElementById("cancel-row-stok-picker").onclick = closePickerModal;
      pickerModal.addEventListener("click", (e) => {
        if (e.target === pickerModal) closePickerModal();
      });

      // Click on item to select
      document.querySelectorAll(".row-stok-picker-item").forEach(itemEl => {
        itemEl.addEventListener("click", async function() {
          const stokId = this.getAttribute("data-id");
          const maxQty = parseInt(this.getAttribute("data-max"));
          const stok = stokArray.find(s => s.id === stokId);
          
          if (!stok) return;

          // Check if quantity available
          if (currentQty > maxQty) {
            const confirm = await modernConfirm(
              `Stok tersedia hanya ${maxQty} pcs, tapi yang dibutuhkan ${currentQty} pcs. Tetap ambil ${maxQty} pcs?`,
              "Stok Tidak Cukup",
              "Ya, Ambil " + maxQty,
              "Batal"
            );
            if (!confirm) return;
          }
          
          // Calculate how many to take from stock
          const takenQty = Math.min(currentQty, maxQty);

          // Mark as taken from stok with quantity info
          row.setAttribute("data-from-stok", stokId);
          row.setAttribute("data-stok-taken", "true");
          row.setAttribute("data-stok-quantity", takenQty);
          row.setAttribute("data-category", "KAOS POLOS");
          row.style.background = "#f0fdf4";
          row.style.borderRadius = "8px";
          
          // Update visual indicators
          row.querySelector(".shop-item-name").style.border = "1px solid #10b981";
          row.querySelector(".shop-item-name").style.background = "#f0fdf4";
          
          // Update button appearance
          const stokBtn = row.querySelector(".pick-from-stok-btn");
          stokBtn.innerHTML = `✔ ${takenQty} Diambil`;
          stokBtn.style.background = "#10b981";
          stokBtn.title = `${takenQty} pcs diambil dari stok`;

          closePickerModal();
          await modernAlert(
            `✅ Item akan diambil dari stok "${stok.warna} ${stok.ukuran}". Stok akan berkurang saat daftar disimpan.`,
            "Berhasil",
            "success"
          );
        });
      });
    }

    // Save button
    document
      .getElementById("save-shopping-list-btn")
      .addEventListener("click", async function () {
        try {
          // Collect all shopping items from the form (specifically from modal container)
          const rows = document.querySelectorAll("#shopping-items-list .shopping-item-row");
          const shoppingItems = [];
          const stokToReduce = []; // Track items to reduce from stock

          rows.forEach((row) => {
            const nameInput = row.querySelector(".shop-item-name");
            const quantityInput = row.querySelector(".shop-item-quantity");
            const unitSelect = row.querySelector(".shop-item-unit");
            
            // Skip if inputs not found (defensive check)
            if (!nameInput || !quantityInput || !unitSelect) {
              console.warn("Skipping row - missing inputs");
              return;
            }
            
            const name = nameInput.value.trim();
            const quantity = parseFloat(quantityInput.value);
            const unit = unitSelect.value;
            const category = row.getAttribute("data-category") || "";
            const stokId = row.getAttribute("data-from-stok") || "";
            const stokTaken = row.getAttribute("data-stok-taken") === "true";
            const stokQuantity = parseFloat(row.getAttribute("data-stok-quantity")) || 0;

            if (name && quantity > 0) {
              const shopItem = { 
                name, 
                quantity, 
                unit, 
                category,
                stokId: stokId,
                stokTaken: stokTaken,
                stokQuantity: stokQuantity,
                fromStok: !!stokId
              };
              shoppingItems.push(shopItem);

              // If newly marked as taken from stok (and not already processed)
              if (stokId && stokTaken && stokQuantity > 0) {
                // Check if this exact stok was already reduced in a previous save
                const existingItem = item.shoppingLists && item.shoppingLists[stageIndex] 
                  ? item.shoppingLists[stageIndex].find(
                      si => si.stokId === stokId && si.stokTaken === true && si.name === name
                    )
                  : null;
                
                // Calculate how much was already reduced before
                const previouslyReduced = existingItem ? (existingItem.stokQuantity || 0) : 0;
                const newlyTaken = stokQuantity - previouslyReduced;
                
                // Only reduce the difference (newly taken amount)
                if (newlyTaken > 0) {
                  console.log("Adding to stokToReduce:", { stokId, quantity: newlyTaken, name });
                  stokToReduce.push({ stokId, quantity: newlyTaken });
                } else {
                  console.log("No new stock to reduce for:", name);
                }
              }
            }
          });

          // Reduce stock quantities for newly taken items
          if (stokToReduce.length > 0) {
            const confirmReduce = await modernConfirm(
              `Akan mengambil ${stokToReduce.length} item dari stok. Stok akan berkurang secara otomatis. Lanjutkan?`,
              "Konfirmasi Ambil dari Stok",
              "Ya, Simpan & Kurangi Stok",
              "Batal"
            );
            
            if (!confirmReduce) {
              return; // Cancel save
            }

            // Invoice info for transaction history
            const invoiceInfo = {
              invoice: item.invoiceNumber || "",
              customer: item.customerName || "",
              note: `Produksi: ${item.orderCategory || ""}`
            };

            for (const reduceItem of stokToReduce) {
              const success = await reduceStokQuantity(reduceItem.stokId, reduceItem.quantity, invoiceInfo);
              if (!success) {
                await modernAlert(
                  `⚠️ Gagal mengurangi stok untuk beberapa item. Stok mungkin tidak mencukupi.`,
                  "Peringatan",
                  "warning"
                );
              }
            }
          }

          // Update item's shopping list
          if (!item.shoppingLists) {
            item.shoppingLists = item.workflow.map(() => []);
          }
          item.shoppingLists[stageIndex] = shoppingItems;

          // Check if ALL items are fully taken from stock
          // If so, mark the entire production card as completed
          const allItemsFromStok = shoppingItems.length > 0 && shoppingItems.every(
            shopItem => shopItem.stokTaken && shopItem.stokQuantity >= shopItem.quantity
          );

          showLoading("Menyimpan daftar belanja...");
          
          // Prepare update payload
          const updatePayload = {
            shoppingLists: item.shoppingLists,
          };

          // If all items are from stock, mark all stages as completed
          if (allItemsFromStok) {
            console.log("🎉 Semua item dari stok - tandai card selesai");
            const allCompletedStages = item.workflow.map(() => true);
            updatePayload.completedStages = allCompletedStages;
            updatePayload.currentStage = item.workflow.length;
            updatePayload.status = "completed";
            updatePayload.completedAt = new Date().toISOString();
            
            // Update local item object as well
            item.completedStages = allCompletedStages;
            item.currentStage = item.workflow.length;
            item.status = "completed";
          }

          // Save to Firebase
          await updateProductionQueueItem(item.key, updatePayload);
          
          // Sync to share links if completed
          if (allItemsFromStok) {
            try {
              if (typeof updateInvoiceShares === "function" && item.invoiceNumber) {
                await updateInvoiceShares(item.invoiceNumber, {
                  prod: {
                    w: item.workflow,
                    cs: item.workflow.length,
                    notes: item.notes || "",
                  },
                });
              }
            } catch (e) {
              console.error("⚠️ Failed to sync completed progress to shares:", e);
            }
          }
          
          hideLoading();

          let successMessage = "✅ Daftar belanja berhasil disimpan!";
          if (stokToReduce.length > 0) {
            successMessage += ` ${stokToReduce.length} item telah diambil dari stok.`;
          }
          if (allItemsFromStok) {
            successMessage += " 🎉 Semua item dari stok - card ditandai selesai!";
          }
          
          await modernAlert(successMessage, "Sukses", "success");
          modal.style.display = "none";

          // Reopen workflow modal or render queue if completed
          if (allItemsFromStok) {
            await renderProductionQueue();
            await updateProductionBadge();
          } else {
            showProductionWorkflowModal(item);
          }
        } catch (error) {
          hideLoading();
          await modernAlert(
            "❌ Gagal menyimpan: " + error.message,
            "Error",
            "error"
          );
        }
      });

    // Cancel button
    document
      .getElementById("cancel-shopping-list-btn")
      .addEventListener("click", function () {
        modal.style.display = "none";
        showProductionWorkflowModal(item);
      });
  }

  // Function to cancel row stok taking (return stock)
  async function cancelRowStokTaking(row, rowIndex, item, stageIndex) {
    try {
      const shopItem = item.shoppingLists[stageIndex][rowIndex];
      if (!shopItem || !shopItem.stokDetails || shopItem.stokDetails.length === 0) {
        await modernAlert("Tidak ada data stok untuk dibatalkan.", "Info", "info");
        return;
      }

      // Return stock quantities
      for (const detail of shopItem.stokDetails) {
        const stokId = detail.stokId;
        const quantity = detail.quantity;
        
        // Get fresh stock data for this specific item
        const snapshot = await db.ref(`stokKaos/${stokId}`).once('value');
        const currentStok = snapshot.val();
        const stokExists = !!currentStok;
        
        if (stokExists) {
          // Add quantity back to stock
          const currentQty = currentStok.jumlah || 0;
          await updateStokItem(stokId, { jumlah: currentQty + quantity });
        } else {
          // Stock was deleted, get all stocks to find matching one
          const allStok = await getAllStok();
          const matchingStok = Object.entries(allStok).find(([id, s]) => 
            s.warna === detail.warna && 
            s.ukuran === detail.ukuran && 
            s.jenis === detail.jenis && 
            s.gramasi === detail.gramasi &&
            s.lengan === detail.lengan
          );
          
          if (matchingStok) {
            const currentQty = matchingStok[1].jumlah || 0;
            await updateStokItem(matchingStok[0], { jumlah: currentQty + quantity });
          } else {
            // Create new stock entry
            const newStokData = {
              warna: detail.warna,
              ukuran: detail.ukuran,
              jenis: detail.jenis || 'DEWASA',
              gramasi: detail.gramasi || '24S',
              lengan: detail.lengan || 'PENDEK',
              jumlah: quantity
            };
            await saveStokItem(newStokData);
          }
        }
        
        // Delete transaction record
        const allTransactions = await getAllStokTransactions();
        
        if (allTransactions && typeof allTransactions === 'object') {
          for (const [transId, trans] of Object.entries(allTransactions)) {
            if (trans.stokId === stokId &&
                trans.warna === detail.warna && 
                trans.ukuran === detail.ukuran &&
                trans.quantity === quantity &&
                trans.type === "keluar") {
              await db.ref(`stokTransactions/${transId}`).remove();
              break;
            }
          }
        }
      }

      // Reset row stok status
      shopItem.stokTaken = false;
      shopItem.stokQuantity = 0;
      shopItem.stokDetails = [];

      // Update in database
      await updateProductionQueueItem(item.key, {
        shoppingLists: item.shoppingLists
      });

      // Update UI
      const pickBtn = row.querySelector(".pick-from-stok-btn");
      if (pickBtn) {
        pickBtn.setAttribute("data-stok-taken", "false");
        pickBtn.style.background = "#8b5cf6";
        pickBtn.innerHTML = "📦 Ambil";
        pickBtn.title = "Ambil dari stok";
      }

      // Update row styling
      row.style.background = "";
      const nameInput = row.querySelector(".shop-item-name");
      const qtyInput = row.querySelector(".shop-item-quantity");
      if (nameInput) {
        nameInput.style.border = "1px solid #e2e8f0";
        nameInput.style.background = "#f8fafc";
      }
      if (qtyInput) {
        qtyInput.style.border = "1px solid #e2e8f0";
        qtyInput.style.background = "#f8fafc";
        qtyInput.style.color = "";
        qtyInput.style.fontWeight = "";
        qtyInput.value = shopItem.quantity;
      }

      // Remove stok info label if exists
      const stokLabel = row.querySelector("span[style*='color: #16a34a']");
      if (stokLabel) {
        stokLabel.remove();
      }

      await modernAlert(
        "✅ Pengambilan stok berhasil dibatalkan!",
        "Berhasil",
        "success"
      );
    } catch (error) {
      console.error("Error canceling row stok:", error);
      await modernAlert(
        "❌ Gagal membatalkan: " + error.message,
        "Error",
        "error"
      );
    }
  }

  // Function to show stok picker modal for shopping list
  async function showStokPickerModal(item, stageIndex) {
    // Get all available stok
    const allStok = await getAllStok();
    const stokArray = Object.entries(allStok)
      .map(([id, data]) => ({ id, ...data }))
      .filter(s => s.jumlah > 0) // Only show available items
      .sort((a, b) => {
        // Sort by warna, then jenis, then ukuran
        if (a.warna !== b.warna) return a.warna.localeCompare(b.warna);
        if (a.jenis !== b.jenis) return a.jenis.localeCompare(b.jenis);
        return a.ukuran.localeCompare(b.ukuran);
      });

    if (stokArray.length === 0) {
      await modernAlert(
        "Tidak ada stok yang tersedia. Tambahkan stok terlebih dahulu di halaman Stok.",
        "Stok Kosong",
        "info"
      );
      return;
    }

    // Create picker modal
    const pickerModal = document.createElement("div");
    pickerModal.id = "stok-picker-modal";
    pickerModal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100001;
      padding: 20px;
    `;

    pickerModal.innerHTML = `
      <div style="background: white; border-radius: 16px; max-width: 700px; width: 100%; max-height: 80vh; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
        <div style="padding: 16px 20px; border-bottom: 2px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #8b5cf6, #7c3aed);">
          <h3 style="margin: 0; color: white; font-size: 1.2em;">👕 Pilih dari Stok</h3>
          <button id="close-stok-picker" style="background: rgba(255,255,255,0.2); border: none; cursor: pointer; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center;"><img src="assets/images/delete.png" style="width: 20px; height: 20px; filter: brightness(0) invert(1);" alt="Tutup"></button>
        </div>
        
        <div style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f8fafc;">
          <input type="text" id="stok-picker-search" placeholder="🔍 Cari warna, ukuran, atau jenis..." style="width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 0.95em; margin-bottom: 10px;">
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;">
            <select id="stok-picker-filter-jenis2" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Jenis</option>
              <option value="DEWASA">DEWASA</option>
              <option value="ANAK">ANAK</option>
              <option value="RAGLAN">RAGLAN</option>
            </select>
            <select id="stok-picker-filter-lengan2" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Lengan</option>
              <option value="PENDEK">PENDEK</option>
              <option value="PANJANG">PANJANG</option>
            </select>
            <select id="stok-picker-filter-gramasi2" style="padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.85em; cursor: pointer;">
              <option value="">Semua Gramasi</option>
              <option value="20S">20S</option>
              <option value="24S">24S</option>
              <option value="30S">30S</option>
            </select>
          </div>
        </div>
        
        <div style="padding: 12px; max-height: 350px; overflow-y: auto;">
          <p style="margin: 0 0 12px 4px; font-size: 0.85em; color: #64748b;">Klik item untuk menambah jumlah, klik lagi untuk mengurangi.</p>
          <div id="stok-picker-list" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px;">
            ${stokArray.map(stok => {
              const colorHex = stok.colorHex || getColorHex(stok.warna);
              const isLightColor = isColorLight(colorHex);
              const displayName = `${stok.warna} - ${stok.gramasi || '24S'}`;
              return `
              <div class="stok-picker-item" data-id="${stok.id}" data-warna="${stok.warna}" data-jenis="${stok.jenis}" data-lengan="${stok.lengan || 'PENDEK'}" data-gramasi="${stok.gramasi || '24S'}" data-ukuran="${stok.ukuran}" data-max="${stok.jumlah}"
                   style="background: linear-gradient(145deg, ${colorHex}22, ${colorHex}44); border: 2px solid ${colorHex}44; border-radius: 12px; padding: 0; cursor: pointer; transition: all 0.15s; position: relative; overflow: hidden;">
                <div class="stok-picker-selected-qty" style="display: none; position: absolute; top: -8px; right: -8px; background: #8b5cf6; color: white; width: 26px; height: 26px; border-radius: 50%; font-weight: 700; font-size: 0.85em; display: none; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(139,92,246,0.5); z-index: 3;">0</div>
                <!-- Color Header -->
                <div style="background: ${colorHex}; padding: 10px 12px;">
                  <div style="color: ${isLightColor ? '#1e293b' : '#ffffff'}; font-weight: 700; font-size: 0.85em; text-transform: uppercase;">
                    ${displayName}
                  </div>
                </div>
                <!-- Size Badge -->
                <div style="display: flex; justify-content: center; margin: -10px auto 0; position: relative; z-index: 2;">
                  <div style="background: white; color: #1e293b; font-size: 1.2em; font-weight: 900; padding: 6px 16px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); border: 2px solid ${colorHex};">
                    ${stok.ukuran}
                  </div>
                </div>
                <!-- Info Section -->
                <div style="padding: 10px 12px;">
                  <div style="display: flex; justify-content: center; gap: 3px; flex-wrap: wrap; margin-bottom: 8px; font-size: 0.6em;">
                    <span style="background: rgba(0,0,0,0.06); color: #475569; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${stok.jenis}</span>
                    <span style="background: rgba(0,0,0,0.06); color: #475569; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${stok.lengan || 'Pendek'}</span>
                  </div>
                  <div style="text-align: center;">
                    <span style="color: #10b981; font-weight: 800; font-size: 1.1em;">Stok: ${stok.jumlah}</span>
                  </div>
                </div>
                <input type="hidden" class="stok-qty-input" data-id="${stok.id}" data-max="${stok.jumlah}" value="0">
              </div>
            `}).join('')}
          </div>
        </div>
        
        <div style="padding: 14px 16px; border-top: 2px solid #e2e8f0; background: #f8fafc;">
          <div id="stok-picker-summary" style="margin-bottom: 10px; padding: 10px; background: #f5f3ff; border-radius: 8px; display: none;">
            <span style="color: #7c3aed; font-weight: 600;" id="stok-picker-summary-text">0 item dipilih</span>
          </div>
          <div style="display: flex; gap: 10px;">
            <button id="confirm-stok-picker" style="flex: 1; background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; border: none; padding: 12px; border-radius: 10px; font-size: 0.95em; font-weight: 600; cursor: pointer;">
              ✔ Tambahkan ke Daftar
            </button>
            <button id="cancel-stok-picker" style="background: #e2e8f0; color: #475569; border: none; padding: 12px 20px; border-radius: 10px; font-size: 0.95em; font-weight: 600; cursor: pointer;">
              Batal
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(pickerModal);

    // Filter function - apply all filters together
    const applyPickerFilters = () => {
      const searchTerm = document.getElementById("stok-picker-search").value.toLowerCase();
      const filterJenis = document.getElementById("stok-picker-filter-jenis2").value;
      const filterLengan = document.getElementById("stok-picker-filter-lengan2").value;
      const filterGramasi = document.getElementById("stok-picker-filter-gramasi2").value;
      
      document.querySelectorAll(".stok-picker-item").forEach(item => {
        const text = (item.dataset.warna + ' ' + item.dataset.jenis + ' ' + item.dataset.lengan + ' ' + item.dataset.ukuran + ' ' + item.dataset.gramasi).toLowerCase();
        const matchSearch = !searchTerm || text.includes(searchTerm);
        const matchJenis = !filterJenis || item.dataset.jenis === filterJenis;
        const matchLengan = !filterLengan || item.dataset.lengan === filterLengan;
        const matchGramasi = !filterGramasi || item.dataset.gramasi === filterGramasi;
        
        item.style.display = (matchSearch && matchJenis && matchLengan && matchGramasi) ? '' : 'none';
      });
    };

    document.getElementById("stok-picker-search").oninput = applyPickerFilters;
    document.getElementById("stok-picker-filter-jenis2").onchange = applyPickerFilters;
    document.getElementById("stok-picker-filter-lengan2").onchange = applyPickerFilters;
    document.getElementById("stok-picker-filter-gramasi2").onchange = applyPickerFilters;

    // Function to update summary
    const updatePickerSummary = () => {
      let totalItems = 0;
      let totalQty = 0;
      document.querySelectorAll(".stok-qty-input").forEach(input => {
        const qty = parseInt(input.value) || 0;
        if (qty > 0) {
          totalItems++;
          totalQty += qty;
        }
      });
      
      const summaryEl = document.getElementById("stok-picker-summary");
      const summaryTextEl = document.getElementById("stok-picker-summary-text");
      if (totalItems > 0) {
        summaryEl.style.display = "block";
        summaryTextEl.textContent = `${totalItems} jenis dipilih (${totalQty} pcs)`;
      } else {
        summaryEl.style.display = "none";
      }
    };

    // Click on item to increment/toggle quantity
    document.querySelectorAll(".stok-picker-item").forEach(item => {
      item.addEventListener("click", function(e) {
        const input = this.querySelector(".stok-qty-input");
        const max = parseInt(input.getAttribute("data-max"));
        const current = parseInt(input.value) || 0;
        const qtyBadge = this.querySelector(".stok-picker-selected-qty");
        
        // Toggle: if already selected, deselect. If not, set to 1
        if (current > 0) {
          input.value = 0;
          this.style.borderColor = "#e2e8f0";
          this.style.background = "white";
          qtyBadge.style.display = "none";
        } else {
          input.value = 1;
          this.style.borderColor = "#8b5cf6";
          this.style.background = "#f5f3ff";
          qtyBadge.style.display = "flex";
          qtyBadge.textContent = "1";
        }
        
        updatePickerSummary();
      });

      // Right-click or long-press to add more
      item.addEventListener("contextmenu", function(e) {
        e.preventDefault();
        const input = this.querySelector(".stok-qty-input");
        const max = parseInt(input.getAttribute("data-max"));
        const current = parseInt(input.value) || 0;
        const qtyBadge = this.querySelector(".stok-picker-selected-qty");
        
        if (current < max) {
          input.value = current + 1;
          this.style.borderColor = "#8b5cf6";
          this.style.background = "#f5f3ff";
          qtyBadge.style.display = "flex";
          qtyBadge.textContent = input.value;
          updatePickerSummary();
        }
      });
    });

    // Close handlers
    const closePickerModal = () => {
      pickerModal.remove();
    };

    document.getElementById("close-stok-picker").onclick = closePickerModal;
    document.getElementById("cancel-stok-picker").onclick = closePickerModal;
    pickerModal.addEventListener("click", (e) => {
      if (e.target === pickerModal) closePickerModal();
    });

    // Confirm handler
    document.getElementById("confirm-stok-picker").addEventListener("click", async function() {
      const selectedItems = [];
      
      document.querySelectorAll(".stok-qty-input").forEach(input => {
        const qty = parseInt(input.value) || 0;
        if (qty > 0) {
          const stokId = input.getAttribute("data-id");
          const stok = stokArray.find(s => s.id === stokId);
          if (stok) {
            selectedItems.push({
              stokId: stokId,
              name: `${stok.warna} ${stok.jenis} ${stok.lengan || 'Pendek'} ${stok.ukuran} (${stok.gramasi})`,
              quantity: qty,
              unit: "Pcs",
              category: "KAOS POLOS",
              fromStok: true
            });
          }
        }
      });

      if (selectedItems.length === 0) {
        await modernAlert("Pilih minimal 1 item dari stok.", "Tidak Ada Item Dipilih", "info");
        return;
      }

      // Add items to shopping list form
      const listContainer = document.getElementById("shopping-items-list");
      let currentIndex = listContainer.children.length;

      selectedItems.forEach(selectedItem => {
        const newRow = document.createElement("div");
        newRow.className = "shopping-item-row";
        newRow.setAttribute("data-index", currentIndex);
        newRow.setAttribute("data-category", "KAOS POLOS");
        newRow.setAttribute("data-from-stok", selectedItem.stokId);
        newRow.setAttribute("data-stok-taken", "true");
        newRow.setAttribute("data-stok-quantity", selectedItem.quantity);
        newRow.style.cssText = "display: grid; grid-template-columns: 1fr 70px 70px 90px 36px; gap: 6px; margin-bottom: 6px; align-items: center; background: #f0fdf4; border-radius: 8px; padding: 4px 2px; box-sizing: border-box;";
        newRow.innerHTML = `
          <input type="text" value="${selectedItem.name}" class="shop-item-name" style="width: 100%; min-width: 0; padding: 8px 10px; border: 1px solid #10b981; border-radius: 6px; font-size: 0.9em; background: #f0fdf4; box-sizing: border-box;" />
          <input type="number" value="${selectedItem.quantity}" class="shop-item-quantity" step="any" min="0" style="width: 100%; min-width: 0; padding: 8px 4px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.85em; text-align: center; background: #f8fafc; box-sizing: border-box;" />
          <select class="shop-item-unit" style="width: 100%; min-width: 0; padding: 8px 2px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.8em; background: #f8fafc; cursor: pointer; box-sizing: border-box;">
            <option value="Pcs" selected>Pcs</option>
            <option value="Kg">Kg</option>
            <option value="Meter">Meter</option>
            <option value="Lusin">Lusin</option>
          </select>
          <button class="pick-from-stok-btn" data-index="${currentIndex}" style="width: 100%; min-width: 0; background: #10b981; color: white; border: none; padding: 8px 4px; border-radius: 6px; cursor: pointer; font-size: 0.7em; font-weight: 600; white-space: nowrap; overflow: hidden; box-sizing: border-box;" title="Sudah diambil dari stok">
            ✔
          </button>
          <button class="remove-shop-item-btn" data-index="${currentIndex}" style="width: 36px; height: 36px; min-width: 36px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <img src="assets/images/trash.png" style="width: 14px; height: 14px; filter: brightness(0) invert(1);" alt="Hapus">
          </button>
        `;

        listContainer.appendChild(newRow);

        // Add pick from stok handler (to change selection)
        newRow.querySelector(".pick-from-stok-btn").addEventListener("click", function() {
          showRowStokPicker(newRow, item, stageIndex);
        });

        newRow.querySelector(".remove-shop-item-btn").addEventListener("click", function() {
          newRow.remove();
        });

        currentIndex++;
      });

      closePickerModal();
      await modernAlert(`✅ Berhasil menambahkan ${selectedItems.length} item dari stok! Stok akan berkurang saat daftar disimpan.`, "Sukses", "success");
    });
  }

  // Function to render production queue
  async function renderProductionQueue() {
    const queueList = document.getElementById("production-queue-list");
    if (!queueList) return;

    const queue = await getAllProductionQueue();

    if (queue.length === 0) {
      queueList.style.display = "flex";
      queueList.style.justifyContent = "center";
      queueList.style.alignItems = "center";
      queueList.style.minHeight = "60vh";
      queueList.innerHTML = `
        <div style="
          background: #f8fafc;
          border-radius: 16px;
          padding: 30px 35px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          max-width: 380px;
          width: 100%;
          border: 2px dashed #cbd5e1;
          text-align: center;
        ">
          <div style="
            font-size: 3.5em;
            margin-bottom: 15px;
            animation: bounce 2s ease-in-out infinite;
          ">📋</div>
          <h2 style="
            font-size: 1.4em;
            color: #334155;
            margin: 0 0 10px 0;
            font-weight: 700;
          ">Belum Ada Antrian Produksi</h2>
          <p style="
            font-size: 0.95em;
            color: #64748b;
            margin: 0;
            line-height: 1.5;
          ">Buat nota pemasukan untuk menambah antrian produksi</p>
        </div>
        <style>
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-15px); }
          }
        </style>
      `;
      return;
    }

    // Reset grid display when there are items
    queueList.style.display = "block";

    // Filter hanya yang in-progress
    const activeQueue = queue.filter((item) => item.status !== "completed");

    // Group by stage
    const stageGroups = {};

    activeQueue.forEach((item) => {
      const currentStageName = item.workflow[item.currentStage] || "SELESAI";
      if (!stageGroups[currentStageName]) {
        stageGroups[currentStageName] = [];
      }
      stageGroups[currentStageName].push(item);
    });

    // Default stage order
    const defaultStageOrder = [
      "DESAIN",
      "SUPPLY BAHAN",
      "POTONG",
      "CETAK & AFDRUK",
      "CETAK DTF",
      "JAHIT",
      "SABLON/PRESS",
      "PACKING",
    ];

    // Load saved column order from localStorage
    let stageOrder = Object.keys(stageGroups);
    try {
      const savedOrder = localStorage.getItem("stageColumnOrder");
      if (savedOrder) {
        const parsedOrder = JSON.parse(savedOrder);
        const normalizedOrder = parsedOrder.map((s) =>
          normalizeSupplyStageName(s)
        );
        // Filter to only include stages that exist in current groups
        const validOrder = normalizedOrder.filter(
          (stage) => stageGroups[stage]
        );
        // Add any new stages that aren't in saved order
        const newStages = stageOrder.filter(
          (stage) => !validOrder.includes(stage)
        );
        stageOrder = [...validOrder, ...newStages];
      } else {
        // Use default order if no saved order exists
        const orderedStages = defaultStageOrder.filter(
          (stage) => stageGroups[stage]
        );
        const remainingStages = stageOrder.filter(
          (stage) => !defaultStageOrder.includes(stage)
        );
        stageOrder = [...orderedStages, ...remainingStages];
      }
    } catch (e) {
      console.log("Gagal memuat urutan kolom");
      // Fallback to default order on error
      const orderedStages = defaultStageOrder.filter(
        (stage) => stageGroups[stage]
      );
      const remainingStages = stageOrder.filter(
        (stage) => !defaultStageOrder.includes(stage)
      );
      stageOrder = [...orderedStages, ...remainingStages];
    }

    // Stage color mapping
    const stageColors = [
      { bg: "#E3F2FD", border: "#2196F3", badge: "#1976D2" },
      { bg: "#F3E5F5", border: "#9C27B0", badge: "#7B1FA2" },
      { bg: "#FFF3E0", border: "#FF9800", badge: "#F57C00" },
      { bg: "#E8F5E9", border: "#4CAF50", badge: "#388E3C" },
      { bg: "#FCE4EC", border: "#E91E63", badge: "#C2185B" },
      { bg: "#E0F2F1", border: "#009688", badge: "#00796B" },
      { bg: "#FFF9C4", border: "#FFC107", badge: "#FFA000" },
      { bg: "#F1F8E9", border: "#8BC34A", badge: "#689F38" },
    ];

    // Function to get icon based on stage name
    function getStageIcon(stageName) {
      const name = stageName.toUpperCase();
      if (name.includes("DESAIN")) return "🖱️";
      if (
        name.includes("SUPPLY") ||
        name.includes("BAHAN") ||
        name.includes("BELANJA")
      )
        return "🛒";
      if (name.includes("POTONG")) return "✂️";
      if (name.includes("CETAK") && name.includes("AFDRUK")) return "🖨️";
      if (name.includes("CETAK") && name.includes("DTF")) return "🖨️";
      if (name.includes("JAHIT")) return "🧵";
      if (name.includes("SABLON") || name.includes("PRESS")) return "🎨";
      if (name.includes("PACKING")) return "📦";
      if (name.includes("SELESAI")) return "✅";
      return "📋"; // default icon
    }

    // Count total items
    const totalProductionItems = Object.values(stageGroups).reduce((sum, items) => sum + items.length, 0);

    // Render grouped by stage
    let html = `
      <div style="max-width: 100%; margin: 0 auto; padding: 0;">
        <div style="background: white; border-radius: 0 0 24px 24px; padding: 0; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
          <!-- Modern Header -->
          <div class="modern-page-header" style="margin: 0; border-radius: 0;">
            <div class="header-left">
              <div class="header-icon" style="background: linear-gradient(135deg, #667eea, #764ba2);">
                <img src="assets/images/chart.gif" alt="Produksi" style="width: 32px; height: 32px;">
              </div>
              <div class="header-info">
                <h2>Manajemen Produksi</h2>
                <p class="header-subtitle">${totalProductionItems} pesanan • ${stageOrder.length} tahap produksi</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="stage-columns-container" style="display: flex; gap: 24px; overflow-x: auto; overflow-y: hidden; padding: 20px 30px 40px 30px; min-height: 600px; cursor: grab; user-select: none; -webkit-overflow-scrolling: touch; scroll-behavior: smooth;">
    `;

    // Use stageOrder instead of Object.keys
    stageOrder.forEach((stageName, index) => {
      const items = stageGroups[stageName];
      const color = stageColors[index % stageColors.length];
      const stageIcon = getStageIcon(stageName);

      html += `
        <div class="stage-column" data-stage-name="${stageName}" draggable="false" style="background: ${color.bg}; border-top: 6px solid ${color.badge};">
          <div class="stage-header" style="cursor: grab;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.6em;">${stageIcon}</span>
              <h3 style="color: ${color.badge};">${stageName}</h3>
            </div>
            <span style="background: ${color.badge}; color: white; border-radius: 12px; padding: 4px 12px; font-size: 0.85em; font-weight: 800; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">${items.length}</span>
          </div>
          <div class="stage-cards-scroll" style="display: flex; flex-direction: column; gap: 16px; max-height: calc(100vh - 250px); overflow-y: auto; padding: 4px; cursor: grab; user-select: none; scrollbar-width: none; -ms-overflow-style: none;">
      `;

      items.forEach((item) => {
        // Create items list if exists - show unique names only
        let itemsList = "";
        if (item.items && item.items.length > 0) {
          const uniqueNames = [...new Set(item.items.map((itm) => itm.name))];
          itemsList = uniqueNames.join(", ");
        }

        // Progress percentage
        const completedCount = item.completedStages
          ? item.completedStages.filter(Boolean).length
          : 0;
        const progressPercentage =
          (completedCount / item.workflow.length) * 100;
        
        // Deadline warning badge
        const daysLeft = getDaysUntilDeadline(item.dateline);
        const deadlineWarning = getDeadlineWarning(daysLeft);
        const deadlineWarningHtml = deadlineWarning 
          ? `<div class="card-deadline-warning" style="background: ${deadlineWarning.color}; color: white; padding: 4px 10px; border-radius: 8px; font-size: 0.75em; font-weight: 700; text-align: center; margin-bottom: 8px; animation: ${daysLeft <= 1 ? 'blink 1s infinite' : 'none'};">
               ${deadlineWarning.icon} ${deadlineWarning.text}
             </div>`
          : '';

        html += `
          <div class="stage-task-card" data-key="${item.key || ""}" data-stage="${stageName}" draggable="true" style="border-left: 6px solid ${deadlineWarning && daysLeft <= 2 ? deadlineWarning.color : color.badge};">
            <div class="card-actions">
              <button class="card-action-btn edit edit-invoice-btn" data-invoice="${item.invoiceNumber || ""}" title="Edit Nota">
                <img src="assets/images/pen.png" style="width: 16px; height: 16px;" alt="Edit">
              </button>
              <button class="card-action-btn delete delete-production-btn" data-key="${item.key || ""}" title="Hapus">
                <img src="assets/images/trash.png" style="width: 16px; height: 16px;" alt="Hapus">
              </button>
            </div>
            
            ${deadlineWarningHtml}

            <span class="card-category-badge">${item.orderCategory || "Umum"}</span>
            
            <div class="card-mockup-container">
              ${
                item.mockup
                  ? `<img src="${item.mockup}" alt="Mockup">`
                  : `<div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
                       <img src="assets/images/no-image.png" alt="No Mockup" style="width: 60px; height: 60px; opacity: 0.5; object-fit: contain;">
                       <span style="font-size: 0.85em; color: #94a3b8; font-weight: 600;">Tanpa Mockup</span>
                     </div>`
              }
            </div>

            <div class="card-info-row">
              <strong>📄 No:</strong> <span>${item.invoiceNumber || "-"}</span>
            </div>
            <div class="card-info-row">
              <strong>👤 Pel:</strong> <span>${item.customerName || "-"}</span>
            </div>

            ${
              item.dateline
                ? `
              <div class="card-dateline">
                <span>⏰</span> <span>${item.dateline}</span>
              </div>
            `
                : ""
            }

            <div class="card-progress-container">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span style="font-size: 0.75em; color: #64748b; font-weight: 700; text-transform: uppercase;">Progress</span>
                <span style="font-size: 0.8em; color: ${color.badge}; font-weight: 800;">${completedCount}/${item.workflow.length}</span>
              </div>
              <div class="card-progress-bar">
                <div class="card-progress-fill" style="background: ${color.badge}; width: ${progressPercentage}%;"></div>
              </div>
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += "</div>";
    html += `
      <style>
        @keyframes slideDown {
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .stage-task-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .stage-task-card:hover {
          transform: translateY(-6px) scale(1.02);
          box-shadow: 0 8px 24px rgba(0,0,0,0.2) !important;
        }
        .delete-production-btn:hover {
          opacity: 1 !important;
          transform: scale(1.15);
          background: #fca5a5 !important;
          border-color: #f87171 !important;
        }
        .delete-production-btn {
          z-index: 10;
          position: relative;
          min-width: 36px;
          min-height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .completed-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .completed-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.18) !important;
        }
        /* Modern scrollbar for stage columns */
        #stage-columns-container::-webkit-scrollbar {
          height: 14px;
          background: rgba(255, 255, 255, 0.1);
        }
        #stage-columns-container::-webkit-scrollbar-track {
          background: rgba(71, 85, 105, 0.05);
          border-radius: 10px;
          margin: 0 20px;
        }
        #stage-columns-container::-webkit-scrollbar-thumb {
          background: rgba(71, 85, 105, 0.4);
          border-radius: 10px;
          border: 2px solid rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        #stage-columns-container::-webkit-scrollbar-thumb:hover {
          background: rgba(71, 85, 105, 0.6);
          box-shadow: 0 0 12px rgba(71, 85, 105, 0.2);
          border-color: rgba(255, 255, 255, 0.3);
        }
        #stage-columns-container::-webkit-scrollbar-thumb:active {
          background: rgba(71, 85, 105, 0.8);
        }
        /* Hide scrollbar for stage cards */
        .stage-cards-scroll::-webkit-scrollbar {
          display: none;
        }
        #stage-columns-container:active,
        .stage-cards-scroll:active {
          cursor: grabbing;
        }
        /* Smooth scrolling */
        #stage-columns-container,
        .stage-cards-scroll {
          scroll-behavior: smooth;
        }
        /* Drag and drop styles */
        .stage-task-card.dragging {
          opacity: 0.5;
          transform: scale(0.95);
          cursor: grabbing !important;
        }
        .stage-task-card.drag-over {
          border-top: 3px solid #667eea;
          margin-top: 10px;
        }
        .stage-task-card {
          user-select: none;
        }
        /* Stage column drag styles */
        .stage-column.dragging-column {
          opacity: 0.4;
          transform: scale(0.98);
        }
        .stage-column.column-drag-over {
          border-left: 4px solid #667eea;
          margin-left: 10px;
        }
        .stage-header:active {
          cursor: grabbing !important;
        }
        /* Stage column drag styles */
        .stage-column.dragging-column {
          opacity: 0.4;
          transform: scale(0.98);
        }
        .stage-column.column-drag-over {
          border-left: 4px solid #667eea;
          margin-left: 10px;
        }
        .stage-header:active {
          cursor: grabbing !important;
        }
      </style>
    `;

    // Add completed section at bottom
    const completedQueue = queue.filter((item) => item.status === "completed");
    if (completedQueue.length > 0) {
      html += `
        <div style="margin: 30px 20px 20px 20px; padding: 24px; background: #d4edda; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 2px solid #28a745;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
            <span style="font-size: 2em;">✅</span>
            <h3 style="margin: 0; color: #155724; font-size: 1.4em; font-weight: 700;">Pesanan Selesai</h3>
            <span style="background: #28a745; color: white; border-radius: 22px; padding: 6px 16px; font-size: 0.95em; font-weight: 700; margin-left: auto; box-shadow: 0 2px 8px rgba(40,167,69,0.3);">${completedQueue.length}</span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px;">
      `;

      completedQueue.forEach((item) => {
        let itemsList = "";
        if (item.items && item.items.length > 0) {
          const uniqueNames = [...new Set(item.items.map((itm) => itm.name))];
          itemsList = uniqueNames.join(", ");
        }

        html += `
          <div class="completed-card" style="background: white; border-radius: 14px; padding: 18px; box-shadow: 0 3px 12px rgba(0,0,0,0.12); border-left: 5px solid #28a745; position: relative; transition: all 0.3s;">
            <div style="font-weight: 700; color: #155724; margin-bottom: 14px; font-size: 1.1em;">${
              item.orderCategory
            }</div>
            <div style="width: 100%; height: 200px; border-radius: 12px; overflow: hidden; box-shadow: 0 6px 16px rgba(0,0,0,0.15); background: #f1f5f9; margin-bottom: 14px;">
              ${
                item.mockup
                  ? `<img src="${item.mockup}" alt="Mockup" style="width: 100%; height: 100%; object-fit: cover;">`
                  : `<div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 1em; color: #94a3b8; text-align: center;">
                       <span style="font-size: 2.2em; margin-bottom: 10px;">�️</span>
                       <span style="font-weight: 600; font-size: 1.1em;">Tanpa Mockup</span>
                     </div>`
              }
            </div>
            <div style="font-size: 0.9em; color: #1e293b; margin-bottom: 6px; font-weight: 600;">
              <strong style="color: #64748b;">📄</strong> ${item.invoiceNumber}
            </div>
            <div style="font-size: 0.9em; color: #1e293b; margin-bottom: 12px; font-weight: 600;">
              <strong style="color: #64748b;">👤</strong> ${item.customerName}
            </div>
            <button class="delete-production-btn" data-key="${
              item.key
            }" style="margin-top: 10px; background: #dc3545; color: white; border: none; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; box-shadow: 0 2px 6px rgba(220,53,69,0.3);">🗑️ Hapus</button>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    }

    queueList.innerHTML = html;

    // Update production badge
    await updateProductionBadge();

    // Production share handlers removed as per user request
    // Only delete button remains on production cards

    // Add delete handlers
    queueList.querySelectorAll(".delete-production-btn").forEach((btn) => {
      btn.addEventListener("click", async function (e) {
        e.preventDefault();
        e.stopPropagation();
        const key = this.getAttribute("data-key");

        // Jika tidak ada key atau kosong, coba bersihkan semua item invalid
        if (!key || key === "" || key === "null" || key === "undefined") {
          const confirmed = await modernConfirm(
            "Item ini memiliki data yang tidak valid. Apakah Anda ingin membersihkan semua item dengan data tidak valid?",
            "Data Tidak Valid",
            "Ya, Bersihkan",
            "Batal"
          );

          if (confirmed) {
            try {
              showLoading("Membersihkan data tidak valid...");
              const deletedCount = await window.cleanInvalidProductionQueue();
              hideLoading();
              await renderProductionQueue();
              await updateProductionBadge();
              await modernAlert(
                `Berhasil membersihkan ${deletedCount} item dengan data tidak valid!`,
                "Sukses",
                "success"
              );
            } catch (error) {
              hideLoading();
              await modernAlert(
                "Gagal membersihkan data: " + error.message,
                "Error",
                "error"
              );
            }
          }
          return;
        }

        const confirmed = await modernConfirm(
          "Yakin ingin menghapus item ini dari antrian produksi?",
          "Konfirmasi Hapus",
          "Ya, Hapus",
          "Batal"
        );
        if (confirmed) {
          try {
            showLoading("Menghapus item...");
            
            // OPTIMASI: Gunakan cache untuk mendapatkan queue item, bukan download ulang
            const queueItem = await getProductionQueueItem(key);
            
            // Track deleted production card in invoice
            if (queueItem && queueItem.invoiceNumber && queueItem.orderCategory) {
              const invoiceNumber = queueItem.invoiceNumber;
              const category = queueItem.orderCategory;
              
              // Get invoice and update deletedProductionCards
              const invoice = await getInvoiceByNumber(invoiceNumber);
              if (invoice) {
                const deletedCards = invoice.deletedProductionCards || [];
                if (!deletedCards.includes(category)) {
                  deletedCards.push(category);
                  
                  // OPTIMASI: Update langsung ke path spesifik
                  // Cari invoice key dari cache
                  const allInvoices = await getAllInvoices();
                  const foundInvoice = allInvoices.find(inv => inv.invoiceNumber === invoiceNumber);
                  
                  if (foundInvoice && foundInvoice.key) {
                    await db.ref(`invoices/${foundInvoice.key}/deletedProductionCards`).set(deletedCards);
                    console.log(`✅ Tracked deleted card: ${category} for invoice ${invoiceNumber}`);
                  }
                }
              }
            }
            
            await deleteProductionQueueItem(key);
            await renderProductionQueue();
            await updateProductionBadge();
            hideLoading();
            await modernAlert("Item berhasil dihapus!", "Sukses", "success");
          } catch (error) {
            hideLoading();
            await modernAlert(
              "Gagal menghapus item: " + error.message,
              "Error",
              "error"
            );
          }
        }
      });
    });

    // Add click handlers for task cards to show workflow modal
    let cardClickTimeout = null;
    let cardWasDragged = false;

    queueList.querySelectorAll(".stage-task-card").forEach((card) => {
      // Track if card was dragged
      card.addEventListener("dragstart", () => {
        cardWasDragged = true;
      });

      card.addEventListener("dragend", () => {
        setTimeout(() => {
          cardWasDragged = false;
        }, 100);
      });

      card.addEventListener("click", async function (e) {
        console.log("🖱️ Card diklik");
        
        // Don't open modal if card was just dragged
        if (cardWasDragged) {
          console.log("⭐ Card baru saja di-drag, skip");
          return;
        }

        // Check if click is on delete button or edit button or their parents
        if (
          e.target.classList.contains("delete-production-btn") ||
          e.target.closest(".delete-production-btn") ||
          e.target.classList.contains("edit-invoice-btn") ||
          e.target.closest(".edit-invoice-btn")
        ) {
          console.log("⭐ Klik di button, skip");
          return;
        }

        const key = this.getAttribute("data-key");
        console.log("🔑 Key:", key);

        // Jika tidak ada key, tampilkan pesan error
        if (!key || key === "") {
          await modernAlert(
            "Item ini tidak memiliki data yang valid. Silakan hapus item ini.",
            "Data Tidak Valid",
            "warning"
          );
          return;
        }

        const item = queue.find((q) => q.key === key);

        // Jika item tidak ditemukan
        if (!item) {
          await modernAlert(
            "Item tidak ditemukan dalam antrian. Silakan refresh halaman.",
            "Error",
            "error"
          );
          return;
        }

        if (item.status === "completed") return;

        // Show workflow modal with checkboxes
        showProductionWorkflowModal(item);
      });
    });

    // Add click handlers for edit invoice buttons
    queueList.querySelectorAll(".edit-invoice-btn").forEach((btn) => {
      btn.addEventListener("click", async function (e) {
        e.preventDefault();
        e.stopPropagation();
        const invoiceNumber = this.getAttribute("data-invoice");

        if (!invoiceNumber) {
          await modernAlert("Nomor invoice tidak ditemukan!", "Error", "error");
          return;
        }

        try {
          showLoading("Memuat nota...");
          const invoice = await getInvoiceByNumber(invoiceNumber);
          hideLoading();

          if (!invoice) {
            await modernAlert("Nota tidak ditemukan!", "Error", "error");
            return;
          }

          // Hide production page
          const productionContainer = document.getElementById(
            "production-container"
          );
          if (productionContainer) productionContainer.style.display = "none";

          // Show invoice page
          const homePage = document.getElementById("home-page");
          const invoiceMainContent = document.querySelector(
            ".invoice-main-content"
          );
          const backHomeBtn = document.getElementById("back-home-btn");
          const searchBarContainer = document.getElementById(
            "search-bar-container"
          );

          if (homePage) homePage.style.display = "none";
          if (invoiceMainContent) invoiceMainContent.style.display = "block";
          if (backHomeBtn) backHomeBtn.style.display = "block";
          if (searchBarContainer) searchBarContainer.style.display = "flex";

          // Fill invoice data
          fillInvoiceData(invoice);
          window.scrollTo({ top: 0, behavior: "smooth" });

          // Highlight the form briefly
          const container = document.querySelector(".invoice-container");
          if (container) {
            container.style.boxShadow = "0 0 0 4px #3b82f6";
            setTimeout(() => {
              container.style.boxShadow = "";
            }, 1200);
          }

          // Override save button to return to production after save
          const origSave = saveBtn.onclick;
          saveBtn.onclick = async function () {
            await saveInvoiceWithOptions({
              redirectToBookkeeping: false,
              showBookkeepingLoading: false,
            });

            // Return to production page after save
            if (invoiceMainContent) invoiceMainContent.style.display = "none";
            if (backHomeBtn) backHomeBtn.style.display = "none";
            if (searchBarContainer) searchBarContainer.style.display = "none";
            if (productionContainer) {
              productionContainer.style.display = "block";
              await renderProductionQueue();
            }

            // Restore original save handler
            saveBtn.onclick = origSave;
          };
        } catch (error) {
          hideLoading();
          await modernAlert(
            "Gagal memuat nota: " + error.message,
            "Error",
            "error"
          );
        }
      });
    });

    // Add drag-to-scroll functionality
    let isDown = false;
    let startX;
    let scrollLeft;
    let velocity = 0;
    let lastX = 0;
    let lastTime = Date.now();

    queueList.addEventListener("mousedown", (e) => {
      // Ignore if clicking on buttons or interactive elements
      if (
        e.target.closest("button") ||
        e.target.closest(".workflow-stage") ||
        e.target.closest(".stage-task-card")
      ) {
        return;
      }

      isDown = true;
      queueList.style.cursor = "grabbing";
      queueList.style.scrollBehavior = "auto";
      startX = e.pageX - queueList.offsetLeft;
      scrollLeft = queueList.scrollLeft;
      lastX = e.pageX;
      lastTime = Date.now();
      velocity = 0;
      e.preventDefault();
    });

    queueList.addEventListener("mouseleave", () => {
      if (isDown) {
        isDown = false;
        queueList.style.cursor = "grab";
        queueList.style.scrollBehavior = "smooth";
      }
    });

    queueList.addEventListener("mouseup", () => {
      if (isDown) {
        isDown = false;
        queueList.style.cursor = "grab";
        queueList.style.scrollBehavior = "smooth";

        // Apply momentum scrolling
        if (Math.abs(velocity) > 1) {
          const momentum = () => {
            if (Math.abs(velocity) > 0.5) {
              queueList.scrollLeft -= velocity;
              velocity *= 0.95; // Friction
              requestAnimationFrame(momentum);
            }
          };
          requestAnimationFrame(momentum);
        }
      }
    });

    queueList.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const currentTime = Date.now();
      const x = e.pageX - queueList.offsetLeft;
      const walk = (x - startX) * 2.5; // Increased scroll speed multiplier
      queueList.scrollLeft = scrollLeft - walk;

      // Calculate velocity for momentum
      const timeDelta = currentTime - lastTime;
      if (timeDelta > 0) {
        velocity = ((e.pageX - lastX) / timeDelta) * 16;
      }
      lastX = e.pageX;
      lastTime = currentTime;
    });

    // Touch support for mobile - improved
    let touchStartX = 0;
    let touchScrollLeft = 0;

    queueList.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].pageX - queueList.offsetLeft;
      touchScrollLeft = queueList.scrollLeft;
      queueList.style.scrollBehavior = "auto";
    });

    queueList.addEventListener("touchmove", (e) => {
      const x = e.touches[0].pageX - queueList.offsetLeft;
      const walk = (x - touchStartX) * 2.5;
      queueList.scrollLeft = touchScrollLeft - walk;
    });

    queueList.addEventListener("touchend", () => {
      queueList.style.scrollBehavior = "smooth";
    });

    // Add drag-to-scroll for stage columns container (horizontal)
    const stageContainer = document.getElementById("stage-columns-container");
    if (stageContainer) {
      let isDragging = false;
      let startXPos;
      let scrollLeftPos;

      stageContainer.addEventListener("mousedown", (e) => {
        // Don't interfere with card or column drag, or buttons
        if (
          e.target.closest(".stage-task-card") ||
          e.target.closest("button") ||
          e.target.closest(".stage-header")
        ) {
          return;
        }
        isDragging = true;
        stageContainer.style.cursor = "grabbing";
        startXPos = e.pageX - stageContainer.offsetLeft;
        scrollLeftPos = stageContainer.scrollLeft;
      });

      stageContainer.addEventListener("mouseleave", () => {
        isDragging = false;
        stageContainer.style.cursor = "grab";
      });

      stageContainer.addEventListener("mouseup", () => {
        isDragging = false;
        stageContainer.style.cursor = "grab";
      });

      stageContainer.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - stageContainer.offsetLeft;
        const walk = (x - startXPos) * 2.5;
        stageContainer.scrollLeft = scrollLeftPos - walk;
      });

      // Touch support for stage columns
      let touchStartXCol = 0;
      let touchScrollLeftCol = 0;

      stageContainer.addEventListener("touchstart", (e) => {
        if (e.target.closest(".stage-task-card")) return;
        touchStartXCol = e.touches[0].pageX - stageContainer.offsetLeft;
        touchScrollLeftCol = stageContainer.scrollLeft;
      });

      stageContainer.addEventListener("touchmove", (e) => {
        if (e.target.closest(".stage-task-card")) return;
        const x = e.touches[0].pageX - stageContainer.offsetLeft;
        const walk = (x - touchStartXCol) * 2.5;
        stageContainer.scrollLeft = touchScrollLeftCol - walk;
      });
    }

    // Add drag-to-scroll for vertical stage card lists
    const stageCardScrolls = document.querySelectorAll(".stage-cards-scroll");
    stageCardScrolls.forEach((scrollContainer) => {
      let isDraggingY = false;
      let startYPos;
      let scrollTopPos;

      scrollContainer.addEventListener("mousedown", (e) => {
        if (
          e.target.closest(".stage-task-card") ||
          e.target.closest("button")
        ) {
          return;
        }
        isDraggingY = true;
        scrollContainer.style.cursor = "grabbing";
        startYPos = e.pageY - scrollContainer.offsetTop;
        scrollTopPos = scrollContainer.scrollTop;
      });

      scrollContainer.addEventListener("mouseleave", () => {
        isDraggingY = false;
        scrollContainer.style.cursor = "grab";
      });

      scrollContainer.addEventListener("mouseup", () => {
        isDraggingY = false;
        scrollContainer.style.cursor = "grab";
      });

      scrollContainer.addEventListener("mousemove", (e) => {
        if (!isDraggingY) return;
        e.preventDefault();
        const y = e.pageY - scrollContainer.offsetTop;
        const walk = (y - startYPos) * 2;
        scrollContainer.scrollTop = scrollTopPos - walk;
      });

      // Touch support
      let touchStartYCol = 0;
      let touchScrollTopCol = 0;

      scrollContainer.addEventListener("touchstart", (e) => {
        if (e.target.closest(".stage-task-card")) return;
        touchStartYCol = e.touches[0].pageY - scrollContainer.offsetTop;
        touchScrollTopCol = scrollContainer.scrollTop;
      });

      scrollContainer.addEventListener("touchmove", (e) => {
        if (e.target.closest(".stage-task-card")) return;
        const y = e.touches[0].pageY - scrollContainer.offsetTop;
        const walk = (y - touchStartYCol) * 2;
        scrollContainer.scrollTop = touchScrollTopCol - walk;
      });
    });

    // Add drag-and-drop for reordering cards
    let draggedCard = null;
    let draggedCardKey = null;
    let cardDragStarted = false;

    const allCards = document.querySelectorAll(".stage-task-card");
    allCards.forEach((card) => {
      // Prevent default drag on images to allow card drag
      card.querySelectorAll("img").forEach((img) => {
        img.setAttribute("draggable", "false");
      });

      // Drag start
      card.addEventListener("dragstart", (e) => {
        // Don't allow drag from delete button
        if (e.target.closest(".delete-production-btn")) {
          e.preventDefault();
          return;
        }

        cardDragStarted = true;
        draggedCard = card;
        draggedCardKey = card.getAttribute("data-key");
        card.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/html", card.innerHTML);
      });

      // Drag end
      card.addEventListener("dragend", (e) => {
        card.classList.remove("dragging");
        // Remove all drag-over classes
        document.querySelectorAll(".stage-task-card").forEach((c) => {
          c.classList.remove("drag-over");
        });
      });

      // Drag over
      card.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (card === draggedCard) return;

        const draggedStage = draggedCard?.getAttribute("data-stage");
        const targetStage = card.getAttribute("data-stage");

        // Only allow reordering within same stage
        if (draggedStage === targetStage) {
          e.dataTransfer.dropEffect = "move";
          card.classList.add("drag-over");
        }
      });

      // Drag leave
      card.addEventListener("dragleave", (e) => {
        card.classList.remove("drag-over");
      });

      // Drop
      card.addEventListener("drop", async (e) => {
        e.preventDefault();
        card.classList.remove("drag-over");

        if (card === draggedCard) return;

        const draggedStage = draggedCard?.getAttribute("data-stage");
        const targetStage = card.getAttribute("data-stage");

        // Only allow reordering within same stage
        if (draggedStage !== targetStage) {
          await modernAlert(
            "Card hanya bisa dipindahkan dalam kolom yang sama!",
            "Info",
            "info"
          );
          return;
        }

        const targetKey = card.getAttribute("data-key");

        // Reorder in the queue array
        try {
          showLoading("Memindahkan card...");

          // Get current queue
          const currentQueue = await getAllProductionQueue();

          // Find indices
          const draggedIndex = currentQueue.findIndex(
            (item) => item.key === draggedCardKey
          );
          const targetIndex = currentQueue.findIndex(
            (item) => item.key === targetKey
          );

          if (draggedIndex !== -1 && targetIndex !== -1) {
            // Remove dragged item
            const [draggedItem] = currentQueue.splice(draggedIndex, 1);
            // Insert at new position
            currentQueue.splice(targetIndex, 0, draggedItem);

            // Save reordered queue
            if (typeof saveAllProductionQueue === "function") {
              await saveAllProductionQueue(currentQueue);
            }

            // Re-render
            await renderProductionQueue();
            hideLoading();
          } else {
            hideLoading();
            await modernAlert("Gagal memindahkan card", "Error", "error");
          }
        } catch (error) {
          hideLoading();
          await modernAlert(
            "Terjadi kesalahan: " + error.message,
            "Error",
            "error"
          );
        }
      });
    });

    // Add drag-and-drop for reordering stage columns
    let draggedColumn = null;
    let stageOrderMap = {}; // To store stage order
    let columnDragEnabled = false;

    const allColumns = document.querySelectorAll(".stage-column");
    allColumns.forEach((column, idx) => {
      const stageName = column.getAttribute("data-stage-name");
      stageOrderMap[stageName] = idx;

      // Only allow drag from header
      const header = column.querySelector(".stage-header");

      header.addEventListener("mousedown", (e) => {
        // Check if clicking on the drag handle or header area (not cards)
        if (
          !e.target.closest(".stage-task-card") &&
          !e.target.closest("button")
        ) {
          columnDragEnabled = true;
          column.setAttribute("draggable", "true");
          setTimeout(() => {
            if (!column.classList.contains("dragging-column")) {
              column.setAttribute("draggable", "false");
              columnDragEnabled = false;
            }
          }, 100);
        }
      });

      column.addEventListener("mouseup", (e) => {
        if (!column.classList.contains("dragging-column")) {
          column.setAttribute("draggable", "false");
        }
      });

      // Drag start
      column.addEventListener("dragstart", (e) => {
        // Only allow drag if enabled from header
        if (!columnDragEnabled) {
          e.preventDefault();
          return;
        }
        draggedColumn = column;
        column.classList.add("dragging-column");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", stageName);
      });

      // Drag end
      column.addEventListener("dragend", (e) => {
        column.classList.remove("dragging-column");
        column.setAttribute("draggable", "false");
        columnDragEnabled = false;
        document.querySelectorAll(".stage-column").forEach((c) => {
          c.classList.remove("column-drag-over");
        });
      });

      // Drag over
      column.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (column === draggedColumn) return;
        e.dataTransfer.dropEffect = "move";
        column.classList.add("column-drag-over");
      });

      // Drag leave
      column.addEventListener("dragleave", (e) => {
        column.classList.remove("column-drag-over");
      });

      // Drop
      column.addEventListener("drop", async (e) => {
        e.preventDefault();
        column.classList.remove("column-drag-over");

        if (column === draggedColumn) return;

        const container = document.getElementById("stage-columns-container");
        const allCols = Array.from(container.querySelectorAll(".stage-column"));

        const draggedIndex = allCols.indexOf(draggedColumn);
        const targetIndex = allCols.indexOf(column);

        if (draggedIndex < targetIndex) {
          column.parentNode.insertBefore(draggedColumn, column.nextSibling);
        } else {
          column.parentNode.insertBefore(draggedColumn, column);
        }

        // Update order map for localStorage persistence
        const newOrder = Array.from(
          container.querySelectorAll(".stage-column")
        ).map((col) => col.getAttribute("data-stage-name"));

        try {
          localStorage.setItem("stageColumnOrder", JSON.stringify(newOrder));
        } catch (e) {
          console.log("Gagal menyimpan urutan kolom");
        }
      });
    });
  }

  // === CUSTOMERS PAGE MANAGEMENT ===

  // Function to show customers page
  async function showCustomersPage() {
    showLoading("Memuat data pelanggan...");
    try {
      const modal = document.getElementById("modal");
      const modalBody = document.getElementById("modal-body");
      const backBtn = document.getElementById("back-home-btn");

      // Hide other containers first
      const homePage = document.getElementById("home-page");
      const invoiceMainContent = document.querySelector(".invoice-main-content");
      const prodContainer = document.getElementById("production-container");
      const shoppingContainer = document.getElementById("shopping-list-container");
      const supplierContainer = document.getElementById("supplier-container");
      const stokContainer = document.getElementById("stok-container");

      if (homePage) homePage.style.display = "none";
      if (invoiceMainContent) invoiceMainContent.style.display = "none";
      if (prodContainer) prodContainer.style.display = "none";
      if (shoppingContainer) shoppingContainer.style.display = "none";
      if (supplierContainer) supplierContainer.style.display = "none";
      if (stokContainer) stokContainer.style.display = "none";

      if (backBtn) backBtn.style.display = "block";

      // Get all invoices
      const invoices = await getAllInvoices();

    // Group invoices by customer (case-insensitive)
    const customerData = {};
    const customerNameMap = {}; // Maps lowercase name to original name

    invoices.forEach((invoice) => {
      const originalName = invoice.customerName || "Tanpa Nama";
      const customerNameLower = originalName.toLowerCase().trim();

      // Use the first occurrence's capitalization
      if (!customerNameMap[customerNameLower]) {
        customerNameMap[customerNameLower] = originalName;
      }

      const customerName = customerNameMap[customerNameLower];

      if (!customerData[customerNameLower]) {
        customerData[customerNameLower] = {
          name: customerName,
          invoices: [],
          totalTransactions: 0,
          totalAmount: 0,
        };
      }

      // Calculate total price properly
      let invoiceTotal = 0;
      if (invoice.totalPrice !== undefined && invoice.totalPrice !== null) {
        invoiceTotal = Number(invoice.totalPrice) || 0;
      } else if (invoice.items && Array.isArray(invoice.items)) {
        // Fallback: calculate from items if totalPrice is missing
        invoiceTotal = invoice.items.reduce((sum, item) => {
          return sum + (Number(item.qty) || 0) * (Number(item.price) || 0);
        }, 0);
      }

      customerData[customerNameLower].invoices.push(invoice);
      customerData[customerNameLower].totalTransactions++;
      customerData[customerNameLower].totalAmount += invoiceTotal;
    });

    // Convert to array and sort by total amount (highest spending first)
    const customers = Object.values(customerData).sort(
      (a, b) => b.totalAmount - a.totalAmount
    );

    // Build HTML
    let html = `
      <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
        <div style="background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);">
          <!-- Modern Header -->
          <div class="modern-page-header">
            <div class="header-left">
              <div class="header-icon" style="background: linear-gradient(135deg, #667eea, #5a67d8);">
                <img src="assets/images/best-customer-experience.gif" alt="Pelanggan" style="width: 28px; height: 28px;">
              </div>
              <div class="header-info">
                <h2>Data Pelanggan</h2>
                <p class="header-subtitle">${customers.length} pelanggan • ${invoices.length} transaksi</p>
              </div>
            </div>
          </div>
          
          <!-- Search Bar -->
          <div style="max-width: 500px; margin: 0 auto 24px auto;">
            <input 
              type="text" 
              id="customer-search-input" 
              placeholder="🔍 Cari nama pelanggan..." 
              style="width: 100%; padding: 12px 20px; border: 2px solid #e2e8f0; border-radius: 12px; font-size: 1em; outline: none; transition: all 0.3s; background: #f8fafc;"
              onkeyup="filterCustomers(this.value)"
              onfocus="this.style.borderColor='#667eea'; this.style.boxShadow='0 0 0 3px rgba(102, 126, 234, 0.1)'; this.style.background='white'"
              onblur="this.style.borderColor='#e2e8f0'; this.style.boxShadow='none'; this.style.background='#f8fafc'"
            />
          </div>

          <div id="customers-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px;">
    `;

    if (customers.length === 0) {
      html += `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
          <img src="assets/images/best-customer-experience.gif" alt="Pelanggan" style="width: 80px; height: 80px; opacity: 0.6; margin-bottom: 20px;" />
          <h3 style="color: #64748b; font-weight: 600; margin: 0 0 10px 0;">Belum Ada Data Pelanggan</h3>
          <p style="color: #94a3b8; margin: 0;">Buat nota pertama untuk menambahkan pelanggan</p>
        </div>
      `;
    } else {
      customers.forEach((customer) => {
        // Sort invoices by date (newest first)
        const sortedInvoices = customer.invoices.sort((a, b) => {
          const dateA = new Date(a.invoiceDate || a.date || 0);
          const dateB = new Date(b.invoiceDate || b.date || 0);
          return dateB - dateA;
        });

        // Get last transaction date
        const lastInvoice = sortedInvoices[0];
        const lastDate = lastInvoice
          ? lastInvoice.invoiceDate || lastInvoice.date || "-"
          : "-";

        html += `
          <div class="customer-card" data-customer-name="${
            customer.name
          }" style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1); border: 2px solid #e2e8f0; transition: all 0.3s ease; cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-bottom: 16px; border-bottom: 2px solid #f1f5f9;">
              <div style="width: 50px; height: 50px; background: #475569; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5em; color: white; flex-shrink: 0; box-shadow: 0 4px 12px rgba(71, 85, 105, 0.3);">
                👤
              </div>
              <div style="flex: 1; min-width: 0;">
                <h3 style="margin: 0 0 4px 0; color: #1e293b; font-size: 1.2em; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${
                  customer.name
                }">
                  ${customer.name}
                </h3>
                <p style="margin: 0; color: #64748b; font-size: 0.85em;">
                  Terakhir: ${lastDate}
                </p>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
              <div style="background: #f8fafc; padding: 12px; border-radius: 10px; text-align: center;">
                <div style="font-size: 1.8em; font-weight: 700; color: #667eea; margin-bottom: 4px;">
                  ${customer.totalTransactions}
                </div>
                <div style="font-size: 0.8em; color: #64748b; font-weight: 600;">
                  Transaksi
                </div>
              </div>
              <div style="background: #f8fafc; padding: 12px; border-radius: 10px; text-align: center;">
                <div style="font-size: 1.3em; font-weight: 700; color: #10b981; margin-bottom: 4px;">
                  ${formatNumber(customer.totalAmount)}
                </div>
                <div style="font-size: 0.8em; color: #64748b; font-weight: 600;">
                  Total Belanja
                </div>
              </div>
            </div>

            <div style="margin-bottom: 12px;">
              <div style="font-weight: 600; color: #475569; margin-bottom: 8px; font-size: 0.9em;">
                📋 Riwayat Invoice (${Math.min(
                  5,
                  sortedInvoices.length
                )} Terakhir):
              </div>
              <div style="max-height: 180px; overflow-y: auto; padding-right: 4px;">
        `;

        // Show last 5 invoices
        sortedInvoices.slice(0, 5).forEach((inv) => {
          const invDate = inv.invoiceDate || inv.date || "-";
          const invNumber = inv.invoiceNumber || "-";

          // Calculate invoice total properly
          let invTotal = 0;
          if (inv.totalPrice !== undefined && inv.totalPrice !== null) {
            invTotal = Number(inv.totalPrice) || 0;
          } else if (inv.items && Array.isArray(inv.items)) {
            // Fallback: calculate from items if totalPrice is missing
            invTotal = inv.items.reduce((sum, item) => {
              return sum + (Number(item.qty) || 0) * (Number(item.price) || 0);
            }, 0);
          }

          const isPaid = (inv.unpaidAmount || 0) === 0;

          html += `
            <div class="invoice-item" data-invoice="${invNumber}" style="background: #f8fafc; padding: 10px 12px; border-radius: 8px; margin-bottom: 6px; cursor: pointer; transition: all 0.2s; border-left: 3px solid ${
            isPaid ? "#10b981" : "#f59e0b"
          };">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span style="font-weight: 600; color: #1e293b; font-size: 0.9em;">
                  ${invNumber}
                </span>
                <span style="font-size: 0.75em; padding: 3px 8px; border-radius: 5px; font-weight: 600; ${
                  isPaid
                    ? "background: #d1fae5; color: #065f46;"
                    : "background: #fef3c7; color: #92400e;"
                }">
                  ${isPaid ? "✔ Lunas" : "⏳ Belum Lunas"}
                </span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8em;">
                <span style="color: #64748b;">
                  📅 ${invDate}
                </span>
                <span style="color: #10b981; font-weight: 700;">
                  ${formatNumber(invTotal)}
                </span>
              </div>
            </div>
          `;
        });

        if (sortedInvoices.length > 5) {
          html += `
            <div style="text-align: center; padding: 8px; color: #94a3b8; font-size: 0.85em; font-style: italic;">
              + ${sortedInvoices.length - 5} invoice lainnya
            </div>
          `;
        }

        html += `
              </div>
            </div>

            <button class="view-all-invoices-btn" data-customer="${customer.name}" style="width: 100%; background: #475569; color: white; border: none; padding: 10px; border-radius: 8px; font-size: 0.9em; font-weight: 600; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(71, 85, 105, 0.3);">
              📊 Lihat Semua Invoice
            </button>
          </div>
        `;
      });
    }

    html += `
          </div>
        </div>
      </div>

      <style>
        .customer-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          border-color: #667eea;
        }
        .invoice-item:hover {
          background: #e0e7ff !important;
          transform: translateX(4px);
        }
        .view-all-invoices-btn:hover {
          background: #334155;
          box-shadow: 0 4px 12px rgba(71, 85, 105, 0.4);
          transform: translateY(-2px);
        }
        .customer-card > div > div::-webkit-scrollbar {
          width: 6px;
        }
        .customer-card > div > div::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .customer-card > div > div::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .customer-card > div > div::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      </style>
    `;

    modalBody.innerHTML = html;
    modal.style.display = "flex";
    
    // Show close button for this modal
    const closeModalBtn = document.getElementById("close-modal");
    if (closeModalBtn) closeModalBtn.style.display = "block";

    // Add click handlers for invoice items
    document.querySelectorAll(".invoice-item").forEach((item) => {
      item.addEventListener("click", async function (e) {
        e.stopPropagation();
        const invoiceNumber = this.getAttribute("data-invoice");

        // Close modal
        modal.style.display = "none";

        // Load and edit invoice
        const invoiceData = await getInvoiceByNumber(invoiceNumber);
        if (invoiceData) {
          // Show nota page
          const homePage = document.getElementById("home-page");
          const invoiceMainContent = document.querySelector(
            ".invoice-main-content"
          );
          if (homePage) homePage.style.display = "none";
          if (invoiceMainContent) invoiceMainContent.style.display = "block";

          // Fill invoice data
          fillInvoiceData(invoiceData);

          // Scroll to top
          window.scrollTo(0, 0);
        } else {
          await modernAlert("Invoice tidak ditemukan!", "Error", "error");
        }
      });
    });

    // Add click handlers for "View All Invoices" buttons
    document.querySelectorAll(".view-all-invoices-btn").forEach((btn) => {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const customerName = this.getAttribute("data-customer");
        const customerNameLower = customerName.toLowerCase().trim();
        showCustomerDetailPage(customerName, customerData[customerNameLower]);
      });
    });

    // Store customerData globally for filtering
    window.customersListData = customers;
    window.customerDataMap = customerData;
    } finally {
      hideLoading();
    }
  }

  // Function to filter customers based on search
  window.filterCustomers = function (searchTerm) {
    const grid = document.getElementById("customers-grid");
    if (!grid || !window.customersListData) return;

    const term = searchTerm.toLowerCase().trim();
    const customerCards = grid.querySelectorAll(".customer-card");

    let visibleCount = 0;

    customerCards.forEach((card) => {
      const customerName = card.getAttribute("data-customer-name");
      if (!customerName) return;

      if (term === "" || customerName.toLowerCase().includes(term)) {
        card.style.display = "";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    // Show no results message
    let noResultsMsg = document.getElementById("no-customers-found");
    if (visibleCount === 0 && term !== "") {
      if (!noResultsMsg) {
        noResultsMsg = document.createElement("div");
        noResultsMsg.id = "no-customers-found";
        noResultsMsg.style.cssText =
          "grid-column: 1 / -1; text-align: center; padding: 60px 20px;";
        noResultsMsg.innerHTML = `
          <img src="assets/images/graphic.gif" alt="Statistik" style="width: 80px; height: 80px; opacity: 0.6; margin-bottom: 20px;" />
          <h3 style="color: #64748b; font-weight: 600; margin: 0 0 10px 0;">Pelanggan Tidak Ditemukan</h3>
          <p style="color: #94a3b8; margin: 0;">Tidak ada pelanggan dengan nama "${searchTerm}"</p>
        `;
        grid.appendChild(noResultsMsg);
      } else {
        noResultsMsg.querySelector(
          "p"
        ).textContent = `Tidak ada pelanggan dengan nama "${searchTerm}"`;
        noResultsMsg.style.display = "";
      }
    } else if (noResultsMsg) {
      noResultsMsg.style.display = "none";
    }
  };

  // Function to show detail page for a specific customer
  function showCustomerDetailPage(customerName, customerInfo) {
    const modalBody = document.getElementById("modal-body");

    const sortedInvoices = customerInfo.invoices.sort((a, b) => {
      const dateA = new Date(a.invoiceDate || a.date || 0);
      const dateB = new Date(b.invoiceDate || b.date || 0);
      return dateB - dateA;
    });

    let html = `
      <div style="max-width: 1000px; margin: 0 auto; padding: 20px;">
        <button id="back-to-customers" style="background: #f1f5f9; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; margin-bottom: 20px; font-weight: 600; color: #475569; transition: all 0.2s;">
          ← Kembali ke Daftar Pelanggan
        </button>

        <div style="background: #475569; border-radius: 16px; padding: 30px; color: white; margin-bottom: 30px; box-shadow: 0 8px 25px rgba(71, 85, 105, 0.3);">
          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
            <div style="width: 70px; height: 70px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2em; backdrop-filter: blur(10px);">
              👤
            </div>
            <div>
              <h2 style="margin: 0 0 8px 0; font-size: 2em; font-weight: 700;">
                ${customerName}
              </h2>
              <p style="margin: 0; font-size: 1em; opacity: 0.9;">
                Member sejak ${
                  sortedInvoices[sortedInvoices.length - 1]?.invoiceDate ||
                  sortedInvoices[sortedInvoices.length - 1]?.date ||
                  "-"
                }
              </p>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px;">
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 16px; border-radius: 12px; text-align: center;">
              <div style="font-size: 2.2em; font-weight: 700; margin-bottom: 4px;">
                ${customerInfo.totalTransactions}
              </div>
              <div style="font-size: 0.9em; opacity: 0.9;">Total Transaksi</div>
            </div>
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 16px; border-radius: 12px; text-align: center;">
              <div style="font-size: 1.5em; font-weight: 700; margin-bottom: 4px;">
                ${formatNumber(customerInfo.totalAmount)}
              </div>
              <div style="font-size: 0.9em; opacity: 0.9;">Total Belanja</div>
            </div>
            <div style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 16px; border-radius: 12px; text-align: center;">
              <div style="font-size: 1.5em; font-weight: 700; margin-bottom: 4px;">
                ${formatNumber(
                  customerInfo.totalAmount / customerInfo.totalTransactions
                )}
              </div>
              <div style="font-size: 0.9em; opacity: 0.9;">Rata-rata/Transaksi</div>
            </div>
          </div>
        </div>

        <div style="background: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);">
          <h3 style="margin: 0 0 20px 0; color: #1e293b; font-size: 1.3em; font-weight: 700;">
            📋 Semua Invoice (${sortedInvoices.length})
          </h3>

          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #f8fafc; text-align: left;">
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">No</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">Tanggal</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">No Invoice</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0;">Pesanan</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0; text-align: right;">Total</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0; text-align: center;">Status</th>
                  <th style="padding: 12px; font-size: 0.9em; color: #475569; font-weight: 700; border-bottom: 2px solid #e2e8f0; text-align: center;">Aksi</th>
                </tr>
              </thead>
              <tbody>
    `;

    sortedInvoices.forEach((inv, index) => {
      const invDate = inv.invoiceDate || inv.date || "-";
      const invNumber = inv.invoiceNumber || "-";

      // Calculate invoice total properly
      let invTotal = 0;
      if (inv.totalPrice !== undefined && inv.totalPrice !== null) {
        invTotal = Number(inv.totalPrice) || 0;
      } else if (inv.items && Array.isArray(inv.items)) {
        // Fallback: calculate from items if totalPrice is missing
        invTotal = inv.items.reduce((sum, item) => {
          return sum + (Number(item.qty) || 0) * (Number(item.price) || 0);
        }, 0);
      }

      const isPaid = (inv.unpaidAmount || 0) === 0;
      const orderName =
        inv.orderName || (inv.items && inv.items[0]?.name) || "-";

      html += `
        <tr style="border-bottom: 1px solid #f1f5f9; transition: background 0.2s;" class="invoice-row" data-invoice="${invNumber}">
          <td style="padding: 12px; font-size: 0.9em; color: #64748b;">${
            index + 1
          }</td>
          <td style="padding: 12px; font-size: 0.9em; color: #1e293b; font-weight: 500;">${invDate}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #667eea; font-weight: 600;">${invNumber}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #1e293b;">${orderName}</td>
          <td style="padding: 12px; font-size: 0.9em; color: #10b981; font-weight: 700; text-align: right;">${formatNumber(
            invTotal
          )}</td>
          <td style="padding: 12px; text-align: center;">
            <span style="font-size: 0.75em; padding: 4px 10px; border-radius: 6px; font-weight: 600; display: inline-block; ${
              isPaid
                ? "background: #d1fae5; color: #065f46;"
                : "background: #fef3c7; color: #92400e;"
            }">
              ${isPaid ? "✔ Lunas" : "⏳ Belum Lunas"}
            </span>
          </td>
          <td style="padding: 12px; text-align: center;">
            <button class="edit-invoice-btn" data-invoice="${invNumber}" style="background: #475569; color: white; border: none; padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 0.85em; font-weight: 600; transition: all 0.2s; display: flex; align-items: center; gap: 6px;">
              <img src="assets/images/pen.png" style="width: 14px; height: 14px; filter: brightness(0) invert(1);" alt="Edit"> Edit
            </button>
          </td>
        </tr>
      `;
    });

    html += `
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>
        .invoice-row:hover {
          background: #f8fafc;
        }
        .edit-invoice-btn:hover {
          background: #334155;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(71, 85, 105, 0.4);
        }
        #back-to-customers:hover {
          background: #e2e8f0;
        }
      </style>
    `;

    modalBody.innerHTML = html;

    // Back button handler
    document
      .getElementById("back-to-customers")
      .addEventListener("click", function () {
        showCustomersPage();
      });

    // Edit invoice handlers
    document
      .querySelectorAll(".edit-invoice-btn, .invoice-row")
      .forEach((el) => {
        el.addEventListener("click", async function (e) {
          if (
            e.target.classList.contains("edit-invoice-btn") ||
            this.classList.contains("invoice-row")
          ) {
            const invoiceNumber =
              this.getAttribute("data-invoice") ||
              e.target.getAttribute("data-invoice");

            // Close modal
            const modal = document.getElementById("modal");
            modal.style.display = "none";

            // Load and edit invoice
            const invoiceData = await getInvoiceByNumber(invoiceNumber);
            if (invoiceData) {
              // Show nota page
              const homePage = document.getElementById("home-page");
              const invoiceMainContent = document.querySelector(
                ".invoice-main-content"
              );
              if (homePage) homePage.style.display = "none";
              if (invoiceMainContent)
                invoiceMainContent.style.display = "block";

              // Fill invoice data
              fillInvoiceData(invoiceData);

              // Scroll to top
              window.scrollTo(0, 0);
            } else {
              await modernAlert("Invoice tidak ditemukan!", "Error", "error");
            }
          }
        });
      });
  }

  // Store current tab in global scope for save function
  window.getCurrentTab = () => currentTab;

  // Handle icon card clicks
  const iconCards = document.querySelectorAll(".icon-card");
  iconCards.forEach((card) => {
    card.addEventListener("click", async function () {
      const page = this.getAttribute("data-page");

      // Handle different pages
      switch (page) {
        case "produksi":
          hideHomePage();
          showProductionManagement();
          break;
        case "nota":
          hideHomePage();
          ensureInvoiceDateAndNumberForNew();
          break;
        case "keuangan":
          showModalWithBackButton();
          if (bookkeepingBtn) bookkeepingBtn.click();
          break;
        case "statistik":
          showModalWithBackButton();
          if (statisticBtn) statisticBtn.click();
          break;
        case "utang-piutang":
          showModalWithBackButton();
          if (utangPiutangBtn) utangPiutangBtn.click();
          break;
        case "pelanggan":
          hideHomePage();
          showCustomersPage();
          break;
        case "belanja":
          hideHomePage();
          showShoppingListPage();
          break;
        case "supplier":
          hideHomePage();
          showSuppliersPage();
          break;
        case "stok":
          hideHomePage();
          showStokPage();
          break;
        case "cloud-sync":
          // Handled by onclick in HTML - just prevent default action
          if (typeof showCloudSyncUI === 'function') {
            showCloudSyncUI();
          }
          break;
      }
    });
  });

  // === CONTROL GIF ANIMATION ON HOVER ===
  (function setupGifAnimationControl() {
    const iconCards = document.querySelectorAll('.icon-card');
    
    iconCards.forEach(card => {
      const gifImg = card.querySelector('.icon-gif');
      if (!gifImg) return;
      
      // Store the original GIF source
      const originalSrc = gifImg.src;
      
      // Create a static version by capturing first frame
      const createStaticVersion = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to match image
        canvas.width = gifImg.naturalWidth || 64;
        canvas.height = gifImg.naturalHeight || 64;
        
        // Draw the current frame (first frame when loaded)
        ctx.drawImage(gifImg, 0, 0, canvas.width, canvas.height);
        
        // Convert to data URL
        return canvas.toDataURL('image/png');
      };
      
      // Wait for the GIF to load, then create static version
      let staticSrc = null;
      const img = new Image();
      img.onload = () => {
        // Give it a moment to render the first frame
        setTimeout(() => {
          staticSrc = createStaticVersion();
          // Initially set to static version
          gifImg.src = staticSrc;
        }, 100);
      };
      img.src = originalSrc;
      
      // On mouse enter, show animated GIF
      card.addEventListener('mouseenter', () => {
        if (staticSrc) {
          gifImg.src = originalSrc + '?' + Date.now(); // Force reload to restart animation
        }
      });
      
      // On mouse leave, show static version
      card.addEventListener('mouseleave', () => {
        if (staticSrc) {
          setTimeout(() => {
            gifImg.src = staticSrc;
          }, 300); // Small delay for smooth transition
        }
      });
    });
  })();

  // === NAVIGASI HALAMAN PREV/NEXT (Modern State-Based) ===
  (function addPageNavigator() {
    if (document.getElementById("page-nav-prev")) return;

    // Page order with metadata
    const pageOrder = [
      { id: "produksi", label: "Manajemen Produksi", icon: "📦" },
      { id: "nota", label: "Buat Nota", icon: "📝" },
      { id: "keuangan", label: "Catatan Keuangan", icon: "💰" },
      { id: "belanja", label: "Daftar Belanja", icon: "🛒" },
      { id: "statistik", label: "Statistik", icon: "📊" },
      { id: "pelanggan", label: "Data Pelanggan", icon: "👥" },
      { id: "stok", label: "Stok", icon: "👕" },
      { id: "supplier", label: "Data Supplier", icon: "🏭" },
      { id: "utang-piutang", label: "Utang Piutang", icon: "💳" },
    ];

    // Global state untuk track halaman saat ini
    let currentPageIndex = -1; // -1 = home

    // Function to hide all pages
    function hideAllPages() {
      const elements = {
        homePage: document.getElementById("home-page"),
        invoiceMainContent: document.querySelector(".invoice-main-content"),
        productionContainer: document.getElementById("production-container"),
        shoppingListContainer: document.getElementById("shopping-list-container"),
        supplierContainer: document.getElementById("supplier-container"),
        stokContainer: document.getElementById("stok-container"),
        customerContainer: document.getElementById("customer-container"),
        modal: document.getElementById("modal"),
      };
      
      Object.values(elements).forEach(el => {
        if (el) el.style.display = "none";
      });
    }

    // Function to go to specific page
    function goToPage(index) {
      if (index < 0 || index >= pageOrder.length) return;
      
      const page = pageOrder[index];
      console.log(`Navigating to: ${page.label} (${page.id})`);
      
      // Hide all first
      hideAllPages();
      
      // Update current index
      currentPageIndex = index;
      
      // Navigate after small delay
      setTimeout(() => {
        switch (page.id) {
          case "produksi":
            showProductionManagement();
            break;
          case "nota":
            // Show invoice page
            const invoiceMainContent = document.querySelector(".invoice-main-content");
            if (invoiceMainContent) invoiceMainContent.style.display = "block";
            ensureInvoiceDateAndNumberForNew();
            break;
          case "keuangan":
            showModalWithBackButton();
            setTimeout(() => {
              const btn = document.getElementById("bookkeeping");
              if (btn) btn.click();
            }, 100);
            break;
          case "statistik":
            showModalWithBackButton();
            setTimeout(() => {
              const btn = document.getElementById("statistic-btn");
              if (btn) btn.click();
            }, 100);
            break;
          case "belanja":
            showShoppingListPage();
            break;
          case "supplier":
            showSuppliersPage();
            break;
          case "utang-piutang":
            showModalWithBackButton();
            setTimeout(() => {
              const btn = document.getElementById("utang-piutang-btn");
              if (btn) btn.click();
            }, 100);
            break;
          case "pelanggan":
            showModalWithBackButton();
            setTimeout(() => {
              showCustomersPage();
            }, 100);
            break;
        }
      }, 30);
    }

    // Create navigation container
    const navContainer = document.createElement("div");
    navContainer.id = "page-nav-container";
    navContainer.style.cssText = `
      display: flex;
      align-items: center;
      gap: 4px;
      background: rgba(255,255,255,0.15);
      border-radius: 25px;
      padding: 4px 6px;
      backdrop-filter: blur(10px);
    `;

    // Create Prev Button
    const prevBtn = document.createElement("button");
    prevBtn.id = "page-nav-prev";
    prevBtn.title = "Halaman Sebelumnya";
    prevBtn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    `;
    prevBtn.style.cssText = `
      background: transparent;
      border: none;
      color: white;
      cursor: pointer;
      padding: 8px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    `;
    prevBtn.onmouseenter = () => prevBtn.style.background = "rgba(255,255,255,0.2)";
    prevBtn.onmouseleave = () => prevBtn.style.background = "transparent";
    prevBtn.onclick = () => {
      if (currentPageIndex > 0) {
        goToPage(currentPageIndex - 1);
      } else if (currentPageIndex === -1) {
        goToPage(0);
      } else {
        // Visual feedback - button shake
        prevBtn.style.animation = "shake 0.3s";
        setTimeout(() => prevBtn.style.animation = "", 300);
      }
    };

    // Create Next Button
    const nextBtn = document.createElement("button");
    nextBtn.id = "page-nav-next";
    nextBtn.title = "Halaman Berikutnya";
    nextBtn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    `;
    nextBtn.style.cssText = `
      background: transparent;
      border: none;
      color: white;
      cursor: pointer;
      padding: 8px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    `;
    nextBtn.onmouseenter = () => nextBtn.style.background = "rgba(255,255,255,0.2)";
    nextBtn.onmouseleave = () => nextBtn.style.background = "transparent";
    nextBtn.onclick = () => {
      if (currentPageIndex < pageOrder.length - 1) {
        goToPage(currentPageIndex + 1);
      } else if (currentPageIndex === -1) {
        goToPage(0);
      } else {
        // Visual feedback - button shake
        nextBtn.style.animation = "shake 0.3s";
        setTimeout(() => nextBtn.style.animation = "", 300);
      }
    };

    // Quick page selector popup
    function showPageSelector() {
      // Remove existing popup if any
      const existing = document.getElementById("page-selector-popup");
      if (existing) existing.remove();

      const popup = document.createElement("div");
      popup.id = "page-selector-popup";
      popup.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        border-radius: 16px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        padding: 20px;
        z-index: 100000;
        min-width: 300px;
        max-width: 90vw;
        animation: fadeIn 0.2s ease;
      `;

      const title = document.createElement("div");
      title.innerHTML = "Pilih Halaman";
      title.style.cssText = `
        font-size: 18px;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 16px;
        text-align: center;
      `;
      popup.appendChild(title);

      const grid = document.createElement("div");
      grid.style.cssText = `
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
      `;

      pageOrder.forEach((page, idx) => {
        const item = document.createElement("button");
        const isActive = idx === currentPageIndex;
        item.innerHTML = page.label;
        item.style.cssText = `
          padding: 14px 16px;
          border: 2px solid ${isActive ? "#667eea" : "#e2e8f0"};
          background: ${isActive ? "#667eea" : "white"};
          color: ${isActive ? "white" : "#334155"};
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        `;
        item.onmouseenter = () => {
          if (!isActive) {
            item.style.borderColor = "#667eea";
            item.style.background = "#f8fafc";
          }
        };
        item.onmouseleave = () => {
          if (!isActive) {
            item.style.borderColor = "#e2e8f0";
            item.style.background = "white";
          }
        };
        item.onclick = () => {
          popup.remove();
          overlay.remove();
          goToPage(idx);
        };
        grid.appendChild(item);
      });

      popup.appendChild(grid);

      // Home button
      const homeBtn = document.createElement("button");
      homeBtn.innerHTML = "Kembali ke Home";
      homeBtn.style.cssText = `
        width: 100%;
        margin-top: 12px;
        padding: 12px;
        border: none;
        background: #f1f5f9;
        color: #64748b;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
      `;
      homeBtn.onmouseenter = () => {
        homeBtn.style.background = "#e2e8f0";
        homeBtn.style.color = "#334155";
      };
      homeBtn.onmouseleave = () => {
        homeBtn.style.background = "#f1f5f9";
        homeBtn.style.color = "#64748b";
      };
      homeBtn.onclick = () => {
        popup.remove();
        overlay.remove();
        currentPageIndex = -1;
        hideAllPages();
        showHomePage();
      };
      popup.appendChild(homeBtn);

      // Overlay
      const overlay = document.createElement("div");
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        z-index: 99999;
        animation: fadeIn 0.2s ease;
      `;
      overlay.onclick = () => {
        popup.remove();
        overlay.remove();
      };

      document.body.appendChild(overlay);
      document.body.appendChild(popup);
    }

    // Add shake animation
    const style = document.createElement("style");
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-3px); }
        75% { transform: translateX(3px); }
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: translate(-50%, -50%) scale(0.95); }
        to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
      }
    `;
    document.head.appendChild(style);

    // Assemble navigation
    navContainer.appendChild(prevBtn);
    navContainer.appendChild(nextBtn);

    // Add to top actions
    const topActionsEl = document.querySelector(".top-sidebar .top-actions") || document.body;
    topActionsEl.appendChild(navContainer);

    // Override icon card clicks to update state
    const iconCards = document.querySelectorAll(".icon-card");
    iconCards.forEach((card) => {
      const originalClick = card.onclick;
      card.addEventListener("click", function() {
        const page = this.getAttribute("data-page");
        const idx = pageOrder.findIndex(p => p.id === page);
        if (idx >= 0) {
          currentPageIndex = idx;
        } else if (page === "home") {
          currentPageIndex = -1;
        }
      });
    });

    // Export for external use
    window.pageNavGoTo = goToPage;
    window.pageNavGetCurrent = () => currentPageIndex;
  })();
});

// Logout button removed - no authentication required
// Login system disabled, logout functionality not needed

// Helper functions
function formatNumber(num) {
  return Number(num).toLocaleString("id-ID");
}

// === DATA CACHE SYSTEM - Menghemat Download Firebase ===
// DIOPTIMASI UNTUK HEMAT BANDWIDTH MAKSIMAL
const DataCache = {
  // Cache storage
  cache: {},
  
  // TTL per tipe data (milidetik) - DIOPTIMASI untuk hemat Firebase
  CACHE_TTL: {
    'stokKaos': 60 * 60 * 1000,        // 1 jam - stok tidak sering berubah
    'stokTransactions': 30 * 60 * 1000, // 30 menit
    'customWorkflows': 2 * 60 * 60 * 1000, // 2 jam - sangat jarang berubah
    'stageColumnOrder': 2 * 60 * 60 * 1000, // 2 jam - konfigurasi
    'customerList': 60 * 60 * 1000,    // 1 jam
    'userCredentials': 2 * 60 * 60 * 1000, // 2 jam
    'invoices': 30 * 60 * 1000,        // 30 menit
    'expenses': 30 * 60 * 1000,        // 30 menit
    'productionQueue': 15 * 60 * 1000, // 15 menit - produksi lebih sering update
    'shares': 15 * 60 * 1000,          // 15 menit
    'default': 30 * 60 * 1000          // 30 menit default
  },
  
  // Last fetch timestamps
  lastFetch: {},
  
  // Stats untuk monitoring penghematan
  stats: {
    cacheHits: 0,
    cacheMisses: 0,
    bytesSaved: 0
  },
  
  // Get TTL for specific key
  getTTL: function(key) {
    const rootKey = key.split('/')[0];
    return this.CACHE_TTL[rootKey] || this.CACHE_TTL['default'];
  },
  
  // Initialize cache from sessionStorage + localStorage (persistent)
  init: function() {
    try {
      // Try localStorage first (persists across sessions)
      const savedLocal = localStorage.getItem('dataCachePersistent');
      if (savedLocal) {
        const parsed = JSON.parse(savedLocal);
        this.cache = parsed.cache || {};
        this.lastFetch = parsed.lastFetch || {};
        this.stats = parsed.stats || this.stats;
      }
      // Fallback to sessionStorage
      const saved = sessionStorage.getItem('dataCache');
      if (saved && !savedLocal) {
        const parsed = JSON.parse(saved);
        this.cache = parsed.cache || {};
        this.lastFetch = parsed.lastFetch || {};
      }
      console.log('📦 DataCache initialized, entries:', Object.keys(this.cache).length);
    } catch (e) {
      console.warn('Failed to load cache:', e);
    }
  },
  
  // Save cache to storage (session + persistent for important data)
  save: function() {
    try {
      const data = {
        cache: this.cache,
        lastFetch: this.lastFetch,
        stats: this.stats
      };
      sessionStorage.setItem('dataCache', JSON.stringify(data));
      // Save important/static data to localStorage for persistence
      const persistentKeys = ['customWorkflows', 'stageColumnOrder', 'userCredentials', 'customerList'];
      const persistentCache = {};
      const persistentFetch = {};
      persistentKeys.forEach(key => {
        if (this.cache[key]) {
          persistentCache[key] = this.cache[key];
          persistentFetch[key] = this.lastFetch[key];
        }
      });
      if (Object.keys(persistentCache).length > 0) {
        localStorage.setItem('dataCachePersistent', JSON.stringify({
          cache: persistentCache,
          lastFetch: persistentFetch,
          stats: this.stats
        }));
      }
    } catch (e) {
      console.warn('Failed to save cache:', e);
    }
  },
  
  // Check if cache is valid (not expired)
  isValid: function(key) {
    const lastFetch = this.lastFetch[key];
    if (!lastFetch) return false;
    const ttl = this.getTTL(key);
    return (Date.now() - lastFetch) < ttl;
  },
  
  // Get remaining TTL in minutes
  getRemainingTTL: function(key) {
    const lastFetch = this.lastFetch[key];
    if (!lastFetch) return 0;
    const ttl = this.getTTL(key);
    const remaining = ttl - (Date.now() - lastFetch);
    return Math.max(0, Math.round(remaining / 60000));
  },
  
  // Get data from cache
  get: function(key) {
    if (this.isValid(key)) {
      this.stats.cacheHits++;
      const cachedData = this.cache[key];
      // Estimate bytes saved
      try {
        this.stats.bytesSaved += JSON.stringify(cachedData).length;
      } catch(e) {}
      console.log(`📦 Cache HIT: ${key} (TTL: ${this.getRemainingTTL(key)} menit tersisa)`);
      return this.cache[key];
    }
    this.stats.cacheMisses++;
    console.log(`📦 Cache MISS: ${key}`);
    return null;
  },
  
  // Set data to cache (batasi maksimal 200 item untuk data array besar)
  set: function(key, data) {
    let limitedData = data;
    if (Array.isArray(data) && data.length > 200) {
      limitedData = data.slice(-200);
      console.warn(`⚠️ DataCache: Menyimpan 200 item terakhir untuk key '${key}'`);
    }
    this.cache[key] = limitedData;
    this.lastFetch[key] = Date.now();
    this.save();
    const ttlMinutes = Math.round(this.getTTL(key) / 60000);
    console.log(`📦 Cache SET: ${key} (TTL: ${ttlMinutes} menit)`);
  },
  
  // Soft invalidate - mark as expired but keep data for fallback
  softInvalidate: function(key) {
    this.lastFetch[key] = 0;
    this.save();
    console.log(`📦 Cache SOFT-INVALIDATED: ${key}`);
  },
  
  // Invalidate specific cache
  invalidate: function(key) {
    delete this.cache[key];
    delete this.lastFetch[key];
    this.save();
    console.log(`📦 Cache INVALIDATED: ${key}`);
  },
  
  // Invalidate all caches
  invalidateAll: function() {
    this.cache = {};
    this.lastFetch = {};
    this.save();
    localStorage.removeItem('dataCachePersistent');
    console.log('📦 All caches invalidated');
  },
  
  // Get cache stats with savings info
  getStats: function() {
    const keys = Object.keys(this.cache);
    let totalSize = 0;
    keys.forEach(key => {
      try {
        totalSize += JSON.stringify(this.cache[key]).length;
      } catch (e) {}
    });
    const hitRate = this.stats.cacheHits + this.stats.cacheMisses > 0 
      ? Math.round(this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses) * 100) 
      : 0;
    return {
      entries: keys.length,
      keys: keys,
      totalSize: totalSize,
      formattedSize: FirebaseUsageTracker ? FirebaseUsageTracker.formatBytes(totalSize) : `${totalSize} B`,
      cacheHits: this.stats.cacheHits,
      cacheMisses: this.stats.cacheMisses,
      hitRate: hitRate + '%',
      bytesSaved: FirebaseUsageTracker ? FirebaseUsageTracker.formatBytes(this.stats.bytesSaved) : `${this.stats.bytesSaved} B`,
      ttlConfig: this.CACHE_TTL
    };
  },
  
  // Show savings summary
  showSavings: function() {
    const stats = this.getStats();
    console.log('=== 💰 PENGHEMATAN FIREBASE ===');
    console.log(`Cache Hit Rate: ${stats.hitRate}`);
    console.log(`Data Tersimpan di Cache: ${stats.formattedSize}`);
    console.log(`Estimasi Bandwidth Terhemat: ${stats.bytesSaved}`);
    console.log(`Total Cache Hits: ${stats.cacheHits}`);
    console.log(`Total Cache Misses: ${stats.cacheMisses}`);
    return stats;
  }
};

// Initialize cache on load
DataCache.init();

// Expose to window for debugging
window.DataCache = DataCache;

// === FIREBASE USAGE TRACKER ===
// Untuk pantau usage lebih akurat: https://console.firebase.google.com/project/invoice-001-27037/database/usage/current-billing/connections?hl=id
const FirebaseUsageTracker = {
  // Usage counters (persisted in localStorage)
  usage: {
    reads: 0,
    writes: 0,
    deletes: 0,
    bytesDownloaded: 0,
    bytesUploaded: 0,
    // Baseline from Firebase Console (can be updated manually)
    baselineDownloadGB: 0.015, // 15 MB (0.015 GB) from Firebase Console as of Jan 2026
    lastReset: null,
    sessionStart: Date.now()
  },

  // Initialize tracker
  init: function() {
    const saved = localStorage.getItem('firebaseUsageTracker');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.usage = { ...this.usage, ...parsed };
      } catch (e) {
        console.warn('Failed to load usage data:', e);
      }
    }
    // Always update baseline to latest value from code (15 MB as of Jan 2026)
    this.usage.baselineDownloadGB = 0.015;
    if (!this.usage.lastReset) {
      this.usage.lastReset = new Date().toISOString();
    }
    this.usage.sessionStart = Date.now();
    this.save();
  },

  // Save to localStorage
  save: function() {
    try {
      localStorage.setItem('firebaseUsageTracker', JSON.stringify(this.usage));
    } catch (e) {
      console.warn('Failed to save usage data:', e);
    }
  },
  
  // Set baseline download from Firebase Console
  setBaselineDownload: function(gbValue) {
    this.usage.baselineDownloadGB = parseFloat(gbValue) || 0;
    this.save();
  },
  
  // Get total download (baseline + tracked)
  getTotalDownloadGB: function() {
    const trackedGB = this.usage.bytesDownloaded / (1024 * 1024 * 1024);
    return (this.usage.baselineDownloadGB || 0) + trackedGB;
  },

  // Track a read operation
  trackRead: function(data) {
    this.usage.reads++;
    const size = this.getDataSize(data);
    this.usage.bytesDownloaded += size;
    this.save();
  },

  // Track a write operation
  trackWrite: function(data) {
    this.usage.writes++;
    const size = this.getDataSize(data);
    this.usage.bytesUploaded += size;
    this.save();
  },

  // Track a delete operation
  trackDelete: function(data) {
    this.usage.deletes++;
    this.usage.writes++; // Delete is also a write operation in Firebase billing
    this.save();
  },

  // Get estimated size of data in bytes
  getDataSize: function(data) {
    try {
      return new Blob([JSON.stringify(data)]).size;
    } catch (e) {
      return JSON.stringify(data || '').length * 2; // Rough estimate
    }
  },

  // Reset counters
  reset: function() {
    this.usage = {
      reads: 0,
      writes: 0,
      deletes: 0,
      bytesDownloaded: 0,
      bytesUploaded: 0,
      lastReset: new Date().toISOString(),
      sessionStart: Date.now()
    };
    this.save();
  },

  // Format bytes to human readable
  formatBytes: function(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Get usage summary
  getSummary: function() {
    const now = Date.now();
    const sessionDuration = Math.floor((now - this.usage.sessionStart) / 1000 / 60); // minutes
    const sessionDate = new Date(this.usage.sessionStart);
    const formattedSessionStart = sessionDate.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    return {
      reads: this.usage.reads,
      writes: this.usage.writes,
      deletes: this.usage.deletes,
      totalOperations: this.usage.reads + this.usage.writes,
      bytesDownloaded: this.formatBytes(this.usage.bytesDownloaded),
      bytesUploaded: this.formatBytes(this.usage.bytesUploaded),
      totalTransfer: this.formatBytes(this.usage.bytesDownloaded + this.usage.bytesUploaded),
      lastReset: this.usage.lastReset,
      sessionMinutes: sessionDuration,
      sessionStart: formattedSessionStart
    };
  },

  // Estimate monthly cost (based on Firebase RTDB pricing)
  // Free tier: 1GB stored, 10GB/month downloaded, 100K concurrent connections
  // Paid: $5/GB stored, $1/GB downloaded
  estimateCost: function() {
    const gbDownloaded = this.usage.bytesDownloaded / (1024 * 1024 * 1024);
    const gbUploaded = this.usage.bytesUploaded / (1024 * 1024 * 1024);
    
    // Very rough estimate - Firebase pricing is complex
    const downloadCost = Math.max(0, gbDownloaded - 10) * 1; // $1/GB after 10GB free
    const withinFreeTier = gbDownloaded < 10;
    
    let monthlyText;
    if (withinFreeTier) {
      monthlyText = 'GRATIS ✨';
    } else {
      monthlyText = `$${downloadCost.toFixed(2)}`;
    }
    
    return {
      estimatedCostUSD: downloadCost.toFixed(4),
      monthly: monthlyText,
      withinFreeTier: withinFreeTier,
      gbDownloaded: gbDownloaded.toFixed(6),
      gbUploaded: gbUploaded.toFixed(6)
    };
  },
  
  // Show comprehensive Firebase savings report
  showSavingsReport: function() {
    const summary = this.getSummary();
    const cost = this.estimateCost();
    const cacheStats = typeof DataCache !== 'undefined' ? DataCache.getStats() : null;
    
    let report = `
╔═══════════════════════════════════════════════════════════════╗
║               💰 LAPORAN PENGHEMATAN FIREBASE 💰               ║
╠═══════════════════════════════════════════════════════════════╣
║  📊 USAGE SESSION INI (sejak ${summary.sessionStart})
║  ─────────────────────────────────────────────────────────────
║  • Firebase Reads:     ${summary.reads} operasi
║  • Firebase Writes:    ${summary.writes} operasi
║  • Data Downloaded:    ${summary.bytesDownloaded}
║  • Data Uploaded:      ${summary.bytesUploaded}
║  • Session Duration:   ${summary.sessionMinutes} menit
╠═══════════════════════════════════════════════════════════════╣`;

    if (cacheStats) {
      report += `
║  📦 PENGHEMATAN CACHE
║  ─────────────────────────────────────────────────────────────
║  • Cache Hit Rate:     ${cacheStats.hitRate}
║  • Cache Hits:         ${cacheStats.cacheHits} (data dari cache)
║  • Cache Misses:       ${cacheStats.cacheMisses} (harus fetch Firebase)
║  • Bandwidth Terhemat: ${cacheStats.bytesSaved}
║  • Data di Cache:      ${cacheStats.formattedSize}
║  • Cache Entries:      ${cacheStats.entries}
╠═══════════════════════════════════════════════════════════════╣`;
    }

    report += `
║  💵 ESTIMASI BIAYA (berdasarkan Firebase RTDB Pricing)
║  ─────────────────────────────────────────────────────────────
║  • Downloaded:         ${cost.gbDownloaded} GB
║  • Free Tier (10GB):   ${cost.withinFreeTier ? '✅ MASIH DALAM FREE TIER' : '❌ MELEBIHI FREE TIER'}
║  • Estimated Cost:     ${cost.monthly}
╠═══════════════════════════════════════════════════════════════╣
║  💡 TIPS HEMAT FIREBASE:
║  • Gunakan DataCache.showSavings() untuk lihat cache stats
║  • Hindari refresh berlebihan - data di-cache otomatis
║  • Gunakan "invalidateProductionQueueCache()" jika perlu data fresh
║  • Check Firebase Console: console.firebase.google.com
╚═══════════════════════════════════════════════════════════════╝`;
    
    console.log(report);
    return { summary, cost, cacheStats };
  }
};

// Initialize tracker on load
FirebaseUsageTracker.init();

// Expose to window for easy access
window.FirebaseUsageTracker = FirebaseUsageTracker;
window.showFirebaseSavings = () => FirebaseUsageTracker.showSavingsReport();
console.log('💡 Ketik showFirebaseSavings() di console untuk lihat laporan penghematan Firebase');

// === STOK PAGE ===
// Stok kaos polos management

// Get all stok from database (with caching)
async function getAllStok(forceRefresh = false) {
  try {
    // Check cache first
    if (!forceRefresh) {
      const cached = DataCache.get('stokKaos');
      if (cached) {
        console.log('💰 Hemat Firebase: menggunakan cache stokKaos');
        return cached;
      }
    }
    
    const snapshot = await db.ref('stokKaos').once('value');
    const data = snapshot.val() || {};
    
    // Track Firebase download
    if (Object.keys(data).length > 0) FirebaseUsageTracker.trackRead(data);
    
    console.log('📦 getAllStok - Total stok items:', Object.keys(data).length);
    if (Object.keys(data).length > 0) {
      console.log('📦 Sample stok IDs:', Object.keys(data).slice(0, 3));
    }
    
    // Save to cache
    DataCache.set('stokKaos', data);
    
    return data;
  } catch (error) {
    console.error("Error getting stok:", error);
    // Return cached data as fallback if available
    const cached = DataCache.cache['stokKaos'];
    if (cached) {
      console.log('⚠️ Error fetching, using stale cache');
      return cached;
    }
    return {};
  }
}

// Save single stok item
async function saveStokItem(stokData) {
  try {
    const pushRef = db.ref('stokKaos').push();
    const id = pushRef.key;
    await pushRef.set({
      ...stokData,
      id: id,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    // Soft invalidate cache - data tetap tersedia sebagai fallback
    DataCache.softInvalidate('stokKaos');
    return id;
  } catch (error) {
    console.error("Error saving stok:", error);
    throw error;
  }
}

// Update stok item
async function updateStokItem(id, updates) {
  try {
    const snapshot = await db.ref(`stokKaos/${id}`).once('value');
    const existing = snapshot.val();
    
    // Track Firebase download
    if (existing) FirebaseUsageTracker.trackRead(existing);
    
    if (existing) {
      await db.ref(`stokKaos/${id}`).set({
        ...existing,
        ...updates,
        updatedAt: Date.now()
      });
      // Invalidate cache
      DataCache.invalidate('stokKaos');
    }
  } catch (error) {
    console.error("Error updating stok:", error);
    throw error;
  }
}

// Update stok quantity only (without changing updatedAt - for manual +/- adjustments)
async function updateStokQuantityOnly(id, newJumlah) {
  try {
    console.log("📝 Updating stok quantity only:");
    console.log("  - Stok ID:", id);
    console.log("  - New Jumlah:", newJumlah);
    
    // Get existing stok data first
    const snapshot = await db.ref(`stokKaos/${id}`).once('value');
    const existing = snapshot.val();
    
    // Track Firebase download
    if (existing) FirebaseUsageTracker.trackRead(existing);
    
    if (!existing) {
      console.error("❌ Stok not found:", id);
      console.log("💡 Checking all available stok IDs...");
      const allStok = await getAllStok();
      console.log("📊 Available stok IDs:", Object.keys(allStok));
      return false;
    }
    
    console.log("  - Current data:", existing);
    
    // Update only jumlah field, keep everything else the same
    await db.ref(`stokKaos/${id}`).set({
      ...existing,
      jumlah: newJumlah
      // Note: NOT updating updatedAt so it stays in same position
    });
    
    // Verify the save
    const verifySnapshot = await db.ref(`stokKaos/${id}`).once('value');
    const verifiedData = verifySnapshot.val();
    
    // Track Firebase download for verification
    if (verifiedData) FirebaseUsageTracker.trackRead(verifiedData);
    
    console.log("  - Verified data after save:", verifiedData);
    
    if (verifiedData && verifiedData.jumlah === newJumlah) {
      console.log("✅ Stok quantity updated and verified successfully");
      // Invalidate cache
      DataCache.invalidate('stokKaos');
      return true;
    } else {
      console.error("❌ Verification failed - saved value doesn't match");
      console.error("  - Expected:", newJumlah);
      console.error("  - Got:", verifiedData ? verifiedData.jumlah : "null");
      return false;
    }
  } catch (error) {
    console.error("❌ Error updating stok quantity:", error);
    return false;
  }
}

// Delete stok item
async function deleteStokItem(id) {
  try {
    await db.ref(`stokKaos/${id}`).remove();
    // Invalidate cache
    DataCache.invalidate('stokKaos');
  } catch (error) {
    console.error("Error deleting stok:", error);
    throw error;
  }
}

// Reduce stok quantity (for production use)
async function reduceStokQuantity(id, qty, invoiceInfo = {}) {
  try {
    console.log("🔍 Reducing stok:", id, "by", qty);
    const snapshot = await db.ref(`stokKaos/${id}`).once('value');
    const stok = snapshot.val();
    
    // Track Firebase download
    if (stok) FirebaseUsageTracker.trackRead(stok);
    
    console.log("📦 Current stok data:", stok);
    
    if (!stok) {
      console.error("❌ Stok not found with ID:", id);
      console.log("💡 Checking if stok exists in database...");
      const allStok = await getAllStok();
      const stokIds = Object.keys(allStok);
      console.log("📊 Total available stok items:", stokIds.length);
      if (stokIds.length > 0) {
        console.log("📊 Sample stok IDs:", stokIds.slice(0, 5));
      }
      
      await modernAlert(
        `❌ Stok dengan ID tersebut tidak ditemukan di database.<br><br>` +
        `<strong>ID yang dicari:</strong> ${id}<br>` +
        `<strong>Total stok tersedia:</strong> ${stokIds.length} items<br><br>` +
        `<small>Kemungkinan stok ini sudah dihapus atau dibuat sebelum import data terakhir.</small>`,
        "Stok Tidak Ditemukan",
        "warning"
      );
      return false;
    }
    
    if (stok.jumlah < qty) {
      console.error("❌ Insufficient stock. Required:", qty, "Available:", stok.jumlah);
      return false;
    }
    
    const newJumlah = stok.jumlah - qty;
    console.log("✅ New jumlah will be:", newJumlah);
    await updateStokItem(id, { jumlah: newJumlah });
    console.log("✅ Stok reduced successfully");
    
    // Invalidate stok cache so UI updates
    DataCache.invalidate('stokKaos');
    
    // Save transaction history (item terjual)
    await saveStokTransaction(id, stok, qty, invoiceInfo);
    
    return true;
  } catch (error) {
    console.error("Error reducing stok:", error);
    return false;
  }
}

// Save stok transaction history (item terjual)
async function saveStokTransaction(stokId, stokData, qty, invoiceInfo) {
  try {
    const transRef = db.ref('stokTransactions').push();
    await transRef.set({
      id: transRef.key,
      stokId: stokId,
      warna: stokData.warna,
      ukuran: stokData.ukuran,
      jenis: stokData.jenis,
      gramasi: stokData.gramasi,
      lengan: stokData.lengan,
      quantity: qty,
      type: "keluar", // item keluar dari stok
      invoice: invoiceInfo.invoice || "",
      customer: invoiceInfo.customer || "",
      note: invoiceInfo.note || "Diambil untuk produksi",
      createdAt: Date.now()
    });
    console.log("✅ Stok transaction saved:", transRef.key);
    
    // Soft invalidate cache - data tetap tersedia sebagai fallback
    DataCache.softInvalidate('stokTransactions');
    
    return transRef.key;
  } catch (error) {
    console.error("Error saving stok transaction:", error);
    return null;
  }
}

// Get all stok transactions (with aggressive caching to save Firebase)
// DIOPTIMASI: Cache aktif - data transaksi tidak perlu selalu fresh
async function getAllStokTransactions(forceRefresh = false) {
  try {
    // OPTIMASI: Gunakan cache untuk hemat Firebase bandwidth
    if (!forceRefresh) {
      const cached = DataCache.get('stokTransactions');
      if (cached) {
        console.log('💰 Hemat Firebase: menggunakan cache stokTransactions');
        return cached;
      }
    }
    
    const snapshot = await db.ref('stokTransactions').once('value');
    const data = snapshot.val() || {};
    
    // Track Firebase download
    if (Object.keys(data).length > 0) FirebaseUsageTracker.trackRead(data);
    
    // SIMPAN KE CACHE - hemat bandwidth untuk request berikutnya
    DataCache.set('stokTransactions', data);
    
    return data;
  } catch (error) {
    console.error("Error getting stok transactions:", error);
    // Return cached data as fallback if available
    const cached = DataCache.cache['stokTransactions'];
    if (cached) {
      console.log('⚠️ Error fetching, using stale cache');
      return cached;
    }
    return {};
  }
}

// Find matching stok for production
async function findMatchingStok(warna, gramasi, jenis, ukuran) {
  const allStok = await getAllStok();
  const matches = [];
  
  for (const [id, stok] of Object.entries(allStok)) {
    if (stok.jumlah > 0) {
      let match = true;
      if (warna && stok.warna.toLowerCase() !== warna.toLowerCase()) match = false;
      if (gramasi && stok.gramasi !== gramasi) match = false;
      if (jenis && stok.jenis.toLowerCase() !== jenis.toLowerCase()) match = false;
      if (ukuran && stok.ukuran.toLowerCase() !== ukuran.toLowerCase()) match = false;
      
      if (match) {
        matches.push({ id, ...stok });
      }
    }
  }
  
  return matches;
}

// Render stok terjual (transaction history) list
async function renderStokTerjualList(container) {
  if (!container) return;
  
  container.innerHTML = `
    <div style="text-align: center; padding: 40px 20px; color: #64748b;">
      <span style="font-size: 2em;">⏳</span>
      <p style="margin: 10px 0 0 0;">Memuat riwayat transaksi...</p>
    </div>
  `;
  
  const transactions = await getAllStokTransactions();
  const transArray = Object.entries(transactions).map(([id, data]) => ({ id, ...data }));
  
  // Sort by date descending
  transArray.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  
  if (transArray.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 60px 20px;">
        <div style="font-size: 3em; margin-bottom: 16px; opacity: 0.5;">🛒</div>
        <h3 style="color: #64748b; font-weight: 600; margin: 0 0 10px 0;">Belum Ada Transaksi</h3>
        <p style="color: #94a3b8; margin: 0;">Item yang diambil dari stok untuk produksi akan muncul di sini.</p>
      </div>
    `;
    return;
  }
  
  let html = `
    <div style="margin-bottom: 16px;">
      <span style="font-weight: 600; color: #1e293b;">Total: ${transArray.length} transaksi</span>
    </div>
    <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: linear-gradient(135deg, #ef4444, #dc2626);">
            <th style="padding: 12px; text-align: left; color: white; font-weight: 600; font-size: 0.85em;">WAKTU</th>
            <th style="padding: 12px; text-align: left; color: white; font-weight: 600; font-size: 0.85em;">WARNA</th>
            <th style="padding: 12px; text-align: center; color: white; font-weight: 600; font-size: 0.85em;">UKURAN</th>
            <th style="padding: 12px; text-align: center; color: white; font-weight: 600; font-size: 0.85em;">JENIS</th>
            <th style="padding: 12px; text-align: center; color: white; font-weight: 600; font-size: 0.85em;">GRAMASI</th>
            <th style="padding: 12px; text-align: center; color: white; font-weight: 600; font-size: 0.85em;">QTY</th>
            <th style="padding: 12px; text-align: left; color: white; font-weight: 600; font-size: 0.85em;">INVOICE</th>
            <th style="padding: 12px; text-align: center; color: white; font-weight: 600; font-size: 0.85em;">AKSI</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  transArray.forEach((trans, idx) => {
    const date = new Date(trans.createdAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    const time = new Date(trans.createdAt).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    });
    
    const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    
    html += `
      <tr style="background: ${rowBg}; border-bottom: 1px solid #e2e8f0; transition: all 0.2s;" onmouseover="this.style.background='#fef2f2'" onmouseout="this.style.background='${rowBg}'">
        <td style="padding: 10px 12px; font-size: 0.8em; color: #64748b;">
          ${date}<br>
          <span style="color: #94a3b8; font-size: 0.9em;">${time}</span>
        </td>
        <td style="padding: 10px 12px; font-weight: 600; color: #1e293b; font-size: 0.9em;">${trans.warna}</td>
        <td style="padding: 10px 12px; text-align: center; font-weight: 700; font-size: 0.95em; color: #ef4444;">${trans.ukuran}</td>
        <td style="padding: 10px 12px; text-align: center; font-size: 0.8em; color: #64748b;">${trans.jenis || "-"}</td>
        <td style="padding: 10px 12px; text-align: center; font-size: 0.8em; color: #64748b;">${trans.gramasi || "-"}</td>
        <td style="padding: 10px 12px; text-align: center; font-weight: 800; font-size: 1.1em; color: #ef4444;">-${trans.quantity}</td>
        <td style="padding: 10px 12px; font-size: 0.8em; color: #64748b;">
          ${trans.invoice ? `<div style="font-weight: 600; color: #1e293b;">${trans.invoice}</div>` : '-'}
          ${trans.customer ? `<div style="font-size: 0.9em; color: #94a3b8;">${trans.customer}</div>` : ''}
        </td>
        <td style="padding: 10px 12px; text-align: center;">
          <button class="retur-stok-btn" 
            data-trans-id="${trans.id}"
            data-stok-id="${trans.stokId}"
            data-warna="${trans.warna}"
            data-ukuran="${trans.ukuran}"
            data-jenis="${trans.jenis || ''}"
            data-gramasi="${trans.gramasi || ''}"
            data-lengan="${trans.lengan || ''}"
            data-quantity="${trans.quantity}"
            style="background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.75em; font-weight: 600; transition: all 0.2s; white-space: nowrap;"
            onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 8px rgba(16,185,129,0.3)'"
            onmouseout="this.style.transform='none'; this.style.boxShadow='none'">
            ←© Retur
          </button>
        </td>
      </tr>
    `;
  });
  
  html += `
        </tbody>
      </table>
    </div>
  `;
  
  container.innerHTML = html;
  
  // Add event listeners for retur buttons
  container.querySelectorAll('.retur-stok-btn').forEach(btn => {
    btn.onclick = async () => {
      const transId = btn.dataset.transId;
      const stokId = btn.dataset.stokId;
      const warna = btn.dataset.warna;
      const ukuran = btn.dataset.ukuran;
      const jenis = btn.dataset.jenis;
      const gramasi = btn.dataset.gramasi;
      const lengan = btn.dataset.lengan;
      const quantity = parseInt(btn.dataset.quantity);
      
      const confirmed = await showPopup({
        title: "Retur Item Terjual?",
        message: `Kembalikan <strong>${quantity} pcs ${warna} ${ukuran}</strong> ke stok?<br><small>Stok akan bertambah kembali.</small>`,
        type: "confirm",
        showCancel: true,
        confirmText: "Ya, Retur",
        cancelText: "Batal"
      });
      
      if (confirmed) {
        try {
          // Check if stock still exists by getting fresh data
          const snapshot = await db.ref(`stokKaos/${stokId}`).once('value');
          const currentStok = snapshot.val();
          const stokExists = !!currentStok;
          let targetStokId = stokId;
          
          if (!stokExists) {
            // Stock was deleted, try to find matching one
            const allStok = await getAllStok();
            const matchingStok = Object.entries(allStok).find(([id, s]) => 
              s.warna === warna && 
              s.ukuran === ukuran && 
              s.jenis === jenis && 
              s.gramasi === gramasi &&
              s.lengan === lengan
            );
            
            if (matchingStok) {
              targetStokId = matchingStok[0];
            } else {
              // Create new stock entry
              const newStokData = {
                warna: warna,
                ukuran: ukuran,
                jenis: jenis || 'DEWASA',
                gramasi: gramasi || '24S',
                lengan: lengan || 'PENDEK',
                jumlah: quantity
              };
              targetStokId = await saveStokItem(newStokData);
              
              await showPopup({
                title: "BERHASIL",
                message: `Item berhasil diretur dan stok baru dibuat (${quantity} pcs).`,
                type: "success"
              });
              
              // Delete transaction record and exit
              await db.ref(`stokTransactions/${transId}`).remove();
              
              // Refresh both panels
              const stokContainer = document.getElementById('stok-container');
              if (stokContainer && stokContainer.style.display === 'block') {
                await renderStokPage(stokContainer);
              }
              return;
            }
          }
          
          // Get fresh current quantity
          const freshSnapshot = await db.ref(`stokKaos/${targetStokId}`).once('value');
          const freshStok = freshSnapshot.val();
          if (freshStok) {
            const currentQty = freshStok.jumlah || 0;
            await updateStokItem(targetStokId, { jumlah: currentQty + quantity });
          }
          
          // Reset status in shopping lists (if this item was taken from daftar belanja)
          const queue = await getAllProductionQueue();
          let foundAndUpdated = false;
          
          for (const queueItem of queue) {
            if (!queueItem.shoppingLists) continue;
            
            let updated = false;
            
            // Loop through all shopping lists
            Object.keys(queueItem.shoppingLists).forEach((stageIndex) => {
              const shoppingList = queueItem.shoppingLists[stageIndex];
              
              shoppingList.forEach((shopItem) => {
                // Check if this shopping item has stok details matching this transaction
                if (shopItem.stokDetails && Array.isArray(shopItem.stokDetails)) {
                  const beforeLength = shopItem.stokDetails.length;
                  
                  // Remove matching details
                  shopItem.stokDetails = shopItem.stokDetails.filter(detail => 
                    !(detail.stokId === stokId &&
                      detail.warna === warna &&
                      detail.ukuran === ukuran &&
                      detail.quantity === quantity)
                  );
                  
                  // If we removed something
                  if (shopItem.stokDetails.length < beforeLength) {
                    // Update stokQuantity
                    shopItem.stokQuantity = (shopItem.stokQuantity || 0) - quantity;
                    if (shopItem.stokQuantity < 0) shopItem.stokQuantity = 0;
                    
                    // If no more stok details, reset everything
                    if (shopItem.stokDetails.length === 0) {
                      shopItem.stokTaken = false;
                      shopItem.stokQuantity = 0;
                      delete shopItem.stokDetails;
                      
                      // Restore original quantity if it exists
                      if (shopItem.originalQuantity !== undefined) {
                        shopItem.quantity = shopItem.originalQuantity;
                        delete shopItem.originalQuantity;
                      }
                    }
                    
                    updated = true;
                    foundAndUpdated = true;
                  }
                }
              });
            });
            
            if (updated) {
              await updateProductionQueueItem(queueItem.key, {
                shoppingLists: queueItem.shoppingLists
              });
            }
          }
          
          // Delete transaction record
          await db.ref(`stokTransactions/${transId}`).remove();
          
          await showPopup({
            title: "BERHASIL",
            message: `Item berhasil diretur ke stok (+${quantity} pcs).<br><small>Status di daftar belanja juga telah direset.</small>`,
            type: "success"
          });
          
          // Refresh both panels
          const stokContainer = document.getElementById('stok-container');
          if (stokContainer && stokContainer.style.display === 'block') {
            await renderStokPage(stokContainer);
          }
          
          // Refresh daftar belanja if open
          const shoppingListContainer = document.getElementById('shopping-list-container');
          if (shoppingListContainer && shoppingListContainer.style.display === 'block') {
            await renderAllShoppingLists();
          }
        } catch (error) {
          await showPopup({
            title: "ERROR",
            message: "Gagal meretur item: " + error.message,
            type: "error"
          });
        }
      }
    };
  });
}

// Stok color options
// Stok colors - user input based, stored in localStorage
let STOK_COLORS = [];

// Auto-import colors from CSV file
async function importColorsFromCSV() {
  try {
    const response = await fetch('warna kaos.csv');
    if (!response.ok) {
      console.log("CSV file not found, skipping auto-import");
      return false;
    }
    const csvText = await response.text();
    
    // Parse CSV
    const lines = csvText.split('\n');
    const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
    let importedCount = 0;
    
    // Skip header row (line 0)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line === ',,') continue;
      
      const parts = line.split(',');
      if (parts.length >= 3) {
        const colorName = parts[1].trim().toUpperCase();
        const colorHex = parts[2].trim().toUpperCase();
        
        if (colorName && colorHex && colorHex.startsWith('#')) {
          colorData[colorName] = colorHex;
          importedCount++;
        }
      }
    }
    
    if (importedCount > 0) {
      // Save to localStorage
      localStorage.setItem("stokColorData", JSON.stringify(colorData));
      
      // Update STOK_COLORS array
      STOK_COLORS = Object.keys(colorData);
      localStorage.setItem("stokCustomColors", JSON.stringify(STOK_COLORS));
      
      console.log(`✅ Auto-imported ${importedCount} colors from CSV`);
      return true;
    }
    return false;
  } catch (error) {
    console.log("Error auto-importing colors from CSV:", error);
    return false;
  }
}

// Load colors from localStorage and auto-import from CSV
async function loadCustomColors() {
  try {
    // Always try to import from CSV first to get latest colors
    await importColorsFromCSV();
    
    // Load from new color data structure
    const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
    STOK_COLORS = Object.keys(colorData);
    
    // If no colors in new structure, try old structure
    if (STOK_COLORS.length === 0) {
      const saved = localStorage.getItem("stokCustomColors");
      if (saved) {
        STOK_COLORS = JSON.parse(saved);
      }
    }
    
    console.log(`📋 Loaded ${STOK_COLORS.length} colors`);
  } catch (e) {
    console.log("Error loading custom colors:", e);
  }
}

// Save new color to localStorage
function saveCustomColor(colorName) {
  try {
    if (!STOK_COLORS.includes(colorName)) {
      STOK_COLORS.push(colorName);
      localStorage.setItem("stokCustomColors", JSON.stringify(STOK_COLORS));
    }
  } catch (e) {
    console.log("Error saving custom color:", e);
  }
}

// Initialize colors from localStorage (will be called async in DOMContentLoaded)
// loadCustomColors() is now async, so initial call here loads synchronously
// The async version will be called in DOMContentLoaded for full CSV import
(async () => {
  await loadCustomColors();
})();

// Stok gramasi options
const STOK_GRAMASI = ["24S", "30S", "20S", "16S"];

// Stok jenis options
const STOK_JENIS = ["DEWASA", "ANAK", "OVERSIZE", "HOODIE", "ZIPPER", "LAINNYA"];

// Stok ukuran options - sampai 7XL seperti di nota
const STOK_UKURAN = {
  "ANAK": ["XS", "S", "M", "L", "XL", "XXL"],
  "DEWASA": ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "7XL"],
  "OVERSIZE": ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "7XL"],
  "HOODIE": ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "7XL"],
  "ZIPPER": ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "7XL"],
  "LAINNYA": ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "7XL"]
};

// Stok lengan options
const STOK_LENGAN = ["PENDEK", "PANJANG", "PANJANG RIB", "3/4", "7/8", "NO LENGAN", "LAINNYA"];

// ========== SHARE STOK TO WHATSAPP ==========
async function shareStokToWhatsApp() {
  showLoading("Mempersiapkan link share stok...");
  
  try {
    // Get all stock data
    const allStok = await getAllStok();
    
    // Filter valid items (with warna and jumlah > 0)
    const validStokArray = [];
    for (const [id, data] of Object.entries(allStok)) {
      if (data.warna && data.jumlah > 0) {
        validStokArray.push({ id, ...data });
      }
    }
    
    if (validStokArray.length === 0) {
      hideLoading();
      await showPopup({
        title: "Tidak Ada Stok",
        message: "Tidak ada stok kaos yang tersedia untuk di-share.",
        type: "warning"
      });
      return;
    }
    
    // Sort by color name
    validStokArray.sort((a, b) => (a.warna || '').localeCompare(b.warna || ''));
    
    // Prepare share data
    const shareData = {
      items: validStokArray.map(s => ({
        warna: s.warna,
        ukuran: s.ukuran,
        jenis: s.jenis || 'DEWASA',
        lengan: s.lengan || 'PENDEK',
        gramasi: s.gramasi || '24S',
        jumlah: s.jumlah,
        colorHex: s.colorHex || getColorHex(s.warna)
      })),
      totalJenis: validStokArray.length,
      totalQty: validStokArray.reduce((sum, s) => sum + (s.jumlah || 0), 0),
      updatedAt: Date.now()
    };
    
    // Check if Firebase is available
    let useFirebase = false;
    if (typeof firebase !== "undefined" && typeof createShareLink === "function") {
      try {
        if (typeof initializeFirebase === "function") {
          initializeFirebase();
        }
        useFirebase = true;
      } catch (err) {
        console.warn("Firebase initialization failed, using fallback:", err);
      }
    }
    
    let finalShareUrl = "";
    
    if (useFirebase) {
      try {
        const shortId = await createShareLink("stok", shareData);
        const baseUrl = window.location.origin + window.location.pathname.replace("index.html", "");
        finalShareUrl = `${baseUrl}share.html?s=${shortId}`;
        console.log("✅ Firebase stok link created:", finalShareUrl);
      } catch (firebaseError) {
        console.error("Firebase error, falling back:", firebaseError);
        useFirebase = false;
      }
    }
    
    if (!useFirebase) {
      // Fallback: encode data in URL
      const compressedData = {
        i: shareData.items,
        tj: shareData.totalJenis,
        tq: shareData.totalQty,
        u: shareData.updatedAt
      };
      const encodedData = btoa(JSON.stringify(compressedData));
      const baseUrl = window.location.origin + window.location.pathname.replace("index.html", "");
      finalShareUrl = `${baseUrl}share.html#stok/${encodedData}`;
      console.log("ℹ️ Fallback stok link created:", finalShareUrl.substring(0, 100) + "...");
    }
    
    hideLoading();
    
    // Create WhatsApp message
    const waMessage = `Halo! 👋

Berikut adalah *DAFTAR STOK KAOS POLOS* yang tersedia di *NAMA VENDORMU*:

📦 *Total Jenis:* ${shareData.totalJenis} jenis
👕 *Total Qty:* ${shareData.totalQty} pcs

🔗 *Lihat Detail Lengkap (Realtime):*
${finalShareUrl}

_Link di atas menampilkan stok terbaru secara realtime._

---
*NAMA VENDORMU*
ALAMAT WORKSHOPMU
WhatsApp: 08123456789`;

    const encodedMessage = encodeURIComponent(waMessage);
    const waUrl = `https://wa.me/?text=${encodedMessage}`;
    
    // Show success popup with options
    const result = await showPopup({
      title: "Link Stok Siap! 🎉",
      message: `
        <div style="text-align: center; margin-bottom: 16px;">
          <div style="font-size: 3em; margin-bottom: 12px;">📦</div>
          <p style="margin: 0 0 8px 0;"><strong>${shareData.totalJenis} jenis stok</strong> siap di-share</p>
          <p style="margin: 0; color: #64748b; font-size: 0.9em;">Total ${shareData.totalQty} pcs tersedia</p>
        </div>
        <div style="background: #f1f5f9; border-radius: 8px; padding: 12px; margin-top: 12px;">
          <p style="margin: 0; font-size: 0.85em; color: #475569;">
            ✅ Customer hanya bisa <strong>melihat</strong>, tidak bisa edit<br>
            ✅ Stok update <strong>realtime</strong> otomatis<br>
            ✅ Link berlaku 30 hari
          </p>
        </div>
      `,
      type: "success",
      confirmText: "Kirim via WhatsApp",
      cancelText: "Salin Link",
      showCancel: true
    });
    
    if (result) {
      // Open WhatsApp
      window.open(waUrl, "_blank");
    } else {
      // Copy link to clipboard
      try {
        await navigator.clipboard.writeText(finalShareUrl);
        await showPopup({
          title: "Berhasil",
          message: "Link stok berhasil disalin ke clipboard!",
          type: "success"
        });
      } catch (clipError) {
        // Fallback copy method
        const textArea = document.createElement("textarea");
        textArea.value = finalShareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        await showPopup({
          title: "Berhasil",
          message: "Link stok berhasil disalin!",
          type: "success"
        });
      }
    }
    
  } catch (error) {
    hideLoading();
    console.error("Error sharing stok:", error);
    await showPopup({
      title: "Error",
      message: "Gagal membuat link share: " + error.message,
      type: "error"
    });
  }
}

function showStokPage() {
  showLoading("Memuat data stok...");
  // Hide other containers
  const homePage = document.getElementById("home-page");
  const invoiceMainContent = document.querySelector(".invoice-main-content");
  const prodContainer = document.getElementById("production-container");
  const shoppingContainer = document.getElementById("shopping-list-container");
  const supplierContainer = document.getElementById("supplier-container");
  const customerContainer = document.getElementById("customer-container");
  const modal = document.getElementById("modal");
  const backBtn = document.getElementById("back-home-btn");

  if (homePage) homePage.style.display = "none";
  if (invoiceMainContent) invoiceMainContent.style.display = "none";
  if (prodContainer) prodContainer.style.display = "none";
  if (shoppingContainer) shoppingContainer.style.display = "none";
  if (supplierContainer) supplierContainer.style.display = "none";
  if (customerContainer) customerContainer.style.display = "none";
  if (modal) modal.style.display = "none";
  if (backBtn) backBtn.style.display = "block";

  // Show page close button
  const closeBtn = document.getElementById("page-close-btn");
  if (closeBtn) closeBtn.style.display = "flex";

  // Check if stok container exists, if not create it
  let stokContainer = document.getElementById("stok-container");
  if (!stokContainer) {
    stokContainer = document.createElement("div");
    stokContainer.id = "stok-container";
    stokContainer.className = "stok-container";
    document.body.appendChild(stokContainer);
  }

  stokContainer.style.display = "block";
  
  // Render stok page
  renderStokPage(stokContainer).finally(() => {
    hideLoading();
  });
}

async function renderStokPage(container) {
  // Ensure colors are loaded from CSV before rendering
  await loadCustomColors();
  
  const allStok = await getAllStok();
  
  // Filter: only items with valid warna AND jumlah > 0
  // Auto-delete items with 0 stock or no warna
  const validStokArray = [];
  const itemsToDelete = [];
  
  for (const [id, data] of Object.entries(allStok)) {
    if (!data.warna || data.jumlah === 0 || data.jumlah === undefined) {
      itemsToDelete.push(id);
    } else {
      validStokArray.push({ id, ...data });
    }
  }
  
  // Delete invalid/empty items in background
  for (const id of itemsToDelete) {
    deleteStokItem(id).catch(err => console.log('Auto-delete stok error:', err));
  }
  
  const stokArray = validStokArray;
  
  // Sort by updatedAt descending
  stokArray.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  
  // Calculate summary
  const summary = {
    totalItems: stokArray.length,
    totalQty: stokArray.reduce((sum, s) => sum + (s.jumlah || 0), 0)
  };

  container.innerHTML = `
    <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
      <div style="background: white; border-radius: 20px; padding: 30px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);">
        <!-- Modern Header -->
        <div class="modern-page-header">
          <div class="header-left">
            <div class="header-icon" style="background: linear-gradient(135deg, #8b5cf6, #7c3aed);">
              <img src="assets/images/clothes.gif" alt="Stok" style="width: 28px; height: 28px;">
            </div>
            <div class="header-info">
              <h2>Manajemen Stok Kaos</h2>
              <p class="header-subtitle">${summary.totalItems} jenis • ${summary.totalQty} total pcs</p>
            </div>
          </div>
          <div class="header-actions">
            <button id="share-stok-btn" class="header-action-btn" style="background: linear-gradient(135deg, #25D366, #128C7E); margin-right: 10px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                <polyline points="16 6 12 2 8 6"></polyline>
                <line x1="12" y1="2" x2="12" y2="15"></line>
              </svg>
              Share Stok
            </button>
            <button id="manage-colors-btn" class="header-action-btn" style="background: linear-gradient(135deg, #f59e0b, #d97706); margin-right: 10px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 2v20M2 12h20"></path>
              </svg>
              Atur Warna
            </button>
            <button id="add-stok-btn" class="header-action-btn primary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Tambah Stok
            </button>
          </div>
        </div>
        
        <!-- Summary Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; margin-bottom: 24px;">
          <div style="background: #f8fafc; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 40px; height: 40px; background: rgba(139, 92, 246, 0.15); border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 1.2em;">📦</span>
              </div>
              <div>
                <div style="font-size: 1.5em; font-weight: 700; color: #8b5cf6;">${summary.totalItems}</div>
                <div style="font-size: 0.8em; color: #64748b;">Jenis Stok</div>
              </div>
            </div>
          </div>
          <div style="background: #f8fafc; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 40px; height: 40px; background: rgba(16, 185, 129, 0.15); border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 1.2em;">👕</span>
              </div>
              <div>
                <div style="font-size: 1.5em; font-weight: 700; color: #10b981;">${summary.totalQty}</div>
                <div style="font-size: 0.8em; color: #64748b;">Total Qty</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab Buttons -->
        <div style="display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px;">
          <button id="stok-tab-stok" class="stok-tab-btn active" style="padding: 10px 20px; border: none; background: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">
            📦 Stok Barang
          </button>
          <button id="stok-tab-terjual" class="stok-tab-btn" style="padding: 10px 20px; border: none; background: #f1f5f9; color: #64748b; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;">
            🛒 Item Terjual
          </button>
        </div>

        <!-- Panel Stok -->
        <div id="stok-panel-stok">
        <!-- Filter Row - 3 Kolom -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px;">
          <input type="text" id="stok-search" placeholder="🔍 Cari warna, ukuran..." style="padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 0.95em; outline: none; transition: all 0.2s;" onfocus="this.style.borderColor='#8b5cf6'" onblur="this.style.borderColor='#e2e8f0'">
          <div style="display: flex; gap: 8px;">
            <select id="stok-filter-jenis" style="flex: 1; padding: 12px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 0.95em; cursor: pointer; outline: none;">
              <option value="">Jenis</option>
              ${STOK_JENIS.map(j => `<option value="${j}">${j}</option>`).join("")}
            </select>
            <select id="stok-filter-lengan" style="flex: 1; padding: 12px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 0.95em; cursor: pointer; outline: none;">
              <option value="">Lengan</option>
              ${STOK_LENGAN.map(l => `<option value="${l}">${l}</option>`).join("")}
            </select>
          </div>
          <select id="stok-filter-gramasi" style="padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 10px; font-size: 0.95em; cursor: pointer; outline: none;">
            <option value="">Gramasi</option>
            ${STOK_GRAMASI.map(g => `<option value="${g}">${g}</option>`).join("")}
          </select>
        </div>
        
        <!-- Content -->
        ${stokArray.length === 0 ? `
          <div style="text-align: center; padding: 60px 20px;">
            <div style="font-size: 4em; margin-bottom: 16px; opacity: 0.5;">👕</div>
            <h3 style="color: #64748b; font-weight: 600; margin: 0 0 10px 0;">Belum Ada Stok</h3>
            <p style="color: #94a3b8; margin: 0;">Klik tombol "Tambah Stok" untuk menambahkan stok kaos polos.</p>
          </div>
        ` : `
          <!-- Stok Table -->
          <div style="overflow-x: auto;">
            <table id="stok-cards-grid" style="width: 100%; border-collapse: collapse; font-size: 0.9em;">
              <thead style="background: #f1f5f9;">
                <tr>
                  <th style="padding: 12px 10px; text-align: left; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Warna</th>
                  <th style="padding: 12px 8px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Ukuran</th>
                  <th style="padding: 12px 8px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Jenis</th>
                  <th style="padding: 12px 8px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Lengan</th>
                  <th style="padding: 12px 8px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Gramasi</th>
                  <th style="padding: 12px 8px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Qty</th>
                  <th style="padding: 12px 10px; text-align: center; font-weight: 600; color: #475569; border-bottom: 2px solid #e2e8f0;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${stokArray.map((stok, i) => {
                  const colorHex = stok.colorHex || getColorHex(stok.warna);
                  return `
                  <tr class="stok-card" data-id="${stok.id}" data-jenis="${stok.jenis || 'DEWASA'}" data-lengan="${stok.lengan || 'PENDEK'}" data-gramasi="${stok.gramasi || '24S'}" 
                      style="background: ${i % 2 === 0 ? '#fff' : '#f8fafc'}; border-bottom: 1px solid #e2e8f0; transition: background 0.15s;"
                      onmouseover="this.style.background='#f0f9ff'" onmouseout="this.style.background='${i % 2 === 0 ? '#fff' : '#f8fafc'}'">
                    <td style="padding: 10px;">
                      <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 24px; height: 24px; background: ${colorHex}; border-radius: 4px; flex-shrink: 0; border: 1px solid rgba(0,0,0,0.1);"></div>
                        <span style="font-weight: 600; color: #1e293b;">${stok.warna}</span>
                      </div>
                    </td>
                    <td style="padding: 10px 8px; text-align: center;"><span style="background: ${colorHex}; color: ${isColorLight(colorHex) ? '#1e293b' : '#fff'}; font-weight: 700; padding: 4px 12px; border-radius: 6px; font-size: 0.95em;">${stok.ukuran || '-'}</span></td>
                    <td style="padding: 10px 8px; text-align: center; color: #64748b;">${stok.jenis || 'DEWASA'}</td>
                    <td style="padding: 10px 8px; text-align: center; color: #64748b;">${stok.lengan || 'PENDEK'}</td>
                    <td style="padding: 10px 8px; text-align: center; color: #64748b;">${stok.gramasi || '24S'}</td>
                    <td style="padding: 10px 8px; text-align: center;"><span style="font-size: 1.1em; font-weight: 800; color: #1e293b;">${stok.jumlah}</span></td>
                    <td style="padding: 8px 10px; text-align: center;">
                      <button class="stok-adjust-btn" data-id="${stok.id}" data-jumlah="${stok.jumlah}" data-warna="${stok.warna}" data-ukuran="${stok.ukuran || '-'}" 
                              style="padding: 6px 14px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8em; font-weight: 600;">
                        ± Atur
                      </button>
                    </td>
                  </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
        </div>
        
        <!-- Panel Item Terjual -->
        <div id="stok-panel-terjual" style="display: none;">
          <div id="stok-terjual-list" style="background: #f8fafc; border-radius: 12px; padding: 16px;">
            <div style="text-align: center; padding: 40px 20px; color: #64748b;">
              <span style="font-size: 2em;">⏳</span>
              <p style="margin: 10px 0 0 0;">Memuat riwayat transaksi...</p>
            </div>
          </div>
        </div>
        
      </div>
    </div>
    
    <style>
      #add-stok-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(139,92,246,0.4); }
      .stok-adjust-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(139,92,246,0.5); }
      .stok-tab-btn:hover { background: #e2e8f0; color: #1e293b; }
      .stok-tab-btn.active { background: #8b5cf6 !important; color: white !important; }
      .stok-card:hover .stok-adjust-btn { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
    </style>
  `;

  // Add event listeners
  setupStokEventListeners(container);
}

function getColorHex(colorName) {
  // Handle undefined/null colorName
  if (!colorName || typeof colorName !== 'string') {
    return '#6b7280'; // Default gray color
  }
  
  // First check custom colors from color management
  const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
  if (colorData[colorName.toUpperCase()]) {
    return colorData[colorName.toUpperCase()];
  }
  
  const colorMap = {
    "Putih": "#ffffff",
    "PUTIH": "#ffffff",
    "Hitam": "#1a1a1a",
    "HITAM": "#1a1a1a",
    "Navy": "#1e3a5f",
    "NAVY": "#1e3a5f",
    "Merah": "#dc2626",
    "MERAH": "#dc2626",
    "Biru": "#2563eb",
    "BIRU": "#2563eb",
    "Hijau": "#16a34a",
    "HIJAU": "#16a34a",
    "Kuning": "#eab308",
    "KUNING": "#eab308",
    "Orange": "#ea580c",
    "ORANGE": "#ea580c",
    "Abu-abu": "#6b7280",
    "ABU-ABU": "#6b7280",
    "Maroon": "#7f1d1d",
    "MAROON": "#7f1d1d",
    "Pink": "#ec4899",
    "PINK": "#ec4899",
    "Ungu": "#7c3aed",
    "UNGU": "#7c3aed",
    "Coklat": "#78350f",
    "COKLAT": "#78350f",
    "Cream": "#fef3c7",
    "CREAM": "#fef3c7",
    "Tosca": "#14b8a6",
    "TOSCA": "#14b8a6",
    "Sage": "#9dc183",
    "SAGE": "#9dc183",
    "Olive": "#808000",
    "OLIVE": "#808000",
    "Mustard": "#ffdb58",
    "MUSTARD": "#ffdb58",
    "Burgundy": "#800020",
    "BURGUNDY": "#800020",
    "Coral": "#ff7f50",
    "CORAL": "#ff7f50",
    "Lavender": "#e6e6fa",
    "LAVENDER": "#e6e6fa",
    "Mint": "#98ff98",
    "MINT": "#98ff98",
    "Salmon": "#fa8072",
    "SALMON": "#fa8072",
    "Teal": "#008080",
    "TEAL": "#008080",
    "Peach": "#ffcba4",
    "PEACH": "#ffcba4",
    "Dusty Pink": "#d4a5a5",
    "DUSTY PINK": "#d4a5a5",
    "Army": "#4b5320",
    "ARMY": "#4b5320",
    "Gold": "#ffd700",
    "GOLD": "#ffd700",
    "Silver": "#c0c0c0",
    "SILVER": "#c0c0c0",
    "Rose": "#ff007f",
    "ROSE": "#ff007f",
    "Lilac": "#c8a2c8",
    "LILAC": "#c8a2c8",
    "Khaki": "#c3b091",
    "KHAKI": "#c3b091",
    "Charcoal": "#36454f",
    "CHARCOAL": "#36454f",
    "Mocca": "#967969",
    "MOCCA": "#967969",
    "Terracotta": "#e2725b",
    "TERRACOTTA": "#e2725b"
  };
  
  if (colorMap[colorName]) {
    return colorMap[colorName];
  }
  
  // Generate a color based on the color name hash for unknown colors
  let hash = 0;
  for (let i = 0; i < colorName.length; i++) {
    hash = colorName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 65%, 50%)`;
}

// Check if a color is light (for text contrast)
function isColorLight(hexColor) {
  // Handle undefined/null
  if (!hexColor || typeof hexColor !== 'string') {
    return false;
  }
  
  // Handle HSL colors
  if (hexColor.startsWith('hsl')) {
    const match = hexColor.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (match) {
      return parseInt(match[3]) > 55;
    }
    return false;
  }
  
  // Handle hex colors
  let hex = hexColor.replace('#', '');
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

// Update stock card in-place without re-rendering the entire page
function updateStokCardInPlace(container, id, newJumlah) {
  // If stock is 0, remove the card and delete from database
  if (newJumlah === 0) {
    const card = container.querySelector(`.stok-card[data-id="${id}"]`);
    if (card) {
      card.style.transition = 'all 0.3s';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.8)';
      setTimeout(() => {
        card.remove();
        deleteStokItem(id).catch(err => console.log('Delete stok error:', err));
        updateStokSummary(container);
      }, 300);
    }
    return;
  }
  
  const card = container.querySelector(`.stok-card[data-id="${id}"]`);
  if (!card) return;
  
  // Find the quantity display element - look for the span with font-weight: 800 in the Qty column
  // Table format uses font-size: 1.1em, older card format used 1.8em
  const qtyDisplay = card.querySelector('span[style*="font-weight: 800"]');
  if (qtyDisplay) {
    qtyDisplay.textContent = newJumlah;
  }
  
  // Update the adjust button's data-jumlah attribute
  const adjustBtn = card.querySelector('.stok-adjust-btn');
  if (adjustBtn) {
    adjustBtn.dataset.jumlah = newJumlah;
  }
  
  // Update summary cards
  updateStokSummary(container);
}

// Show modal for adjusting stock quantity with +/- and confirm
function showStokAdjustModal(container, id, currentJumlah, warna, ukuran) {
  // Remove existing modal
  const existing = document.getElementById("stok-adjust-modal");
  if (existing) existing.remove();
  
  let tempJumlah = currentJumlah;
  
  const modal = document.createElement("div");
  modal.id = "stok-adjust-modal";
  modal.className = "stok-form-modal-overlay";
  modal.innerHTML = `
    <div class="stok-form-modal" style="max-width: 360px; padding: 24px;">
      <div class="stok-form-header" style="margin-bottom: 20px;">
        <h2 style="font-size: 1.2em; margin: 0;">ATUR STOK</h2>
        <button class="stok-adjust-close" style="background: none; border: none; cursor: pointer; padding: 4px; display: flex; align-items: center; justify-content: center;"><img src="assets/images/delete.png" style="width: 20px; height: 20px;" alt="Tutup"></button>
      </div>
      
      <div style="text-align: center; margin-bottom: 20px;">
        <div style="font-weight: 700; color: #1e293b; font-size: 1.1em; margin-bottom: 4px;">${warna}</div>
        <div style="color: #64748b; font-size: 0.9em;">Ukuran: ${ukuran}</div>
      </div>
      
      <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 24px;">
        <button id="stok-adj-minus" style="width: 48px; height: 48px; border: 2px solid #e2e8f0; background: white; color: #64748b; border-radius: 12px; cursor: pointer; font-size: 1.5em; font-weight: 700; transition: all 0.2s;">−</button>
        <div style="text-align: center;">
          <input type="number" id="stok-adj-input" value="${currentJumlah}" min="0" style="width: 80px; text-align: center; font-size: 2em; font-weight: 800; color: #1e293b; border: 2px solid #e2e8f0; border-radius: 12px; padding: 8px; outline: none;">
          <div style="font-size: 0.75em; color: #94a3b8; margin-top: 4px;">Stok saat ini: ${currentJumlah}</div>
        </div>
        <button id="stok-adj-plus" style="width: 48px; height: 48px; border: 2px solid #e2e8f0; background: white; color: #64748b; border-radius: 12px; cursor: pointer; font-size: 1.5em; font-weight: 700; transition: all 0.2s;">+</button>
      </div>
      
      <div id="stok-adj-diff" style="text-align: center; margin-bottom: 20px; min-height: 24px;"></div>
      
      <div style="display: flex; gap: 12px;">
        <button id="stok-adj-cancel" style="flex: 1; padding: 14px; background: #f1f5f9; color: #64748b; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.2s;">BATAL</button>
        <button id="stok-adj-confirm" style="flex: 1; padding: 14px; background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">SIMPAN</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.add("visible"));
  
  const input = modal.querySelector("#stok-adj-input");
  const minusBtn = modal.querySelector("#stok-adj-minus");
  const plusBtn = modal.querySelector("#stok-adj-plus");
  const diffDisplay = modal.querySelector("#stok-adj-diff");
  const confirmBtn = modal.querySelector("#stok-adj-confirm");
  const cancelBtn = modal.querySelector("#stok-adj-cancel");
  const closeBtn = modal.querySelector(".stok-adjust-close");
  
  function updateDiffDisplay() {
    const val = parseInt(input.value) || 0;
    const diff = val - currentJumlah;
    if (diff > 0) {
      diffDisplay.innerHTML = `<span style="color: #10b981; font-weight: 600;">+${diff} pcs</span>`;
    } else if (diff < 0) {
      diffDisplay.innerHTML = `<span style="color: #ef4444; font-weight: 600;">${diff} pcs</span>`;
    } else {
      diffDisplay.innerHTML = `<span style="color: #94a3b8;">Tidak ada perubahan</span>`;
    }
  }
  
  updateDiffDisplay();
  
  minusBtn.onclick = () => {
    const val = parseInt(input.value) || 0;
    if (val > 0) {
      input.value = val - 1;
      updateDiffDisplay();
    }
  };
  
  plusBtn.onclick = () => {
    const val = parseInt(input.value) || 0;
    input.value = val + 1;
    updateDiffDisplay();
  };
  
  input.oninput = () => {
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0) {
      input.value = 0;
    }
    updateDiffDisplay();
  };
  
  const closeModal = () => {
    modal.classList.add("closing");
    setTimeout(() => modal.remove(), 200);
  };
  
  closeBtn.onclick = closeModal;
  cancelBtn.onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
  
  confirmBtn.onclick = async () => {
    const newJumlah = parseInt(input.value) || 0;
    if (newJumlah === currentJumlah) {
      closeModal();
      return;
    }
    
    confirmBtn.disabled = true;
    confirmBtn.textContent = "MENYIMPAN...";
    
    console.log("💾 Starting manual stok adjustment:");
    console.log("  - Stok ID:", id);
    console.log("  - Current:", currentJumlah);
    console.log("  - New:", newJumlah);
    console.log("  - Warna:", warna);
    console.log("  - Ukuran:", ukuran);
    
    try {
      const success = await updateStokQuantityOnly(id, newJumlah);
      if (!success) {
        throw new Error("Gagal menyimpan ke database");
      }
      
      console.log("✅ Save successful, updating UI...");
      closeModal();
      updateStokCardInPlace(container, id, newJumlah);
      
      const diff = newJumlah - currentJumlah;
      await showPopup({
        title: "Berhasil",
        message: `Stok ${warna} ${ukuran} berhasil diubah (${diff > 0 ? '+' : ''}${diff} pcs)`,
        type: "success"
      });
    } catch (error) {
      console.error("❌ Error updating stock:", error);
      await showPopup({
        title: "Error",
        message: "Gagal mengubah stok: " + error.message,
        type: "error"
      });
      confirmBtn.disabled = false;
      confirmBtn.textContent = "SIMPAN";
    }
  };
  
  // Focus input
  setTimeout(() => input.select(), 100);
}

// Update the summary cards at the top of the stock page
async function updateStokSummary(container) {
  const allStok = await getAllStok();
  
  // Only count valid items (with warna and jumlah > 0)
  const validStok = Object.values(allStok).filter(s => s.warna && s.jumlah > 0);
  
  const totalItems = validStok.length;
  const totalQty = validStok.reduce((sum, s) => sum + (s.jumlah || 0), 0);
  
  // Find and update the summary cards
  const summaryCards = container.querySelectorAll('div[style*="display: grid"][style*="minmax(150px, 1fr)"] > div');
  if (summaryCards.length >= 2) {
    // Total Items (first card)
    const totalItemsEl = summaryCards[0].querySelector('div[style*="font-size: 1.5em"]');
    if (totalItemsEl) totalItemsEl.textContent = totalItems;
    
    // Total Qty (second card)
    const totalQtyEl = summaryCards[1].querySelector('div[style*="font-size: 1.5em"]');
    if (totalQtyEl) totalQtyEl.textContent = totalQty;
  }
  
  // Also update the header subtitle
  const headerSubtitle = container.querySelector('p[style*="color: #64748b"]');
  if (headerSubtitle) {
    headerSubtitle.textContent = `${totalItems} jenis • ${totalQty} total pcs`;
  }
}

function setupStokEventListeners(container) {
  // Tab switching
  const tabStok = container.querySelector("#stok-tab-stok");
  const tabTerjual = container.querySelector("#stok-tab-terjual");
  const panelStok = container.querySelector("#stok-panel-stok");
  const panelTerjual = container.querySelector("#stok-panel-terjual");

  if (tabStok) {
    tabStok.onclick = () => {
      tabStok.classList.add("active");
      tabStok.style.background = "#8b5cf6";
      tabStok.style.color = "white";
      tabTerjual.classList.remove("active");
      tabTerjual.style.background = "#f1f5f9";
      tabTerjual.style.color = "#64748b";
      panelStok.style.display = "";
      panelTerjual.style.display = "none";
    };
  }

  if (tabTerjual) {
    tabTerjual.onclick = async () => {
      tabTerjual.classList.add("active");
      tabTerjual.style.background = "#8b5cf6";
      tabTerjual.style.color = "white";
      tabStok.classList.remove("active");
      tabStok.style.background = "#f1f5f9";
      tabStok.style.color = "#64748b";
      panelStok.style.display = "none";
      panelTerjual.style.display = "";
      
      // Render item terjual
      await renderStokTerjualList(container.querySelector("#stok-terjual-list"));
    };
  }

  // Add stok button
  const addBtn = container.querySelector("#add-stok-btn");
  if (addBtn) {
    addBtn.onclick = () => showStokFormModal();
  }

  // Share stok button
  const shareStokBtn = container.querySelector("#share-stok-btn");
  if (shareStokBtn) {
    shareStokBtn.onclick = () => shareStokToWhatsApp();
  }

  // Manage colors button
  const manageColorsBtn = container.querySelector("#manage-colors-btn");
  if (manageColorsBtn) {
    manageColorsBtn.onclick = () => showColorManagementModal();
  }

  // Search and filter
  const searchInput = container.querySelector("#stok-search");
  const filterJenis = container.querySelector("#stok-filter-jenis");
  const filterLengan = container.querySelector("#stok-filter-lengan");
  const filterGramasi = container.querySelector("#stok-filter-gramasi");

  const applyFilters = () => {
    const searchTerm = searchInput?.value.toLowerCase() || "";
    const jenis = filterJenis?.value || "";
    const lengan = filterLengan?.value || "";
    const gramasi = filterGramasi?.value || "";
    
    const cards = container.querySelectorAll(".stok-card");
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const cardJenis = (card.getAttribute("data-jenis") || "").toUpperCase();
      const cardLengan = (card.getAttribute("data-lengan") || "PENDEK").toUpperCase();
      const cardGramasi = card.getAttribute("data-gramasi") || "";
      
      let show = true;
      if (searchTerm && !text.includes(searchTerm)) show = false;
      if (jenis && cardJenis !== jenis.toUpperCase()) show = false;
      if (lengan && cardLengan !== lengan.toUpperCase()) show = false;
      if (gramasi && cardGramasi !== gramasi) show = false;
      
      card.style.display = show ? "" : "none";
    });
  };

  if (searchInput) searchInput.oninput = applyFilters;
  if (filterJenis) filterJenis.onchange = applyFilters;
  if (filterLengan) filterLengan.onchange = applyFilters;
  if (filterGramasi) filterGramasi.onchange = applyFilters;

  // Adjust stock button - opens modal with +/- controls and confirm
  container.querySelectorAll(".stok-adjust-btn").forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.id;
      const currentJumlah = parseInt(btn.dataset.jumlah) || 0;
      const warna = btn.dataset.warna || '';
      const ukuran = btn.dataset.ukuran || '';
      showStokAdjustModal(container, id, currentJumlah, warna, ukuran);
    };
  });
}

// Function to show color management modal
function showColorManagementModal() {
  // Remove existing modal
  const existing = document.getElementById("color-management-modal");
  if (existing) existing.remove();

  // Load custom colors from localStorage or use default structure
  const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
  
  const modal = document.createElement("div");
  modal.id = "color-management-modal";
  modal.className = "stok-form-modal-overlay";
  modal.innerHTML = `
    <div class="stok-form-modal" style="max-width: 700px; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column;">
      <div class="stok-form-header">
        <h2>ATUR WARNA KAOS</h2>
        <button class="stok-form-close" style="display: flex; align-items: center; justify-content: center;">
          <img src="assets/images/delete.png" style="width: 20px; height: 20px;" alt="Tutup">
        </button>
      </div>
      
      <div style="padding: 20px; flex: 1; overflow-y: auto;">
        <!-- Add New Color Form -->
        <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin-bottom: 20px; border: 2px dashed #cbd5e1;">
          <h3 style="margin: 0 0 16px 0; font-size: 1em; color: #475569;">➕ Tambah Warna Baru</h3>
          <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 12px; align-items: end;">
            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 0.85em; font-weight: 600; color: #64748b;">NAMA WARNA</label>
              <input type="text" id="new-color-name" placeholder="Contoh: MERAH MAROON" 
                     style="width: 100%; padding: 12px; border: 2px solid #e2e8f0; border-radius: 8px; font-size: 0.95em; text-transform: uppercase;">
            </div>
            <div>
              <label style="display: block; margin-bottom: 6px; font-size: 0.85em; font-weight: 600; color: #64748b;">KODE WARNA</label>
              <input type="color" id="new-color-hex" value="#8b5cf6" 
                     style="width: 100%; height: 48px; padding: 0; border: 2px solid #e2e8f0; border-radius: 8px; cursor: pointer;">
            </div>
            <button id="add-new-color-btn" style="height: 48px; padding: 0 20px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; white-space: nowrap;">
              + Tambah
            </button>
          </div>
        </div>

        <!-- Color List -->
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h3 style="margin: 0; font-size: 1em; color: #475569;">📋 Daftar Warna Terdaftar</h3>
            <button id="import-csv-colors-btn" style="padding: 8px 16px; background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; border-radius: 8px; font-size: 0.85em; font-weight: 600; cursor: pointer;">
              📋 Import dari CSV
            </button>
          </div>
          <div id="color-list" style="display: grid; gap: 8px;">
            <!-- Colors will be rendered here -->
          </div>
        </div>
      </div>

      <div style="padding: 20px; border-top: 1px solid #e2e8f0; background: #f8fafc;">
        <button class="stok-form-cancel" style="width: 100%;">TUTUP</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Animate in
  requestAnimationFrame(() => {
    modal.classList.add("visible");
  });

  // Close handlers
  const closeModal = () => {
    modal.classList.add("closing");
    setTimeout(() => {
      modal.remove();
      // Refresh stok page if currently viewing it
      const stokContainer = document.querySelector(".stok-container");
      if (stokContainer && stokContainer.style.display === "block") {
        renderStokPage(stokContainer);
      }
    }, 200);
  };

  modal.querySelector(".stok-form-close").onclick = closeModal;
  modal.querySelector(".stok-form-cancel").onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  // Render color list
  function renderColorList() {
    const colorListContainer = modal.querySelector("#color-list");
    const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
    const colors = Object.entries(colorData);

    if (colors.length === 0) {
      colorListContainer.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: #94a3b8;">
          <div style="font-size: 3em; margin-bottom: 12px; opacity: 0.5;">🎨</div>
          <p style="margin: 0;">Belum ada warna terdaftar. Tambahkan warna baru di atas.</p>
        </div>
      `;
      return;
    }

    colorListContainer.innerHTML = colors.map(([colorName, colorHex]) => `
      <div style="background: white; border-radius: 10px; padding: 12px 16px; border: 2px solid #e2e8f0; display: flex; align-items: center; gap: 12px; transition: all 0.2s;" 
           onmouseover="this.style.borderColor='#8b5cf6'" onmouseout="this.style.borderColor='#e2e8f0'">
        <div style="width: 48px; height: 48px; background: ${colorHex}; border-radius: 8px; box-shadow: 0 2px 8px ${colorHex}44; flex-shrink: 0;"></div>
        <div style="flex: 1;">
          <div style="font-weight: 700; color: #1e293b; font-size: 0.95em;">${colorName}</div>
          <div style="font-size: 0.8em; color: #64748b; font-family: monospace;">${colorHex}</div>
        </div>
        <button class="delete-color-btn" data-color="${colorName}" 
                style="width: 36px; height: 36px; background: #fee2e2; color: #dc2626; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;"
                onmouseover="this.style.background='#dc2626'; this.style.color='white';" 
                onmouseout="this.style.background='#fee2e2'; this.style.color='#dc2626';">
          ✕
        </button>
      </div>
    `).join("");

    // Delete handlers
    modal.querySelectorAll(".delete-color-btn").forEach(btn => {
      btn.onclick = async () => {
        const colorName = btn.dataset.color;
        const confirmed = await showPopup({
          title: "Hapus Warna?",
          message: `Hapus warna "${colorName}" dari daftar?`,
          type: "confirm",
          showCancel: true,
          confirmText: "Hapus",
          cancelText: "Batal"
        });

        if (confirmed) {
          const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
          delete colorData[colorName];
          localStorage.setItem("stokColorData", JSON.stringify(colorData));
          
          // Update STOK_COLORS array
          STOK_COLORS = Object.keys(colorData);
          localStorage.setItem("stokCustomColors", JSON.stringify(STOK_COLORS));
          
          renderColorList();
          
          await showPopup({
            title: "BERHASIL",
            message: "Warna berhasil dihapus.",
            type: "success"
          });
        }
      };
    });
  }

  renderColorList();

  // Import CSV colors handler
  const importCsvBtn = modal.querySelector("#import-csv-colors-btn");
  importCsvBtn.onclick = async () => {
    try {
      const response = await fetch('warna kaos.csv');
      const csvText = await response.text();
      
      // Parse CSV
      const lines = csvText.split('\n');
      const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
      let importedCount = 0;
      
      // Skip header row (line 0)
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line === ',,') continue;
        
        const parts = line.split(',');
        if (parts.length >= 3) {
          const colorName = parts[1].trim().toUpperCase();
          const colorHex = parts[2].trim().toUpperCase();
          
          if (colorName && colorHex && colorHex.startsWith('#')) {
            colorData[colorName] = colorHex;
            importedCount++;
          }
        }
      }
      
      // Save to localStorage
      localStorage.setItem("stokColorData", JSON.stringify(colorData));
      
      // Update STOK_COLORS array
      STOK_COLORS = Object.keys(colorData);
      localStorage.setItem("stokCustomColors", JSON.stringify(STOK_COLORS));
      
      // Refresh list
      renderColorList();
      
      await showPopup({
        title: "BERHASIL",
        message: `${importedCount} warna berhasil diimport dari CSV.`,
        type: "success"
      });
    } catch (error) {
      await showPopup({
        title: "ERROR",
        message: "Gagal mengimport warna dari CSV: " + error.message,
        type: "error"
      });
    }
  };

  // Add new color handler
  const addColorBtn = modal.querySelector("#add-new-color-btn");
  const colorNameInput = modal.querySelector("#new-color-name");
  const colorHexInput = modal.querySelector("#new-color-hex");

  addColorBtn.onclick = async () => {
    const colorName = colorNameInput.value.trim().toUpperCase();
    const colorHex = colorHexInput.value;

    if (!colorName) {
      await modernAlert("Nama warna tidak boleh kosong.", "Input Tidak Valid", "warning");
      colorNameInput.focus();
      return;
    }

    // Check if color already exists
    const colorData = JSON.parse(localStorage.getItem("stokColorData") || "{}");
    if (colorData[colorName]) {
      const confirmed = await showPopup({
        title: "Warna Sudah Ada",
        message: `Warna "${colorName}" sudah terdaftar. Perbarui kode warnanya?`,
        type: "confirm",
        showCancel: true,
        confirmText: "Perbarui",
        cancelText: "Batal"
      });

      if (!confirmed) return;
    }

    // Save color
    colorData[colorName] = colorHex;
    localStorage.setItem("stokColorData", JSON.stringify(colorData));
    
    // Update STOK_COLORS array
    STOK_COLORS = Object.keys(colorData);
    localStorage.setItem("stokCustomColors", JSON.stringify(STOK_COLORS));

    // Clear inputs
    colorNameInput.value = "";
    colorHexInput.value = "#8b5cf6";

    // Refresh list
    renderColorList();

    await showPopup({
      title: "BERHASIL",
      message: `Warna "${colorName}" berhasil ditambahkan.`,
      type: "success"
    });
  };

  // Allow Enter key to add color
  colorNameInput.onkeypress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addColorBtn.click();
    }
  };
}

async function showStokFormModal(editData = null) {
  // Ensure colors are loaded before showing form
  await loadCustomColors();
  
  // Remove existing modal
  const existing = document.getElementById("stok-form-modal");
  if (existing) existing.remove();

  const isEdit = editData !== null;
  const selectedJenis = (editData?.jenis || "DEWASA").toUpperCase();
  const ukuranOptions = STOK_UKURAN[selectedJenis] || STOK_UKURAN["DEWASA"];
  
  // Default color atau warna dari editData
  const defaultColorHex = editData?.colorHex || '#8b5cf6';

  const modal = document.createElement("div");
  modal.id = "stok-form-modal";
  modal.className = "stok-form-modal-overlay";
  modal.innerHTML = `
    <div class="stok-form-modal" style="max-width: 500px;">
      <div class="stok-form-header">
        <h2>${isEdit ? "EDIT STOK" : "TAMBAH STOK BARU"}</h2>
        <button class="stok-form-close" style="display: flex; align-items: center; justify-content: center;"><img src="assets/images/delete.png" style="width: 20px; height: 20px;" alt="Tutup"></button>
      </div>
      <form id="stok-form" class="stok-form">
        <!-- WARNA -->
        <div class="stok-form-group" style="margin-bottom: 16px;">
          <label>NAMA WARNA <span class="required">*</span></label>
          <input type="text" name="warna" id="stok-warna-input" list="stok-warna-list" 
                 placeholder="KETIK WARNA KAOS..." 
                 value="${editData?.warna || ''}" 
                 autocomplete="off"
                 required
                 style="text-transform: uppercase; font-size: 1.1em; padding: 14px 16px; font-weight: 700; width: 100%; box-sizing: border-box; letter-spacing: 1px;">
          <datalist id="stok-warna-list">
            ${STOK_COLORS.map(c => `<option value="${c}">`).join("")}
          </datalist>
          <div style="font-size: 0.8em; color: #64748b; margin-top: 6px;">💡 Gunakan tombol "Atur Warna" untuk mendaftarkan warna baru</div>
        </div>
        
        <!-- ROW 1: JENIS, LENGAN, UKURAN -->
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px;">
          <div class="stok-form-group">
            <label>JENIS</label>
            <select name="jenis" id="stok-jenis-select" required style="padding: 12px;">
              ${STOK_JENIS.map(j => `<option value="${j}" ${(editData?.jenis || '').toUpperCase() === j ? "selected" : ""}>${j}</option>`).join("")}
            </select>
            <input type="text" name="jenisManual" id="stok-jenis-manual" placeholder="Ketik jenis..." 
                   style="display: none; margin-top: 8px; padding: 12px; border: 2px solid #e2e8f0; border-radius: 8px; text-transform: uppercase;">
          </div>
          <div class="stok-form-group">
            <label>LENGAN</label>
            <select name="lengan" id="stok-lengan-select" required style="padding: 12px;">
              ${STOK_LENGAN.map(l => `<option value="${l}" ${(editData?.lengan || '').toUpperCase() === l ? "selected" : ""}>${l}</option>`).join("")}
            </select>
            <input type="text" name="lenganManual" id="stok-lengan-manual" placeholder="Ketik lengan..." 
                   style="display: none; margin-top: 8px; padding: 12px; border: 2px solid #e2e8f0; border-radius: 8px; text-transform: uppercase;">
          </div>
          <div class="stok-form-group">
            <label>UKURAN</label>
            <select name="ukuran" id="stok-ukuran-select" required style="padding: 12px;">
              ${ukuranOptions.map(u => `<option value="${u}" ${editData?.ukuran === u ? "selected" : ""}>${u}</option>`).join("")}
            </select>
          </div>
        </div>
        
        <!-- ROW 2: GRAMASI, JUMLAH -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;">
          <div class="stok-form-group">
            <label>GRAMASI</label>
            <select name="gramasi" required style="padding: 12px;">
              ${STOK_GRAMASI.map(g => `<option value="${g}" ${editData?.gramasi === g ? "selected" : ""}>${g}</option>`).join("")}
            </select>
          </div>
          <div class="stok-form-group">
            <label>JUMLAH</label>
            <input type="number" name="jumlah" min="0" value="${editData?.jumlah || 0}" required style="padding: 12px; font-size: 1.1em; font-weight: 600;">
          </div>
        </div>
        
        <div class="stok-form-actions">
          <button type="button" class="stok-form-cancel">BATAL</button>
          <button type="submit" class="stok-form-submit">${isEdit ? "SIMPAN" : "TAMBAH"}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  // Animate in
  requestAnimationFrame(() => {
    modal.classList.add("visible");
  });

  // Jenis change handler - update ukuran options and show/hide manual input
  const jenisSelect = modal.querySelector("#stok-jenis-select");
  const ukuranSelect = modal.querySelector("#stok-ukuran-select");
  const jenisManualInput = modal.querySelector("#stok-jenis-manual");
  
  jenisSelect.onchange = () => {
    const newJenis = jenisSelect.value.toUpperCase();
    
    // Show manual input if LAINNYA selected
    if (newJenis === "LAINNYA") {
      jenisManualInput.style.display = "block";
      jenisManualInput.required = true;
    } else {
      jenisManualInput.style.display = "none";
      jenisManualInput.required = false;
      jenisManualInput.value = "";
    }
    
    const newOptions = STOK_UKURAN[newJenis] || STOK_UKURAN["DEWASA"];
    ukuranSelect.innerHTML = newOptions.map(u => `<option value="${u}">${u}</option>`).join("");
  };

  // Lengan change handler - show/hide manual input
  const lenganSelect = modal.querySelector("#stok-lengan-select");
  const lenganManualInput = modal.querySelector("#stok-lengan-manual");
  
  lenganSelect.onchange = () => {
    const newLengan = lenganSelect.value.toUpperCase();
    
    // Show manual input if LAINNYA selected
    if (newLengan === "LAINNYA") {
      lenganManualInput.style.display = "block";
      lenganManualInput.required = true;
    } else {
      lenganManualInput.style.display = "none";
      lenganManualInput.required = false;
      lenganManualInput.value = "";
    }
  };
  
  // Trigger on load if edit mode has LAINNYA
  if (editData?.jenis === "LAINNYA") {
    jenisManualInput.style.display = "block";
    jenisManualInput.required = true;
  }
  if (editData?.lengan === "LAINNYA") {
    lenganManualInput.style.display = "block";
    lenganManualInput.required = true;
  }

  // Close handlers
  const closeModal = () => {
    modal.classList.add("closing");
    setTimeout(() => modal.remove(), 200);
  };

  modal.querySelector(".stok-form-close").onclick = closeModal;
  modal.querySelector(".stok-form-cancel").onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
  
  // Form submit
  const form = modal.querySelector("#stok-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    // Make color UPPERCASE
    let warnaInputVal = formData.get("warna").trim().toUpperCase();
    
    // Get jenis value - use manual input if LAINNYA selected
    let jenisValue = formData.get("jenis").toUpperCase();
    if (jenisValue === "LAINNYA") {
      const manualJenis = formData.get("jenisManual").trim().toUpperCase();
      if (!manualJenis) {
        await modernAlert("Harap isi jenis manual.", "Input Tidak Lengkap", "warning");
        return;
      }
      jenisValue = manualJenis;
    }
    
    // Get lengan value - use manual input if LAINNYA selected
    let lenganValue = formData.get("lengan").toUpperCase();
    if (lenganValue === "LAINNYA") {
      const manualLengan = formData.get("lenganManual").trim().toUpperCase();
      if (!manualLengan) {
        await modernAlert("Harap isi lengan manual.", "Input Tidak Lengkap", "warning");
        return;
      }
      lenganValue = manualLengan;
    }
    
    const stokData = {
      warna: warnaInputVal,
      gramasi: formData.get("gramasi"),
      jenis: jenisValue,
      lengan: lenganValue,
      ukuran: formData.get("ukuran"),
      jumlah: parseInt(formData.get("jumlah")) || 0
    };

    // Save new color if not in list (add to simple list for autocomplete)
    if (!STOK_COLORS.includes(stokData.warna)) {
      saveCustomColor(stokData.warna);
    }

    showLoading("Menyimpan stok...");
    try {
      if (isEdit) {
        await updateStokItem(editData.id, stokData);
        showPopup({
          title: "BERHASIL",
          message: "STOK BERHASIL DIPERBARUI.",
          type: "success"
        });
      } else {
        // Check if same stok already exists
        const allStok = await getAllStok();
        const duplicate = Object.values(allStok).find(s => 
          s.warna === stokData.warna && 
          s.gramasi === stokData.gramasi && 
          s.jenis === stokData.jenis && 
          s.lengan === stokData.lengan &&
          s.ukuran === stokData.ukuran
        );
        
        if (duplicate) {
          const confirmAdd = await showPopup({
            title: "Stok Sudah Ada",
            message: `Stok dengan spesifikasi yang sama sudah ada (${duplicate.jumlah} pcs). Apakah Anda ingin menambahkan ke stok yang ada?`,
            type: "confirm",
            showCancel: true,
            confirmText: "Ya, Tambahkan",
            cancelText: "Batal"
          });
          
          if (confirmAdd) {
            const existingId = Object.keys(allStok).find(k => allStok[k] === duplicate);
            await updateStokItem(existingId, { jumlah: duplicate.jumlah + stokData.jumlah });
          } else {
            return;
          }
        } else {
          await saveStokItem(stokData);
        }
        
        showPopup({
          title: "Berhasil",
          message: "Stok baru berhasil ditambahkan.",
          type: "success"
        });
      }

      hideLoading();
      closeModal();
      const container = document.getElementById("stok-container");
      if (container) renderStokPage(container);
    } catch (error) {
      hideLoading();
      showPopup({
        title: "Error",
        message: "Gagal menyimpan stok: " + error.message,
        type: "error"
      });
    }
  };
}

// Function to show stok picker modal (for production integration)
async function showStokPickerModal(onSelect) {
  const allStok = await getAllStok();
  const stokArray = Object.entries(allStok)
    .map(([id, data]) => ({ id, ...data }))
    .filter(s => s.jumlah > 0);

  if (stokArray.length === 0) {
    showPopup({
      title: "Stok Kosong",
      message: "Tidak ada stok kaos yang tersedia. Silakan tambahkan stok terlebih dahulu.",
      type: "warning"
    });
    return;
  }

  const modal = document.createElement("div");
  modal.id = "stok-picker-modal";
  modal.className = "stok-form-modal-overlay";
  modal.innerHTML = `
    <div class="stok-form-modal stok-picker-modal">
      <div class="stok-form-header">
        <h2>Pilih dari Stok</h2>
        <button class="stok-form-close" style="display: flex; align-items: center; justify-content: center;"><img src="assets/images/delete.png" style="width: 20px; height: 20px;" alt="Tutup"></button>
      </div>
      <div class="stok-picker-content">
        <div class="stok-picker-filter">
          <input type="text" id="stok-picker-search" placeholder="Cari stok..." class="stok-search-input">
        </div>
        <div class="stok-picker-list">
          ${stokArray.map(stok => `
            <div class="stok-picker-item" data-id="${stok.id}">
              <div class="stok-picker-info">
                <span class="stok-color-dot" style="background-color: ${getColorHex(stok.warna)};"></span>
                <span class="stok-picker-name">${stok.warna} - ${stok.gramasi} - ${stok.jenis} - ${stok.ukuran}</span>
              </div>
              <div class="stok-picker-qty">
                <span class="stok-picker-available">${stok.jumlah} tersedia</span>
                <input type="number" class="stok-picker-input" min="1" max="${stok.jumlah}" value="1" placeholder="Qty">
                <button class="stok-picker-select-btn" data-id="${stok.id}">Ambil</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  requestAnimationFrame(() => modal.classList.add("visible"));

  // Close handlers
  const closeModal = () => {
    modal.classList.add("closing");
    setTimeout(() => modal.remove(), 200);
  };

  modal.querySelector(".stok-form-close").onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  // Search filter
  const searchInput = modal.querySelector("#stok-picker-search");
  searchInput.oninput = () => {
    const term = searchInput.value.toLowerCase();
    modal.querySelectorAll(".stok-picker-item").forEach(item => {
      const text = item.textContent.toLowerCase();
      item.style.display = text.includes(term) ? "" : "none";
    });
  };

  // Select buttons
  modal.querySelectorAll(".stok-picker-select-btn").forEach(btn => {
    btn.onclick = async () => {
      const id = btn.dataset.id;
      const item = btn.closest(".stok-picker-item");
      const qtyInput = item.querySelector(".stok-picker-input");
      const qty = parseInt(qtyInput.value) || 1;
      
      const stok = stokArray.find(s => s.id === id);
      if (stok && qty > 0 && qty <= stok.jumlah) {
        // Reduce stok
        await reduceStokQuantity(id, qty);
        
        if (onSelect) {
          onSelect({
            stokId: id,
            warna: stok.warna,
            gramasi: stok.gramasi,
            jenis: stok.jenis,
            ukuran: stok.ukuran,
            qty: qty
          });
        }
        
        closeModal();
        showPopup({
          title: "Berhasil",
          message: `${qty} pcs kaos ${stok.warna} ${stok.ukuran} diambil dari stok.`,
          type: "success"
        });
      } else {
        showPopup({
          title: "Error",
          message: "Jumlah tidak valid atau melebihi stok tersedia.",
          type: "error"
        });
      }
    };
  });
}

// Export functions for global use
window.getAllStok = getAllStok;
window.findMatchingStok = findMatchingStok;
window.reduceStokQuantity = reduceStokQuantity;
window.showStokPickerModal = showStokPickerModal;
window.getAllStokTransactions = getAllStokTransactions;
window.saveStokTransaction = saveStokTransaction;
window.renderStokTerjualList = renderStokTerjualList;

// === EXPORT & IMPORT JSON FUNCTIONS ===

function getGoogleDriveClientId() {
  const fromStorage = (
    localStorage.getItem("googleDriveClientId") || ""
  ).trim();
  if (fromStorage) return fromStorage;
  const fromConfig =
    typeof window !== "undefined" &&
    typeof window.GOOGLE_DRIVE_CLIENT_ID === "string"
      ? window.GOOGLE_DRIVE_CLIENT_ID.trim()
      : "";
  return fromConfig;
}

function getGoogleDriveScopes() {
  const fromStorage = (localStorage.getItem("googleDriveScopes") || "").trim();
  if (fromStorage) {
    // Guardrail: for non-technical users, ignore scopes that don't include Drive permission
    // (common cause of 403 insufficientPermissions)
    if (/drive\./i.test(fromStorage)) return fromStorage;
  }
  const fromConfig =
    typeof window !== "undefined" &&
    typeof window.GOOGLE_DRIVE_SCOPES === "string"
      ? window.GOOGLE_DRIVE_SCOPES.trim()
      : "";
  if (fromConfig && /drive\./i.test(fromConfig)) return fromConfig;
  return "https://www.googleapis.com/auth/drive.file";
}

async function readGoogleApiErrorText(res) {
  try {
    const contentType =
      (res.headers && res.headers.get && res.headers.get("content-type")) || "";
    if (contentType.includes("application/json")) {
      const json = await res.json();
      const message = json?.error?.message || json?.error_description || "";
      const reason = json?.error?.errors?.[0]?.reason || "";
      const status = json?.error?.status || "";
      const compact = [status, reason, message].filter(Boolean).join(" | ");
      return compact || JSON.stringify(json);
    }
  } catch (_) {
    // ignore
  }
  try {
    return await res.text();
  } catch (_) {
    return "";
  }
}

function explainDrive403(text) {
  const t = String(text || "");
  const lower = t.toLowerCase();

  if (
    lower.includes("accessnotconfigured") ||
    lower.includes("api has not been used") ||
    lower.includes("enable it")
  ) {
    return (
      "Google Drive API belum diaktifkan di Google Cloud Project Anda.\n\n" +
      "Solusi:\n" +
      "1) Google Cloud Console > APIs & Services > Library\n" +
      "2) Cari 'Google Drive API' > Enable\n"
    );
  }

  if (
    lower.includes("insufficientpermissions") ||
    lower.includes("forbidden") ||
    lower.includes("permission")
  ) {
    return (
      "Akses ditolak (permission kurang). Biasanya karena scope Drive belum benar atau Google belum minta izin Drive.\n\n" +
      "Solusi cepat:\n" +
      "- Coba pilih 'Pilih akun lain' saat Export/Import (agar muncul izin lagi)\n" +
      "- Jika masih gagal, ulangi dan pastikan Anda menekan Izinkan (Allow)\n" +
      "- Pastikan scope default Drive dipakai (aplikasi ini pakai drive.file)\n"
    );
  }

  return (
    "Google menolak akses ke Drive (403).\n\n" +
    "Cek 2 hal paling umum:\n" +
    "1) Drive API sudah Enabled\n" +
    "2) Anda login dengan akun yang benar dan memberi izin Drive\n"
  );
}

function getGoogleDriveBackupPrefix() {
  const fromStorage = (
    localStorage.getItem("googleDriveBackupPrefix") || ""
  ).trim();
  if (fromStorage) return fromStorage;
  const fromConfig =
    typeof window !== "undefined" &&
    typeof window.GOOGLE_DRIVE_BACKUP_PREFIX === "string"
      ? window.GOOGLE_DRIVE_BACKUP_PREFIX.trim()
      : "";
  return fromConfig || "KANVASMERCH";
}

function isGoogleDriveConfigured() {
  return getGoogleDriveClientId().length > 0;
}

function getSavedBackupEmailTo() {
  return (localStorage.getItem("backupEmailTo") || "").trim();
}

async function ensureBackupEmailTo() {
  const existing = getSavedBackupEmailTo();
  if (existing) return existing;
  const toEmail = (
    prompt(
      "Masukkan alamat Gmail/email tujuan untuk backup (contoh: owner@gmail.com):",
      ""
    ) || ""
  ).trim();
  if (!toEmail) return "";
  localStorage.setItem("backupEmailTo", toEmail);
  return toEmail;
}

async function maybeUpdateBackupEmailTo() {
  const existing = getSavedBackupEmailTo();
  const confirmed = await modernConfirm(
    `Alamat email tujuan backup saat ini:<br><br><code>${
      existing || "(belum diisi)"
    }</code><br><br>Ingin ubah?`,
    "Atur Email Backup",
    "Ubah",
    "Lewati"
  );
  if (!confirmed) return existing;
  const next = (prompt("Alamat email tujuan backup:", existing) || "").trim();
  if (!next) return existing;
  localStorage.setItem("backupEmailTo", next);
  return next;
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = fileName;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

let __googleDriveTokenClient = null;
let __googleDriveAccessToken = null;
let __googleDriveTokenExpiresAt = 0;
let __googleDriveTokenClientClientId = "";
let __googleDriveTokenClientScope = "";

async function ensureGoogleDriveAccessToken(options = {}) {
  const prompt = typeof options.prompt === "string" ? options.prompt : null;
  if (!isGoogleDriveConfigured()) {
    throw new Error(
      "Google Drive belum dikonfigurasi. Masukkan Google OAuth Client ID saat memilih opsi Gmail."
    );
  }

  // OAuth tidak berjalan baik jika file dibuka langsung (file://)
  try {
    if (
      typeof window !== "undefined" &&
      window.location &&
      window.location.protocol === "file:"
    ) {
      throw new Error(
        "Login Gmail tidak bisa dipakai jika aplikasi dibuka dari file (file://). Jalankan via http://localhost (mis: Live Server) atau hosting https://..."
      );
    }
  } catch (_) {
    // ignore
  }

  if (
    Date.now() < __googleDriveTokenExpiresAt - 30_000 &&
    __googleDriveAccessToken
  ) {
    return __googleDriveAccessToken;
  }

  if (
    typeof window === "undefined" ||
    !window.google ||
    !window.google.accounts ||
    !window.google.accounts.oauth2
  ) {
    throw new Error(
      "Google Identity Services belum termuat. Pastikan index.html memuat https://accounts.google.com/gsi/client"
    );
  }

  const desiredClientId = getGoogleDriveClientId();
  const desiredScope =
    (getGoogleDriveScopes() || "https://www.googleapis.com/auth/drive.file") +
    " openid email";

  if (
    !__googleDriveTokenClient ||
    __googleDriveTokenClientClientId !== desiredClientId ||
    __googleDriveTokenClientScope !== desiredScope
  ) {
    __googleDriveTokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: desiredClientId,
      scope: desiredScope,
      callback: () => {},
    });
    __googleDriveTokenClientClientId = desiredClientId;
    __googleDriveTokenClientScope = desiredScope;
    __googleDriveAccessToken = null;
    __googleDriveTokenExpiresAt = 0;
  }

  const tokenResponse = await new Promise((resolve, reject) => {
    __googleDriveTokenClient.callback = (resp) => {
      if (!resp || resp.error) {
        const err = resp?.error || "Gagal mendapatkan token Google";
        const desc = resp?.error_description || resp?.details || "";
        let msg = desc ? `${err}: ${desc}` : String(err);

        const lowerDesc = String(desc || "").toLowerCase();
        if (
          lowerDesc.includes("access blocked") ||
          lowerDesc.includes("has not completed") ||
          lowerDesc.includes("verification")
        ) {
          msg =
            "Akses diblokir oleh Google karena aplikasi OAuth belum diverifikasi. Ini normal kalau masih baru dibuat.\n\n" +
            "Solusi paling cepat (untuk pemakaian pribadi):\n" +
            "1) Google Cloud Console > APIs & Services > OAuth consent screen\n" +
            "2) Pastikan Publishing status = TESTING\n" +
            "3) Test users: tambahkan email Gmail Anda\n" +
            "4) Credentials > OAuth Client (Web) > Authorized JavaScript origins: isi origin yang Anda pakai (mis: http://localhost:5500)\n\n" +
            "Catatan: Kalau Publishing status dibuat IN PRODUCTION, biasanya Google minta proses verifikasi terlebih dulu.\n" +
            (desc ? `\nDetail: ${desc}` : "");
        }

        // Friendly hints for common cases
        if (String(err) === "access_denied") {
          msg =
            "access_denied (Akses ditolak). Penyebab umum:\n" +
            "1) Anda menekan Batal/Tolak saat login\n" +
            "2) OAuth consent screen masih mode TESTING dan email Gmail Anda belum ditambahkan sebagai Test User\n" +
            "3) Authorized JavaScript origins belum sama persis dengan alamat aplikasi (http://localhost:PORT atau https://domain)\n\n" +
            "Solusi cepat:\n" +
            "- Google Cloud Console > APIs & Services > OAuth consent screen > Test users: tambahkan email Gmail Anda\n" +
            "- Google Cloud Console > APIs & Services > Credentials > OAuth Client (Web) > Authorized JavaScript origins: tambahkan origin yang Anda pakai\n" +
            (desc ? `\nDetail: ${desc}` : "");
        }

        reject(new Error(msg));
        return;
      }
      resolve(resp);
    };
    "- Jika masih gagal, ulangi dan pastikan Anda menekan Izinkan (Allow)\n" +
      // Request token; user may be prompted.
      __googleDriveTokenClient.requestAccessToken({
        prompt: prompt || "consent",
      });
  });

  __googleDriveAccessToken = tokenResponse.access_token;
  __googleDriveTokenExpiresAt =
    Date.now() + (tokenResponse.expires_in || 3600) * 1000;
  return __googleDriveAccessToken;
}

async function promptGmailAccountMode() {
  const useExisting = await modernConfirm(
    `Pilih akun Gmail untuk dipakai:<br><br>
     • <strong>Akun yang sudah ada</strong> = pakai akun terakhir yang pernah login di aplikasi ini<br>
     • <strong>Pilih akun lain</strong> = tampilkan pilihan akun Google (switch akun)`,
    "Pilih Akun Gmail",
    "Akun yang sudah ada",
    "Pilih akun lain"
  );

  if (useExisting) {
    return { mode: "existing", prompt: "consent" };
  }
  return { mode: "select", prompt: "select_account consent" };
}

async function ensureGmailDriveReady() {
  if (isGoogleDriveConfigured()) return true;

  const ok = await modernConfirm(
    `Untuk simpan/ambil backup lewat <strong>Gmail</strong>, butuh 1x isi <strong>Google OAuth Client ID</strong> (dari Google Cloud).<br><br>
     Apakah Anda sudah punya Client ID?`,
    "Gmail",
    "Saya sudah punya",
    "Belum"
  );

  if (!ok) {
    await modernAlert(
      "Tidak apa-apa. Anda tetap bisa pakai Penyimpanan Lokal.\n\nJika ingin pakai Gmail nanti, buat Client ID di Google Cloud Console (OAuth Client ID: Web Application), aktifkan Google Drive API, dan tambahkan Authorized JavaScript origins sesuai alamat aplikasi.",
      "Info",
      "info"
    );
    return false;
  }

  const entered = (
    prompt(
      "Tempel Google OAuth Client ID Anda (contoh: 1234-abc.apps.googleusercontent.com):",
      ""
    ) || ""
  ).trim();

  if (!entered) {
    return false;
  }

  localStorage.setItem("googleDriveClientId", entered);
  return isGoogleDriveConfigured();
}

async function getGoogleAccountEmail() {
  const accessToken = await ensureGoogleDriveAccessToken();
  const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    return null;
  }
  const json = await res.json();
  return json && json.email ? json.email : null;
}

async function revokeGoogleDriveAccessToken() {
  try {
    if (
      typeof window !== "undefined" &&
      window.google &&
      window.google.accounts &&
      window.google.accounts.oauth2 &&
      typeof window.google.accounts.oauth2.revoke === "function" &&
      __googleDriveAccessToken
    ) {
      await new Promise((resolve) => {
        window.google.accounts.oauth2.revoke(__googleDriveAccessToken, () => {
          resolve(true);
        });
      });
    }
  } finally {
    __googleDriveAccessToken = null;
    __googleDriveTokenExpiresAt = 0;
  }
}

async function driveUploadFile({ fileName, mimeType, contentBlob }) {
  const accessToken = await ensureGoogleDriveAccessToken();
  const metadata = {
    name: fileName,
    mimeType: mimeType,
  };

  const boundary = "-------314159265358979323846";
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metaPart =
    delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata);

  const filePartHeader = delimiter + `Content-Type: ${mimeType}\r\n\r\n`;

  const multipartBlob = new Blob(
    [metaPart, filePartHeader, contentBlob, closeDelimiter],
    { type: `multipart/related; boundary=${boundary}` }
  );

  const url =
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart";
  let res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: multipartBlob,
  });

  if (!res.ok && (res.status === 401 || res.status === 403)) {
    // retry once with fresh consent
    await revokeGoogleDriveAccessToken();
    const nextToken = await ensureGoogleDriveAccessToken({ prompt: "consent" });
    res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${nextToken}`,
      },
      body: multipartBlob,
    });
  }

  if (!res.ok) {
    const text = await readGoogleApiErrorText(res);
    const hint = res.status === 403 ? "\n\n" + explainDrive403(text) : "";
    throw new Error(
      `Gagal upload ke Google Drive (${res.status}): ${text}${hint}`
    );
  }

  return await res.json();
}

// Update/replace existing file on Google Drive
async function driveUpdateFile({ fileId, fileName, mimeType, contentBlob }) {
  const accessToken = await ensureGoogleDriveAccessToken();
  const metadata = {
    name: fileName,
    mimeType: mimeType,
  };

  const boundary = "-------314159265358979323846";
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metaPart =
    delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata);

  const filePartHeader = delimiter + `Content-Type: ${mimeType}\r\n\r\n`;

  const multipartBlob = new Blob(
    [metaPart, filePartHeader, contentBlob, closeDelimiter],
    { type: `multipart/related; boundary=${boundary}` }
  );

  // Use PATCH to update existing file
  const url = `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=multipart`;
  let res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: multipartBlob,
  });

  if (!res.ok && (res.status === 401 || res.status === 403)) {
    // retry once with fresh consent
    await revokeGoogleDriveAccessToken();
    const nextToken = await ensureGoogleDriveAccessToken({ prompt: "consent" });
    res = await fetch(url, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${nextToken}`,
      },
      body: multipartBlob,
    });
  }

  if (!res.ok) {
    const text = await readGoogleApiErrorText(res);
    const hint = res.status === 403 ? "\n\n" + explainDrive403(text) : "";
    throw new Error(
      `Gagal update file di Google Drive (${res.status}): ${text}${hint}`
    );
  }

  return await res.json();
}

async function driveListBackups({ pageSize = 10, usePrefix = false } = {}) {
  const accessToken = await ensureGoogleDriveAccessToken();
  // Allow reading ALL JSON files, not just those with specific prefix
  let q = `mimeType='application/json' and trashed=false`;
  if (usePrefix) {
    const prefix = getGoogleDriveBackupPrefix();
    q = `name contains '${prefix}' and ${q}`;
  }
  const url =
    "https://www.googleapis.com/drive/v3/files" +
    `?q=${encodeURIComponent(q)}` +
    `&orderBy=${encodeURIComponent("createdTime desc")}` +
    `&pageSize=${encodeURIComponent(pageSize)}` +
    `&fields=${encodeURIComponent("files(id,name,createdTime,size)")}`;

  let res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok && (res.status === 401 || res.status === 403)) {
    await revokeGoogleDriveAccessToken();
    const nextToken = await ensureGoogleDriveAccessToken({ prompt: "consent" });
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${nextToken}` },
    });
  }
  if (!res.ok) {
    const text = await readGoogleApiErrorText(res);
    const hint = res.status === 403 ? "\n\n" + explainDrive403(text) : "";
    throw new Error(
      `Gagal membaca daftar backup Drive (${res.status}): ${text}${hint}`
    );
  }
  const json = await res.json();
  return json.files || [];
}

async function driveDownloadFileText(fileId) {
  const accessToken = await ensureGoogleDriveAccessToken();
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    fileId
  )}?alt=media`;

  let res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok && (res.status === 401 || res.status === 403)) {
    await revokeGoogleDriveAccessToken();
    const nextToken = await ensureGoogleDriveAccessToken({ prompt: "consent" });
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${nextToken}` },
    });
  }
  if (!res.ok) {
    const text = await readGoogleApiErrorText(res);
    const hint = res.status === 403 ? "\n\n" + explainDrive403(text) : "";
    throw new Error(
      `Gagal download backup dari Drive (${res.status}): ${text}${hint}`
    );
  }
  return await res.text();
}

function openGmailCompose({ toEmail, subject, body }) {
  const gmailUrl =
    "https://mail.google.com/mail/?view=cm&fs=1&tf=1" +
    `&to=${encodeURIComponent(toEmail || "")}` +
    `&su=${encodeURIComponent(subject || "")}` +
    `&body=${encodeURIComponent(body || "")}`;

  // Prefer opening in new tab; if blocked, fallback to same-tab navigation.
  const popup = window.open(gmailUrl, "_blank", "noopener,noreferrer");
  if (!popup) {
    window.location.href = gmailUrl;
  }
}

function openGmailSearch(query) {
  const url = `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(
    query
  )}`;
  const popup = window.open(url, "_blank", "noopener,noreferrer");
  if (!popup) {
    window.location.href = url;
  }
}

// Export all data to JSON file
async function exportDataJSON() {
  enableRefreshGuard("Sedang export data. Mohon tunggu sampai 100%.");
  try {
    showLoading("Menyiapkan data untuk export...", 0);

    // Collect all data from IndexedDB (step-based progress)
    setLoadingProgress(5, "Membaca invoices...");
    const invoicesRoot = await getFromDBFresh("invoices");
    
    // invoices can be stored either as a single object at "invoices"
    // and/or as child nodes "invoices/<key>" (individual saves). Merge both.
    setLoadingProgress(10, "Menggabungkan data invoices...");
    const invoiceChildren = await getAllFromPath("invoices/");
    let invoices = invoicesRoot;
    if (invoices && typeof invoices === "object" && !Array.isArray(invoices)) {
      if (invoiceChildren && Object.keys(invoiceChildren).length > 0) {
        invoices = { ...invoices, ...invoiceChildren };
      }
    } else {
      invoices =
        invoiceChildren && Object.keys(invoiceChildren).length > 0
          ? invoiceChildren
          : null;
    }

    setLoadingProgress(15, "Membaca expenses...");
    const expensesRoot = await getFromDBFresh("expenses");

    setLoadingProgress(25, "Membaca production queue...");
    const productionQueue = await getFromDB("productionQueue");

    setLoadingProgress(35, "Membaca customer list...");
    const customerList = await getFromDB("customerList");

    setLoadingProgress(45, "Membaca user credentials...");
    const userCredentials = await getFromDB("userCredentials");

    setLoadingProgress(52, "Membaca custom workflows...");
    const customWorkflows = await getFromDB("customWorkflows");

    setLoadingProgress(58, "Membaca pengaturan kolom...");
    const stageColumnOrder = await getFromDB("stageColumnOrder");

    setLoadingProgress(62, "Membaca stok kaos...");
    const stokKaos = await getFromDB("stokKaos");
    const stokKaosChildren = await getAllFromPath("stokKaos/");
    let stokKaosMerged = stokKaos;
    if (stokKaos && typeof stokKaos === "object" && !Array.isArray(stokKaos)) {
      if (stokKaosChildren && Object.keys(stokKaosChildren).length > 0) {
        stokKaosMerged = { ...stokKaos, ...stokKaosChildren };
      }
    } else {
      stokKaosMerged = stokKaosChildren && Object.keys(stokKaosChildren).length > 0 ? stokKaosChildren : null;
    }

    // expenses can be stored either as a single object at "expenses"
    // and/or as child nodes "expenses/<key>" (push writes). Merge both.
    setLoadingProgress(65, "Menggabungkan data expenses...");
    const expenseChildren = await getAllFromPath("expenses/"); // getAllFromPath sudah ambil fresh dari Firebase
    let expenses = expensesRoot;
    if (expenses && typeof expenses === "object" && !Array.isArray(expenses)) {
      if (expenseChildren && Object.keys(expenseChildren).length > 0) {
        expenses = { ...expenses, ...expenseChildren };
      }
    } else {
      expenses =
        expenseChildren && Object.keys(expenseChildren).length > 0
          ? expenseChildren
          : null;
    }

    // stokTransactions can be stored as child nodes "stokTransactions/<key>" (push writes)
    setLoadingProgress(70, "Membaca stok transactions...");
    const stokTransactionsRoot = await getFromDB("stokTransactions");
    const stokTransactionsChildren = await getAllFromPath("stokTransactions/");
    let stokTransactions = stokTransactionsRoot;
    if (stokTransactions && typeof stokTransactions === "object" && !Array.isArray(stokTransactions)) {
      if (stokTransactionsChildren && Object.keys(stokTransactionsChildren).length > 0) {
        stokTransactions = { ...stokTransactions, ...stokTransactionsChildren };
      }
    } else {
      stokTransactions = stokTransactionsChildren && Object.keys(stokTransactionsChildren).length > 0 ? stokTransactionsChildren : null;
    }

    // Firebase Realtime Database export-like structure (root keys only)
    // NOTE: data values stay the same; only structure changes.
    setLoadingProgress(75, "Menyusun struktur export...");
    const exportData = {
      invoices: invoices ?? null,
      expenses: expenses ?? null,
      productionQueue: productionQueue ?? null,
      customerList: customerList ?? null,
      userCredentials: userCredentials ?? null,
      customWorkflows: customWorkflows ?? null,
      stageColumnOrder: stageColumnOrder ?? null,
      stokKaos: stokKaosMerged ?? null,
      stokTransactions: stokTransactions ?? null,
    };

    // Calculate statistics for UI only (not stored in export file)
    const statistics = {
      totalInvoices: 0,
      totalExpenses: 0,
      totalProductionQueue: 0,
    };

    try {
      if (invoices) statistics.totalInvoices = Object.keys(invoices).length;
      if (expenses) statistics.totalExpenses = Object.keys(expenses).length;
      if (productionQueue)
        statistics.totalProductionQueue = Object.keys(productionQueue).length;
    } catch (e) {
      console.error("Error calculating statistics:", e);
    }

    setLoadingProgress(86, "Membuat file JSON...");
    // Convert to JSON string
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });

    // Create filename sesuai permintaan: DATABASE (tgl,jam).json
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, "0");
    const date = `${pad(now.getDate())}-${pad(
      now.getMonth() + 1
    )}-${now.getFullYear()}`;
    const time = `${pad(now.getHours())}.${pad(now.getMinutes())}`;
    const fileName = `DATABASE (${date},${time}).json`;

    setLoadingProgress(100, "Selesai menyiapkan export.");
    hideLoading();

    const saveToGmail = await modernConfirm(
      `Simpan backup di mana?<br><br>
      <strong>📊 Statistik:</strong><br>
      • ${statistics.totalInvoices} Invoices<br>
      • ${statistics.totalExpenses} Expenses<br>
      • ${statistics.totalProductionQueue} Production Queue<br><br>
      Nama file: <code>${fileName}</code>`,
      "Export Data",
      "Gmail (Akun Google)",
      "Penyimpanan Lokal"
    );

    if (!saveToGmail) {
      downloadBlob(dataBlob, fileName);
      await modernAlert(
        `✅ Backup tersimpan di penyimpanan lokal (file terunduh).<br><br>File: <code>${fileName}</code>`,
        "Export Berhasil",
        "success"
      );
      return;
    }

    const ready = await ensureGmailDriveReady({ allowOpenSettings: true });
    if (!ready) return;

    const mode = await promptGmailAccountMode();
    try {
      showLoading("Login Gmail...", 70);
      if (mode.mode === "select") {
        await revokeGoogleDriveAccessToken();
      }
      setLoadingProgress(75, "Meminta izin akses Google Drive...");
      await ensureGoogleDriveAccessToken({ prompt: mode.prompt });
      const accountEmail = await getGoogleAccountEmail();
      
      // Ask user: create new file or replace existing?
      setLoadingProgress(80, "Memuat daftar backup...");
      let existingFiles = [];
      try {
        existingFiles = await driveListBackups({ pageSize: 50, usePrefix: false });
      } catch (listErr) {
        console.warn("Gagal memuat daftar file:", listErr);
      }
      hideLoading();

      let uploadMode = "new"; // "new" or "replace"
      let replaceFileId = null;
      let replaceFileName = null;

      if (existingFiles.length > 0) {
        const wantReplace = await modernConfirm(
          `Akun: <code>${accountEmail || "(tidak diketahui)"}</code><br><br>
          Ditemukan <strong>${existingFiles.length}</strong> file backup di Drive.<br><br>
          Pilih cara simpan:<br>
          • <strong>File Baru</strong> = buat backup baru dengan nama: <code>${fileName}</code><br>
          • <strong>Replace File</strong> = timpa file backup yang sudah ada`,
          "Simpan Backup",
          "File Baru",
          "Replace File"
        );

        if (!wantReplace) {
          // User chose to replace existing file
          const selected = await pickDriveBackupFileForReplace(existingFiles);
          if (!selected) {
            // User cancelled
            return;
          }
          uploadMode = "replace";
          replaceFileId = selected.fileId;
          replaceFileName = selected.fileName;
        }
      }

      showLoading(uploadMode === "replace" ? "Menimpa file backup..." : "Mengupload backup baru...", 85);
      setLoadingProgress(90, uploadMode === "replace" ? "Updating file di Google Drive..." : "Mengupload backup ke Google Drive...");
      
      let uploaded;
      if (uploadMode === "replace" && replaceFileId) {
        // Replace existing file
        uploaded = await driveUpdateFile({
          fileId: replaceFileId,
          fileName: replaceFileName || fileName, // Keep original name or use new name
          mimeType: "application/json",
          contentBlob: dataBlob,
        });
      } else {
        // Create new file
        uploaded = await driveUploadFile({
          fileName,
          mimeType: "application/json",
          contentBlob: dataBlob,
        });
      }
      
      setLoadingProgress(100, "Upload selesai.");
      hideLoading();
      
      const actionText = uploadMode === "replace" ? "ditimpa" : "tersimpan";
      await modernAlert(
        `✅ Backup ${actionText} di Gmail (Google Drive)!<br><br>
        Akun: <code>${accountEmail || "(tidak diketahui)"}</code><br>
        File: <code>${uploaded.name || fileName}</code><br>
        ID: <code>${uploaded.id}</code>`,
        "Sukses",
        "success"
      );
    } catch (e) {
      hideLoading();
      await modernAlert(
        "❌ Gagal menyimpan ke Gmail (Drive): " + e.message,
        "Gmail Error",
        "error"
      );
    }
  } catch (error) {
    hideLoading();
    await modernAlert(
      "❌ Gagal export data: " + error.message,
      "Error",
      "error"
    );
  } finally {
    disableRefreshGuard();
  }
}

async function pickDriveBackupFile(files) {
  return await new Promise((resolve) => {
    const options = (files || [])
      .map((f) => {
        const dt = f.createdTime
          ? new Date(f.createdTime).toLocaleString("id-ID")
          : "-";
        return `<option value="${String(f.id).replace(
          /\"/g,
          "&quot;"
        )}">${String(f.name)
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")} — ${dt}</option>`;
      })
      .join("");

    const html = `
      <div style="margin-bottom:10px; font-weight:800; color:#0f172a;">PILIH BACKUP (GMAIL)</div>
      <div style="font-size:0.95em; color:#64748b; margin-bottom:12px;">Pilih file backup yang akan di-import.</div>
      <select id="drive-import-select" style="width:100%; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; background:#f8fafc;">${options}</select>
      <div style="display:flex; gap:10px; margin-top:12px; justify-content:flex-end;">
        <button id="drive-import-cancel" style="background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; padding:10px 14px; border-radius:8px; cursor:pointer; font-weight:800;">Batal</button>
        <button id="drive-import-ok" style="background:slategray; color:#fff; border:none; padding:10px 14px; border-radius:8px; cursor:pointer; font-weight:800;">Import</button>
      </div>
    `;
    showModal("", html);

    const selectEl = document.getElementById("drive-import-select");
    const okBtn = document.getElementById("drive-import-ok");
    const cancelBtn = document.getElementById("drive-import-cancel");

    if (cancelBtn) {
      cancelBtn.onclick = () => resolve(null);
    }
    if (okBtn) {
      okBtn.onclick = () => resolve(selectEl ? selectEl.value : null);
    }
  });
}

// Pick file to replace during export
async function pickDriveBackupFileForReplace(files) {
  return await new Promise((resolve) => {
    const options = (files || [])
      .map((f) => {
        const dt = f.createdTime
          ? new Date(f.createdTime).toLocaleString("id-ID")
          : "-";
        const size = f.size ? `${(parseInt(f.size) / 1024).toFixed(1)} KB` : "-";
        return `<option value="${String(f.id).replace(/\"/g, "&quot;")}" data-name="${String(f.name).replace(/\"/g, "&quot;")}">${String(f.name)
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")} — ${dt} (${size})</option>`;
      })
      .join("");

    const html = `
      <div style="margin-bottom:10px; font-weight:800; color:#0f172a;">PILIH FILE UNTUK DI-REPLACE</div>
      <div style="font-size:0.95em; color:#64748b; margin-bottom:12px;">Pilih file backup yang akan ditimpa dengan data baru.</div>
      <select id="drive-replace-select" style="width:100%; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; background:#f8fafc;">${options}</select>
      <div style="margin-top:10px; font-size:0.85em; color:#ef4444;">⚠️ File yang dipilih akan ditimpa dan tidak bisa dikembalikan!</div>
      <div style="display:flex; gap:10px; margin-top:12px; justify-content:flex-end;">
        <button id="drive-replace-cancel" style="background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; padding:10px 14px; border-radius:8px; cursor:pointer; font-weight:800;">Batal</button>
        <button id="drive-replace-ok" style="background:#ef4444; color:#fff; border:none; padding:10px 14px; border-radius:8px; cursor:pointer; font-weight:800;">Replace File</button>
      </div>
    `;
    showModal("", html);

    const selectEl = document.getElementById("drive-replace-select");
    const okBtn = document.getElementById("drive-replace-ok");
    const cancelBtn = document.getElementById("drive-replace-cancel");

    if (cancelBtn) {
      cancelBtn.onclick = () => {
        closeModalFunc();
        resolve(null);
      };
    }
    if (okBtn) {
      okBtn.onclick = () => {
        if (selectEl && selectEl.value) {
          const selectedOption = selectEl.options[selectEl.selectedIndex];
          const fileName = selectedOption ? selectedOption.getAttribute("data-name") : "";
          closeModalFunc();
          resolve({ fileId: selectEl.value, fileName: fileName });
        } else {
          closeModalFunc();
          resolve(null);
        }
      };
    }
  });
}

async function processImportDataJSONText(rawText, meta = {}) {
  const fileName = meta.fileName || "(unknown)";
  try {
    enableRefreshGuard("Sedang import data. Mohon tunggu sampai 100%.");

    const progressBase =
      typeof meta.progressBase === "number" ? meta.progressBase : 0;
    const progressSpan =
      typeof meta.progressSpan === "number"
        ? meta.progressSpan
        : 100 - progressBase;
    const reportProgress = (stagePercent, message = null) => {
      const pct =
        progressBase +
        (Math.max(0, Math.min(100, stagePercent)) * progressSpan) / 100;
      setLoadingProgress(pct, message);
    };

    showLoading("Memproses import data...", progressBase);
    reportProgress(5, "Memvalidasi file...");

    const importData = JSON.parse(rawText);
    reportProgress(15, "Mendeteksi format...");

    // Calculate file size
    const fileSizeKB = (rawText.length / 1024).toFixed(2);
    const fileSizeMB = (fileSizeKB / 1024).toFixed(2);

    // Check localStorage available space (UI info only)
    let totalUsed = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalUsed += localStorage[key].length + key.length;
      }
    }
    const usedMB = (totalUsed / 1024 / 1024).toFixed(2);
    const estimatedLimit = 10;
    const availableMB = (estimatedLimit - usedMB).toFixed(2);

    if (fileSizeMB > 3) {
      hideLoading();
      const proceed = await modernConfirm(
        `⚠️ <strong>File berukuran besar!</strong><br><br>
        File: <strong>${fileName}</strong><br>
        Ukuran file: <strong>${fileSizeMB} MB</strong><br>
        Storage terpakai: <strong>${usedMB} MB</strong><br>
        Storage tersedia: <strong>~${availableMB} MB</strong><br><br>
        Lanjutkan import?`,
        "Peringatan Ukuran File",
        "Ya, Lanjutkan",
        "Batal"
      );
      if (!proceed) {
        disableRefreshGuard();
        return;
      }
      showLoading("Memproses import data...", progressBase);
      reportProgress(18, "Melanjutkan import...");
    }

    // Detect format
    let dataSource;
    let isFirebaseFormat = false;
    let detectedFormat = "unknown";

    console.log("🔍 Detecting import format...");
    console.log("📦 Import data keys:", Object.keys(importData));

    // Recognized data keys that we can import
    const recognizedKeys = [
      "invoices",
      "expenses",
      "productionQueue",
      "customerList",
      "userCredentials",
      "customWorkflows",
      "stageColumnOrder",
      "stokKaos",
      "stokTransactions",
    ];

    // Helper function to check if object has any recognized keys
    const hasRecognizedData = (obj) => {
      if (!obj || typeof obj !== "object") return false;
      return recognizedKeys.some((key) => obj[key] !== undefined);
    };

    // Helper function to recursively find data in nested structures
    const findDataSource = (obj, depth = 0) => {
      if (depth > 5) return null; // Limit recursion depth
      if (!obj || typeof obj !== "object") return null;

      // Check if current object has recognized data
      if (hasRecognizedData(obj)) {
        return obj;
      }

      // Check nested properties
      for (const key of Object.keys(obj)) {
        if (typeof obj[key] === "object" && obj[key] !== null) {
          const found = findDataSource(obj[key], depth + 1);
          if (found) return found;
        }
      }

      return null;
    };

    // Format 1: App export format with "data" wrapper
    if (importData.data && hasRecognizedData(importData.data)) {
      console.log("✅ Detected: App export format (data wrapper)");
      dataSource = importData.data;
      detectedFormat = "App Export";
    }
    // Format 2: Direct Firebase/flat format
    else if (hasRecognizedData(importData)) {
      console.log("✅ Detected: Firebase/flat export format");
      dataSource = importData;
      isFirebaseFormat = true;
      detectedFormat = "Firebase/Flat Export";
    }
    // Format 3: Try to find data in nested structure (any JSON format)
    else {
      console.log("🔎 Searching for data in nested structure...");
      const found = findDataSource(importData);
      if (found) {
        console.log("✅ Found data in nested structure");
        dataSource = found;
        detectedFormat = "Nested Structure";
      }
    }

    // If still no data found, show helpful error
    if (!dataSource) {
      const keysFound = Object.keys(importData).slice(0, 10).join(", ");
      throw new Error(
        `Format data tidak dikenali.<br><br>
        <strong>Keys yang ditemukan:</strong><br>
        <code>${keysFound}${Object.keys(importData).length > 10 ? "..." : ""}</code><br><br>
        <strong>Keys yang dibutuhkan (minimal satu):</strong><br>
        <code>${recognizedKeys.join(", ")}</code><br><br>
        Pastikan file JSON berisi data yang valid.`
      );
    }

    console.log("📊 Data source keys:", Object.keys(dataSource));

    const importKeys = [
      { key: "invoices", label: "Invoices" },
      { key: "expenses", label: "Expenses" },
      { key: "productionQueue", label: "Production Queue" },
      { key: "customerList", label: "Customer List" },
      { key: "userCredentials", label: "User Credentials" },
      { key: "customWorkflows", label: "Custom Workflows" },
      { key: "stageColumnOrder", label: "Stage Column Order" },
      { key: "stokKaos", label: "Stok Kaos" },
      { key: "stokTransactions", label: "Stok Transactions" },
    ].filter((x) => dataSource && dataSource[x.key]);

    const totalSteps = Math.max(1, importKeys.length);
    let completedSteps = 0;
    const bump = (message) => {
      completedSteps++;
      const stagePct = 20 + (completedSteps / totalSteps) * 70; // 20%..90%
      reportProgress(stagePct, message);
    };

    let stats = { invoices: 0, expenses: 0, queue: 0 };
    let importedCount = 0;
    let errorDetails = [];

    if (dataSource.invoices) {
      try {
        let invoiceData = dataSource.invoices;
        if (typeof invoiceData === "string")
          invoiceData = JSON.parse(invoiceData);
        bump("Membersihkan & menyimpan invoices (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase agar export sama dengan data yang diupload
        await syncClearAndSaveToDB("invoices", invoiceData);
        stats.invoices = Object.keys(invoiceData).length;
        importedCount++;
      } catch (e) {
        errorDetails.push("Invoices (error: " + e.message + ")");
      }
    }

    if (dataSource.expenses) {
      try {
        let expenseData = dataSource.expenses;
        if (typeof expenseData === "string")
          expenseData = JSON.parse(expenseData);
        bump("Membersihkan & menyimpan expenses (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase agar export sama dengan data yang diupload
        await syncClearAndSaveToDB("expenses", expenseData);
        stats.expenses = Object.keys(expenseData).length;
        importedCount++;
      } catch (e) {
        errorDetails.push("Expenses (error: " + e.message + ")");
      }
    }

    if (dataSource.productionQueue) {
      try {
        let queueData = dataSource.productionQueue;
        if (typeof queueData === "string") queueData = JSON.parse(queueData);
        bump("Membersihkan & menyimpan production queue (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase agar export sama dengan data yang diupload
        await syncClearAndSaveToDB("productionQueue", queueData);
        stats.queue = Object.keys(queueData).length;
        importedCount++;
      } catch (e) {
        errorDetails.push("Production Queue (error: " + e.message + ")");
      }
    }

    if (dataSource.customerList) {
      try {
        let customerData = dataSource.customerList;
        if (typeof customerData === "string")
          customerData = JSON.parse(customerData);
        bump("Menyimpan customer list (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase
        await syncSaveToDB("customerList", customerData);
        importedCount++;
      } catch (e) {
        errorDetails.push("Customer List");
      }
    }

    if (dataSource.userCredentials) {
      try {
        let credData = dataSource.userCredentials;
        if (typeof credData === "string") credData = JSON.parse(credData);
        bump("Menyimpan user credentials (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase
        await syncSaveToDB("userCredentials", credData);
        importedCount++;
      } catch (e) {
        errorDetails.push("User Credentials");
      }
    }

    if (dataSource.customWorkflows) {
      try {
        let workflowData = dataSource.customWorkflows;
        if (typeof workflowData === "string")
          workflowData = JSON.parse(workflowData);
        bump("Menyimpan custom workflows (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase
        await syncSaveToDB("customWorkflows", workflowData);
        importedCount++;
      } catch (e) {
        errorDetails.push("Custom Workflows");
      }
    }

    if (dataSource.stageColumnOrder) {
      try {
        let stageData = dataSource.stageColumnOrder;
        if (typeof stageData === "string") stageData = JSON.parse(stageData);
        bump("Menyimpan stage column order (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase
        await syncSaveToDB("stageColumnOrder", stageData);
        importedCount++;
      } catch (e) {
        errorDetails.push("Stage Column Order");
      }
    }

    if (dataSource.stokKaos) {
      try {
        let stokData = dataSource.stokKaos;
        if (typeof stokData === "string") stokData = JSON.parse(stokData);
        bump("Membersihkan & menyimpan stok kaos (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase agar export sama dengan data yang diupload
        await syncClearAndSaveToDB("stokKaos", stokData);
        importedCount++;
      } catch (e) {
        errorDetails.push("Stok Kaos");
      }
    }

    if (dataSource.stokTransactions) {
      try {
        let transData = dataSource.stokTransactions;
        if (typeof transData === "string") transData = JSON.parse(transData);
        bump("Membersihkan & menyimpan stok transactions (Local + Firebase)...");
        // SYNC: Simpan ke Local DAN Firebase agar export sama dengan data yang diupload
        await syncClearAndSaveToDB("stokTransactions", transData);
        importedCount++;
      } catch (e) {
        errorDetails.push("Stok Transactions");
      }
    }

    if (errorDetails.length > 0) {
      throw new Error(
        `Sebagian data gagal diimport:<br><br>${errorDetails.join(
          "<br>"
        )}<br><br><strong>Solusi:</strong><br>1. Backup dan hapus data lama dari browser<br>2. Coba import ulang<br>3. Gunakan browser lain`
      );
    }

    reportProgress(95, "Finalisasi import & sync...");
    reportProgress(100, "Import selesai.");
    // give the UI a beat to paint 100%
    await new Promise((r) => setTimeout(r, 120));

    hideLoading();

    await modernAlert(
      `✅ Data berhasil diimport & disinkronkan!<br><br>
      <strong>📊 Hasil Import:</strong><br>
      • ${stats.invoices} Invoices<br>
      • ${stats.expenses} Expenses<br>
      • ${stats.queue} Production Queue<br>
      • ${importedCount} komponen data<br><br>
      <strong>🔄 Sinkronisasi:</strong><br>
      • 💾 Local (IndexedDB) ✓<br>
      • 🔥 Firebase Cloud ✓<br><br>
      <small>Format: ${detectedFormat}</small><br>
      <small>Sumber: ${meta.source || "file"}</small><br><br>
      Halaman akan di-reload untuk menerapkan perubahan...`,
      "Import & Sync Berhasil",
      "success"
    );
    disableRefreshGuard();
    setTimeout(() => window.location.reload(), 2000);
  } catch (error) {
    hideLoading();
    disableRefreshGuard();
    await modernAlert(
      "❌ Gagal import data: " + error.message,
      "Error Import",
      "error"
    );
  }
}

// Import data from JSON file
function importDataJSON() {
  const fileInput = document.getElementById("import-json-file");

  // Simple choice: Local vs Gmail
  (async () => {
    const useGmail = await modernConfirm(
      `Import dari mana?<br><br>
      <strong>Gmail (Akun Google)</strong> = ambil backup dari penyimpanan Google Drive<br>
      <strong>Penyimpanan Lokal</strong> = pilih file JSON dari perangkat`,
      "Import Data",
      "Gmail (Akun Google)",
      "Penyimpanan Lokal"
    );

    if (!useGmail) {
      // Local file import
      fileInput.value = "";
      fileInput.click();
      return;
    }

    const ready = await ensureGmailDriveReady({ allowOpenSettings: true });
    if (!ready) return;

    const mode = await promptGmailAccountMode();
    try {
      enableRefreshGuard(
        "Sedang import data dari Gmail. Mohon tunggu sampai 100%."
      );
      showLoading("Login Gmail & mencari backup...", 5);
      if (mode.mode === "select") {
        await revokeGoogleDriveAccessToken();
      }
      setLoadingProgress(12, "Meminta izin akses Google Drive...");
      await ensureGoogleDriveAccessToken({ prompt: mode.prompt });
      const accountEmail = await getGoogleAccountEmail();

      setLoadingProgress(20, "Mencari daftar backup...");
      const files = await driveListBackups({ pageSize: 50 });
      if (!files || files.length === 0) {
        hideLoading();
        disableRefreshGuard();
        await modernAlert(
          `Tidak ada file JSON ditemukan di Google Drive.`,
          "Gmail",
          "info"
        );
        return;
      }

      hideLoading();
      const importLatest = await modernConfirm(
        `Akun: <code>${accountEmail || "(tidak diketahui)"}</code><br><br>
        Import backup terbaru ini?<br><br>
        File: <code>${files[0].name}</code><br>
        Tanggal: <code>${files[0].createdTime}</code>`,
        "Konfirmasi Import (Gmail)",
        "Import",
        "Pilih Backup"
      );

      let chosenId = files[0].id;
      if (!importLatest) {
        const picked = await pickDriveBackupFile(files);
        if (!picked) {
          disableRefreshGuard();
          return;
        }
        chosenId = picked;
      }

      const chosen = files.find((f) => f.id === chosenId) || files[0];
      showLoading("Mendownload backup dari Gmail (Drive)...", 30);
      const text = await driveDownloadFileText(chosenId);
      setLoadingProgress(40, "Download selesai, memproses import...");
      await processImportDataJSONText(text, {
        fileName: chosen?.name || "(backup-drive)",
        source: "gmail-drive",
        progressBase: 40,
        progressSpan: 60,
      });
    } catch (e) {
      hideLoading();
      disableRefreshGuard();
      await modernAlert(
        "❌ Gagal import dari Gmail (Drive): " + e.message,
        "Gmail Error",
        "error"
      );
    }

    return;

    // Fallback: import from local file
    fileInput.value = "";
    fileInput.click();
  })();

  // Clear previous selection
  fileInput.value = "";

  // Set up file input handler
  fileInput.onchange = async function (e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.name.endsWith(".json")) {
      await modernAlert("❌ File harus berformat JSON!", "Error", "error");
      return;
    }

    // Confirm import
    const confirmed = await modernConfirm(
      `⚠️ Import akan menimpa semua data yang ada saat ini!<br><br>
      File: <strong>${file.name}</strong><br>
      Ukuran: <strong>${(file.size / 1024).toFixed(2)} KB</strong><br><br>
      Pastikan Anda sudah backup data sebelumnya.<br>
      Lanjutkan?`,
      "Konfirmasi Import",
      "Ya, Import Data",
      "Batal"
    );

    if (!confirmed) {
      fileInput.value = "";
      return;
    }

    // Read file
    const reader = new FileReader();

    enableRefreshGuard(
      "Sedang membaca & import data. Mohon tunggu sampai 100%."
    );
    showLoading("Membaca file...", 0);

    reader.onprogress = function (ev) {
      if (ev.lengthComputable) {
        const readPct = (ev.loaded / ev.total) * 30; // 0..30% reserved for reading
        setLoadingProgress(readPct, "Membaca file...");
      }
    };

    reader.onload = async function (event) {
      setLoadingProgress(30, "File terbaca, memproses import...");
      await processImportDataJSONText(event.target.result, {
        fileName: file.name,
        source: "file",
        progressBase: 30,
        progressSpan: 70,
      });

      // Clear file input
      fileInput.value = "";
    };

    reader.onerror = async function () {
      hideLoading();
      disableRefreshGuard();
      await modernAlert("❌ Gagal membaca file!", "Error", "error");
      fileInput.value = "";
    };

    reader.readAsText(file);
  };
}

// Satuan list
const satuanList = ["Pcs", "Kg", "Roll", "Cm", "Meter", "Lembar", "Lainnya"];

// Item row template
function createItemRow(item = {}) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
        <td data-label="Kategori">
            <select class="item-category" style="width:120px;min-width:100px;max-width:140px;text-align:center;">
                <option value="">--Pilih--</option>
                <option value="KAOS POLOS"${
                  item.category === "KAOS POLOS" ? " selected" : ""
                }>KAOS POLOS</option>
                <option value="KAOS CUSTOM"${
                  item.category === "KAOS CUSTOM" ? " selected" : ""
                }>KAOS CUSTOM</option>
                <option value="JERSEY"${
                  item.category === "JERSEY" ? " selected" : ""
                }>JERSEY</option>
                <option value="JASA DESAIN"${
                  item.category === "JASA DESAIN" ? " selected" : ""
                }>JASA DESAIN</option>
                <option value="KAS MASUK"${
                  item.category === "KAS MASUK" ? " selected" : ""
                }>KAS MASUK</option>
                <option value="CETAK BANNER"${
                  item.category === "CETAK BANNER" ? " selected" : ""
                }>CETAK BANNER</option>
                <option value="CETAK STIKER"${
                  item.category === "CETAK STIKER" ? " selected" : ""
                }>CETAK STIKER</option>
                <option value="LAINNYA"${
                  item.category === "LAINNYA" ? " selected" : ""
                }>LAINNYA</option>
            </select>
        </td>
        <td data-label="Nama Barang"><input type="text" class="item-name" value="${
          item.name || ""
        }" style="width:220px;min-width:160px;max-width:320px;"></td>
        <td data-label="Size">
            <select class="item-size" style="width:70px;min-width:60px;max-width:90px;text-align:center;">
                <option value="">--</option>
                <option value="XS"${
                  item.size === "XS" ? " selected" : ""
                }>XS</option>
                <option value="S"${
                  item.size === "S" ? " selected" : ""
                }>S</option>
                <option value="M"${
                  item.size === "M" ? " selected" : ""
                }>M</option>
                <option value="L"${
                  item.size === "L" ? " selected" : ""
                }>L</option>
                <option value="XL"${
                  item.size === "XL" ? " selected" : ""
                }>XL</option>
                <option value="2XL"${
                  item.size === "2XL" ? " selected" : ""
                }>2XL</option>
                <option value="3XL"${
                  item.size === "3XL" ? " selected" : ""
                }>3XL</option>
                <option value="4XL"${
                  item.size === "4XL" ? " selected" : ""
                }>4XL</option>
                <option value="5XL"${
                  item.size === "5XL" ? " selected" : ""
                }>5XL</option>
                <option value="6XL"${
                  item.size === "6XL" ? " selected" : ""
                }>6XL</option>
                <option value="7XL"${
                  item.size === "7XL" ? " selected" : ""
                }>7XL</option>
                <option value="custom"${
                  item.size &&
                  ![
                    "XS",
                    "S",
                    "M",
                    "L",
                    "XL",
                    "2XL",
                    "3XL",
                    "4XL",
                    "5XL",
                    "6XL",
                    "7XL",
                    "",
                  ].includes(item.size)
                    ? " selected"
                    : ""
                }>Lainnya (ketik manual)</option>
            </select>
            <input type="text" class="item-size-custom" value="${
              item.size &&
              ![
                "XS",
                "S",
                "M",
                "L",
                "XL",
                "2XL",
                "3XL",
                "4XL",
                "5XL",
                "6XL",
                "7XL",
                "",
              ].includes(item.size)
                ? item.size
                : ""
            }" placeholder="Ketik size..." style="width:70px;min-width:60px;max-width:90px;text-align:center;margin-top:2px;${
    !item.size ||
    [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "2XL",
      "3XL",
      "4XL",
      "5XL",
      "6XL",
      "7XL",
      "",
    ].includes(item.size)
      ? "display:none;"
      : ""
  }">
        </td>
        <td data-label="Qty">
            <input type="number" class="item-qty" value="${
              item.qty || 1
            }" min="0" step="any" style="width:70px;min-width:60px;max-width:90px;text-align:center;">
        </td>
        <td data-label="Satuan">
            <select class="item-unit" style="width:70px;min-width:60px;max-width:90px;text-align:center;">
                ${satuanList
                  .map(
                    (s) =>
                      `<option value="${s}"${
                        item.unit === s ? " selected" : ""
                      }>${s}</option>`
                  )
                  .join("")}
            </select>
        </td>
        <td data-label="Harga Satuan"><input type="number" class="item-price" value="${
          item.price || 0
        }" min="0" step="any"></td>
        <td data-label="Total" class="item-total">0</td>
        <td data-label="">
          <button class="remove-item" title="Hapus" style="background:none;border:none;cursor:pointer;">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 20 20" fill="none">
              <rect x="5" y="8" width="10" height="8" rx="2" fill="slategray"/>
              <rect x="8" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
              <rect x="10.5" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
              <rect x="3" y="6" width="14" height="2" rx="1" fill="slategray"/>
              <rect x="7" y="3" width="6" height="2" rx="1" fill="slategray"/>
            </svg>
          </button>
        </td>
    `;
  return tr;
}

// Helper: normalisasi tanggal ke YYYY-MM-DD
function normalizeDate(val) {
  if (!val) return "";
  // Jika sudah ISO, return
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  // Coba parse dari format lain (misal: dd/mm/yyyy, dd-mm-yyyy)
  let d = new Date(val);
  if (!isNaN(d)) return d.toISOString().slice(0, 10);
  // Fallback: return as is
  return val;
}

// Helper: normalisasi angka (string/number) ke Number
function normalizeNumber(val) {
  if (typeof val === "number") return val;
  if (!val) return 0;
  // Hilangkan pemisah ribuan/koma
  return Number((val + "").replace(/[^0-9.\-]/g, "").replace(",", ".")) || 0;
}

// Helper: normalisasi satu invoice
function normalizeInvoice(inv) {
  const totalPrice = normalizeNumber(inv.totalPrice);
  const paidAmount = normalizeNumber(
    inv.paidAmount || inv["paid-amount"] || inv.amountPaid || 0
  );
  const discount = normalizeNumber(inv.discount || 0);

  // PERBAIKAN: Hitung ulang unpaidAmount untuk memastikan akurat
  // Formula: unpaidAmount = max(totalPrice - discount - paidAmount, 0)
  // Jika totalPrice = 0, maka unpaid juga 0
  // Pastikan tidak ada nilai negatif
  let calculatedUnpaid = 0;
  if (totalPrice > 0) {
    calculatedUnpaid = Math.max(totalPrice - discount - paidAmount, 0);
    // Bulatkan ke 2 desimal untuk menghindari floating point error
    calculatedUnpaid = Math.round(calculatedUnpaid * 100) / 100;
  }

  return {
    ...inv,
    invoiceDate: normalizeDate(inv.invoiceDate || inv.date || ""),
    dateline: normalizeDate(inv.dateline || inv.rawDateline || ""),
    paidAmount: paidAmount,
    totalPrice: totalPrice,
    totalQty: normalizeNumber(inv.totalQty || 0),
    discount: discount,
    unpaidAmount: calculatedUnpaid, // Gunakan nilai yang dihitung ulang dengan presisi
    items: (inv.items || []).map((item) => ({
      ...item,
      price: normalizeNumber(item.price),
      qty: normalizeNumber(item.qty),
      total: normalizeNumber(item.total),
      size: item.size || "",
    })),
  };
}

// Helper: normalisasi satu expense
function normalizeExpense(exp) {
  return {
    ...exp,
    date: normalizeDate(exp.date),
    amount: normalizeNumber(exp.amount || exp.grandTotal),
    items: (exp.items || []).map((item) => ({
      ...item,
      qty: normalizeNumber(item.qty),
      price: normalizeNumber(item.price || item.unitPrice),
      total: normalizeNumber(item.total),
      unit: item.unit || "",
      name: item.name || "",
    })),
  };
}

// DOM elements
const orderItems = document.getElementById("order-items");
const addItemBtn = document.getElementById("add-item");
const totalQty = document.getElementById("total-qty");
const totalPrice = document.getElementById("total-price");
const paidAmount = document.getElementById("paid-amount");
const discount = document.getElementById("discount");
const unpaidAmount = document.getElementById("unpaid-amount");
const changeAmount = document.getElementById("change-amount");
// Tombol aksi sekarang ada di sidebar-navbar, tetap ambil dengan getElementById
const saveBtn = document.getElementById("save-invoice");
const viewBtn = document.getElementById("view-invoice");
const printBtn = document.getElementById("print-invoice");
const printA4Btn = document.getElementById("print-a4");
const shareInvoiceBtn = document.getElementById("share-invoice");
const resetInvoiceBtn = document.getElementById("reset-invoice");
const bookkeepingBtn = document.getElementById("bookkeeping");
const expenseBtn = document.getElementById("expense-btn");
const statisticBtn = document.getElementById("statistic-btn");
const utangPiutangBtn = document.getElementById("utang-piutang-btn");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");
const closeModal = document.getElementById("close-modal");
const mockupInput = document.getElementById("mockup");
const mockupPreview = document.getElementById("mockup-preview");
const invoiceDateInput = document.getElementById("invoice-date");
const invoiceNumberInput = document.getElementById("invoice-number");
const paidFullBtn = document.getElementById("paid-full-btn");

// Nama Pesanan
const orderNameInput = document.getElementById("order-name");

// Event listener untuk auto invoice number
if (orderNameInput) {
  orderNameInput.addEventListener("input", () => setAutoInvoiceNumber(false));
}

// Fungsi untuk reset form nota
async function resetInvoiceForm() {
  // Konfirmasi reset dengan popup modern
  const confirmed = await modernConfirm(
    "Reset nota? Semua data di form akan dihapus dan nomor nota akan direset.",
    "Reset Nota",
    "Ya, reset",
    "Batal"
  );

  if (!confirmed) return;

  // Reset semua input field
  if (invoiceDateInput) invoiceDateInput.value = new Date().toISOString().split("T")[0];
  if (invoiceNumberInput) {
    invoiceNumberInput.value = "";
    invoiceNumberInput.removeAttribute("data-auto-generated");
    invoiceNumberInput.removeAttribute("data-original-invoice");
  }
  
  const customerNameEl = document.getElementById("customer-name");
  const orderNameEl = document.getElementById("order-name");
  const datelineEl = document.getElementById("dateline");
  
  if (customerNameEl) customerNameEl.value = "";
  if (orderNameEl) orderNameEl.value = "";
  if (datelineEl) datelineEl.value = "";
  
  // Reset mockup
  if (mockupInput) mockupInput.value = "";
  if (mockupPreview) {
    mockupPreview.style.display = "none";
    mockupPreview.src = "";
  }
  
  // Reset semua item di tabel
  if (orderItems) {
    orderItems.innerHTML = "";
  }
  
  // Reset payment fields
  if (paidAmount) paidAmount.value = "0";
  if (discount) discount.value = "0";
  if (unpaidAmount) unpaidAmount.textContent = "0";
  if (changeAmount) changeAmount.textContent = "0";
  
  // Reset totals
  if (totalQty) totalQty.textContent = "0";
  if (totalPrice) totalPrice.textContent = "0";
  
  // Generate nomor nota baru
  setAutoInvoiceNumber(false);
  
  console.log("✅ Form nota berhasil direset");
}

// Event listener untuk tombol reset
if (resetInvoiceBtn) {
  resetInvoiceBtn.addEventListener("click", resetInvoiceForm);
}

// Fungsi untuk update semua kategori item sesuai kategori kerja
function updateAllItemCategories() {
  // Tidak ada auto-update kategori, setiap item diisi manual
  return;
}

function isInvoiceEditMode() {
  if (!invoiceNumberInput) return false;
  // NOTE: #invoice-number is readonly by design in the HTML (auto number).
  // So we must NOT use readonly to detect edit mode.
  return invoiceNumberInput.hasAttribute("data-original-invoice");
}

function ensureInvoiceDateAndNumberForNew() {
  if (!invoiceDateInput || !invoiceNumberInput) return;
  if (isInvoiceEditMode()) return;

  if (!invoiceDateInput.value) {
    invoiceDateInput.value = new Date().toISOString().split("T")[0];
  }

  // Fill only when empty/placeholder; won't overwrite a real invoice number.
  setAutoInvoiceNumber(false);
}

// --- DATABASE HELPERS (using localStorage) ---
// All database functions now use the db object from localStorage-db.js

// Cache variables defined globally at top of file

async function getAllInvoices() {
  try {
    const snap = await db.ref("invoices").once("value");
    const val = snap.val();
    if (!val) return [];
    let invoiceArray = [];
    if (Array.isArray(val)) {
      invoiceArray = val.filter((inv) => inv != null);
    } else if (typeof val === "object") {
      invoiceArray = Object.values(val).filter((inv) => inv && typeof inv === "object" && inv.invoiceNumber != null);
    }
    invoiceArray.sort((a, b) => {
      const dateA = a.invoiceDate || "0000-00-00";
      const dateB = b.invoiceDate || "0000-00-00";
      return dateB.localeCompare(dateA);
    });
    return invoiceArray;
  } catch (e) {
    console.error("❌ Error mengambil invoices:", e);
    return [];
  }
}

// Invalidate invoices cache
function invalidateInvoicesCache() {
  _invoicesCache = null;
  _invoicesCacheTime = 0;
  console.log("📦 Cache INVALIDATED: invoices");
}
window.invalidateInvoicesCache = invalidateInvoicesCache;

// Optimized getAllExpenses with caching
async function getAllExpenses() {
  try {
    const snap = await db.ref("expenses").once("value");
    const val = snap.val();
    if (!val) return [];
    const expenseKeys = Object.keys(val);
    const expenses = Object.values(val).map((e, i) => ({
      ...e,
      _key: expenseKeys[i],
    }));
    return expenses;
  } catch (e) {
    console.error("❌ Error mengambil expenses:", e);
    return [];
  }
}

async function getInvoiceByNumber(invoiceNumber) {
  try {
    const DEBUG_INVOICE_LOGS = false;
    if (DEBUG_INVOICE_LOGS)
      console.log("🔍 Looking for invoice:", invoiceNumber);
    
    // Use getAllInvoices cache instead of fetching again
    const allInvoices = await getAllInvoices();
    
    if (!allInvoices || !allInvoices.length) {
      if (DEBUG_INVOICE_LOGS) console.log("⚠️ No invoices data found");
      return null;
    }

    // Find invoice by number
    const invoice = allInvoices.find(
      (inv) => inv && inv.invoiceNumber === invoiceNumber
    );
    if (DEBUG_INVOICE_LOGS) console.log("✅ Found invoice:", invoice);
    return invoice || null;
  } catch (e) {
    console.error("❌ Error getting invoice:", e);
    return null;
  }
}

async function saveInvoiceWithOptions(options = {}) {
  const data = collectInvoiceData();
  if (!data.invoiceDate) {
    await modernAlert("Tanggal nota harus diisi!", "Peringatan", "warning");
    return;
  }
  if (!data.invoiceNumber) {
    await modernAlert("Nomor nota harus diisi!", "Peringatan", "warning");
    return;
  }

  // Auto-save customer name to customer list
  if (data.customerName && data.customerName.trim()) {
    CustomerManager.addCustomer(data.customerName.trim());
  }

  // Check if this is an edit (has original invoice attribute)
  const invoiceNumberEl = document.getElementById("invoice-number");
  const originalInvoice = invoiceNumberEl
    ? invoiceNumberEl.getAttribute("data-original-invoice")
    : null;
  const isUpdate = !!originalInvoice;

  // Always preserve the original invoice number in update mode
  if (isUpdate) {
    data.originalInvoiceNumber = originalInvoice;
  }

  await saveInvoiceToFirebase(data, isUpdate, options);

  // Clear readonly and original tracking after save
  if (invoiceNumberEl) {
    invoiceNumberEl.removeAttribute("data-original-invoice");
    invoiceNumberEl.removeAttribute("data-auto-generated");
  }
}

async function saveInvoiceToFirebase(data, isUpdate = false, options = {}) {
  showLoading("Menyimpan nota...");
  const startTime = performance.now();
  try {
    console.log("💾 Saving invoice:", data.invoiceNumber);

    const redirectToBookkeeping = options.redirectToBookkeeping !== false;
    const showSuccessAlert = options.showSuccessAlert !== false;
    const showBookkeepingLoading = options.showBookkeepingLoading !== false;
    const updateShares = options.updateShares !== false;

    // ⚡ OPTIMASI: Single fetch - ambil semua invoices sekali saja
    const allInvoicesSnap = await db.ref("invoices").once("value");
    const allInvoices = allInvoicesSnap.val() || {};
    
    // Get old invoice data from already fetched data (no extra fetch!)
    let oldInvoiceData = null;
    if (isUpdate) {
      for (const [key, inv] of Object.entries(allInvoices)) {
        if (inv && inv.invoiceNumber === data.invoiceNumber) {
          oldInvoiceData = inv;
          break;
        }
      }
    }

    // Find existing invoice key or create new one
    // IMPORTANT: When updating, we must update the existing node.
    // If we can't find it, we should NOT create a new key (that causes duplicates).
    const originalInvoiceNumber =
      data.originalInvoiceNumber || data.invoiceNumber;
    let invoiceKey = null;
    if (isUpdate) {
      // Find the key for the original invoice number
      for (const [key, inv] of Object.entries(allInvoices)) {
        if (inv && inv.invoiceNumber === originalInvoiceNumber) {
          invoiceKey = key;
          break;
        }
      }

      if (!invoiceKey) {
        hideLoading();
        await modernAlert(
          `❌ Gagal update: invoice dengan nomor nota <b>${originalInvoiceNumber}</b> tidak ditemukan.<br><br>Untuk mencegah duplikasi, sistem membatalkan penyimpanan.`,
          "Invoice Tidak Ditemukan",
          "error"
        );
        return;
      }
    } else {
      // Check for duplicate invoice number when creating new invoice
      for (const [key, inv] of Object.entries(allInvoices)) {
        if (inv && inv.invoiceNumber === data.invoiceNumber) {
          hideLoading();
          await modernAlert(
            `❌ Nomor nota ${data.invoiceNumber} sudah digunakan!<br><br>Silakan gunakan nomor nota yang berbeda.`,
            "Nomor Nota Duplikat",
            "error"
          );
          return;
        }
      }
    }

    // If no key found (new invoice), generate one
    if (!invoiceKey) {
      invoiceKey =
        "-" +
        Date.now().toString(36) +
        Math.random().toString(36).substring(2, 9);
    }

    // ⚡ OPTIMASI: Simpan ke IndexedDB dulu, lalu queue untuk Firebase
    // Ini menghemat Firebase usage dan mendukung offline mode
    const invoicePath = "invoices/" + invoiceKey;
    
    // Simpan ke IndexedDB dulu (local-first)
    if (typeof HybridDB !== 'undefined' && HybridDB.localSet) {
      await HybridDB.localSet(invoicePath, data);
      console.log(`💾 Invoice saved to IndexedDB: ${invoiceKey}`);
    }
    
    // Simpan ke Firebase (atau queue jika offline)
    if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
      // Offline mode - tambahkan ke queue
      await PendingSyncQueue.addToQueue('set', invoicePath, data, { priority: 'high' });
      console.log(`📝 Invoice queued for sync: ${invoiceKey}`);
    } else {
      // Online - langsung save ke Firebase
      await db.ref(invoicePath).set(data);
      console.log(`🔥 Invoice saved to Firebase: ${invoiceKey}`);
    }
    
    const saveTime = performance.now() - startTime;
    console.log(`✅ Invoice saved with key: ${invoiceKey} (${saveTime.toFixed(0)}ms)`);
    
    // Invalidate cache after save
    DataCache.invalidate('invoices');
    invalidateInvoicesCache(); // Invalidate memory cache juga

    // Auto-add to production queue if it's a production order
    // ⚡ OPTIMASI: Kurangi console.log yang tidak perlu
    const DEBUG_SAVE = false;

    // Function to check if items have changed (not just price/payment)
    function hasItemsChanged(oldItems, newItems) {
      if (!oldItems || !newItems) return true;
      if (oldItems.length !== newItems.length) return true;
      
      // Compare items excluding price-only changes
      for (let i = 0; i < oldItems.length; i++) {
        const oldItem = oldItems[i];
        const newItem = newItems[i];
        
        // Check significant properties (name, qty, unit, category)
        if (
          oldItem.name !== newItem.name ||
          oldItem.qty !== newItem.qty ||
          oldItem.unit !== newItem.unit ||
          oldItem.category !== newItem.category
        ) {
          return true;
        }
      }
      
      return false;
    }

    // Check if this is just a payment/price update without item changes
    const isJustPaymentUpdate = isUpdate && oldInvoiceData && 
      !hasItemsChanged(oldInvoiceData.items, data.items);
    
    if (DEBUG_SAVE && isJustPaymentUpdate) {
      console.log("💰 Hanya perubahan pembayaran/harga, skip production queue");
    }

    // ⚡ OPTIMASI: Run production queue & shares update in parallel (non-blocking)
    const parallelTasks = [];
    
    // Production queue update (async, don't wait)
    if (data.items && data.items.length > 0 && window.addToProductionQueue && !isJustPaymentUpdate) {
      if (DEBUG_SAVE) console.log("✅ Processing production queue...");
      
      const productionTask = (async () => {
        try {
          const existingQueue = await window.getAllProductionQueue();
          const queueForThisInvoice = existingQueue.filter(
            (q) => q.invoiceNumber === data.invoiceNumber
          );

          if (queueForThisInvoice.length > 0 && isUpdate) {
            // Group old and new items by category
            const oldItemsByCategory = {};
            const newItemsByCategory = {};

            if (oldInvoiceData && oldInvoiceData.items) {
              oldInvoiceData.items.forEach((item) => {
                const cat = item.category || "LAINNYA";
                if (!oldItemsByCategory[cat]) oldItemsByCategory[cat] = [];
                oldItemsByCategory[cat].push(item);
              });
            }

            data.items.forEach((item) => {
              const cat = item.category || "LAINNYA";
              if (!newItemsByCategory[cat]) newItemsByCategory[cat] = [];
              newItemsByCategory[cat].push(item);
            });

            // ⚡ OPTIMASI: Batch all queue updates together
            const updates = [];
            const deletions = [];
            
            for (const queueItem of queueForThisInvoice) {
              const category = queueItem.orderCategory;

              if (newItemsByCategory[category]) {
                // Category still exists, update item details
                const items = newItemsByCategory[category];
                const itemsSummary = items
                  .map((item) => `${item.name} (${item.qty} ${item.unit || "pcs"})`)
                  .join(", ");

                updates.push(
                  window.updateProductionQueueItem(queueItem.key, {
                    customerName: data.customerName,
                    orderName: itemsSummary,
                    items: items,
                    dateline: data.dateline || "",
                    mockup: data.mockup || "",
                  })
                );

                // Mark this category as processed
                delete newItemsByCategory[category];
              } else {
                // Category removed, delete queue item
                deletions.push(window.deleteProductionQueueItem(queueItem.key));
              }
            }
            
            // Execute all updates and deletions in parallel
            await Promise.all([...updates, ...deletions]);

            // Add new categories that weren't in old invoice
            if (Object.keys(newItemsByCategory).length > 0) {
              // Filter out categories that were previously deleted
              const deletedCards = data.deletedProductionCards || [];
              const categoriesToAdd = {};
              
              for (const [cat, items] of Object.entries(newItemsByCategory)) {
                if (!deletedCards.includes(cat)) {
                  categoriesToAdd[cat] = items;
                } else {
                  console.log(`â›” Skip kategori ${cat} - sudah pernah dihapus`);
                }
              }
              
              if (Object.keys(categoriesToAdd).length > 0) {
                console.log(
                  "➕ Menambahkan kategori baru yang belum pernah dihapus:",
                  Object.keys(categoriesToAdd)
                );
                await window.addToProductionQueue(data, categoriesToAdd);
              } else {
                console.log("ℹ️ Semua kategori baru sudah pernah dihapus, skip");
              }
            }
          } else if (queueForThisInvoice.length === 0) {
            const deletedCards = data.deletedProductionCards || [];
            if (deletedCards.length > 0) {
              const itemsByCategory = {};
              data.items.forEach((item) => {
                const cat = item.category || "LAINNYA";
                if (!deletedCards.includes(cat)) {
                  if (!itemsByCategory[cat]) itemsByCategory[cat] = [];
                  itemsByCategory[cat].push(item);
                }
              });
              
              // Hanya tambahkan kategori yang tidak pernah dihapus
              if (Object.keys(itemsByCategory).length > 0) {
                console.log("➕ Menambahkan kategori yang belum pernah dihapus:", Object.keys(itemsByCategory));
                await window.addToProductionQueue(data, itemsByCategory);
                console.log("✅ Successfully added filtered items to production queue!");
              } else {
                console.log("ℹ️ Semua kategori sudah pernah dihapus, skip production queue");
              }
            } else {
              // Tidak ada riwayat penghapusan, tambahkan semua
              console.log("🚀 Tidak ada riwayat penghapusan, tambahkan semua ke production queue...");
              await window.addToProductionQueue(data);
              console.log("✅ Successfully added to production queue!");
            }
          } else {
            console.log(
              "ℹ️ Invoice sudah di queue dan tidak ada perubahan kategori"
            );
          }
        } catch (err) {
          console.error("❌ Error processing production queue:", err);
        }
      })();
      
      parallelTasks.push(productionTask);
    } else {
      console.log("⚠️ Skipping production queue - requirements not met");
      if (!data.items || data.items.length === 0) {
        console.log("  Reason: No items found");
      } else if (!window.addToProductionQueue) {
        console.log("  Reason: addToProductionQueue function not available");
      }
    }

    // Update shares (async, don't wait)
    if (updateShares) {
      const shareTask = (async () => {
        try {
          if (typeof updateInvoiceShares === "function") {
            await updateInvoiceShares(data.invoiceNumber, data);
            console.log("✅ Invoice shares updated in Firebase (realtime sync)");
          }
        } catch (shareError) {
          console.error("⚠️ Failed to update invoice shares:", shareError);
        }
      })();
      
      parallelTasks.push(shareTask);
    }

    // ⚡ OPTIMASI: Jalankan parallel tasks di background, JANGAN tunggu!
    // Invoice sudah tersimpan, user tidak perlu menunggu production queue & shares
    if (parallelTasks.length > 0) {
      Promise.all(parallelTasks).then(() => {
        console.log("✅ Background tasks completed");
      }).catch(err => {
        console.error("⚠️ Background tasks error:", err);
      });
    }
    
    const totalTime = performance.now() - startTime;
    console.log(`⏱️ Total save time: ${totalTime.toFixed(0)}ms`);
    
    // ⚡ Hide loading immediately after save
    hideLoading();

    if (showSuccessAlert) {
      console.log("🔄 Menampilkan popup sukses...");
      try {
        await modernAlert("Data berhasil disimpan!", "Berhasil", "success");
        console.log("✅ Popup sukses ditampilkan");
      } catch (error) {
        console.error("❌ Error menampilkan popup:", error);
        alert("Data berhasil disimpan!"); // Fallback
      }
    }

    if (redirectToBookkeeping) {
      // Show loading after popup closed - prevent user clicks until bookkeeping page loads
      if (showBookkeepingLoading) {
        showLoading("Menuju halaman pembukuan...");
        enableRefreshGuard("Mohon tunggu, sedang memuat halaman pembukuan...");
      }

      // Redirect to bookkeeping page
      const bookkeepingBtn = document.getElementById("bookkeeping");
      if (bookkeepingBtn) {
        bookkeepingBtn.click();
      }
      // Note: hideLoading() will be called by bookkeeping page load handler
    }
  } catch (e) {
    hideLoading();
    disableRefreshGuard();
    await modernAlert("Gagal simpan: " + e.message, "Error", "error");
  }
}
async function deleteInvoiceFromFirebase(invoiceNumber) {
  showLoading("Menghapus nota...");
  try {
    console.log("🗑️ Deleting invoice:", invoiceNumber);

    // Get all invoices
    const allInvoicesSnap = await db.ref("invoices").once("value");
    let allInvoices = allInvoicesSnap.val() || {};

    // Find invoice key by number, then write tombstone at invoices/<key>
    // This avoids rewriting the whole invoices root (fast) and also masks
    // any legacy root entry when using the IndexedDB compatibility layer.
    let invoiceKey = null;
    for (const [key, inv] of Object.entries(allInvoices)) {
      if (inv && inv.invoiceNumber === invoiceNumber) {
        invoiceKey = key;
        break;
      }
    }

    if (!invoiceKey) {
      console.log("⚠️ Invoice not found");
      hideLoading();
      return;
    }

    await db.ref("invoices/" + invoiceKey).set(null);
    console.log("✅ Invoice deleted successfully:", invoiceKey);
    
    // Invalidate cache after delete
    DataCache.invalidate('invoices');
    invalidateInvoicesCache(); // Invalidate memory cache juga
    
    hideLoading();
  } catch (e) {
    hideLoading();
    console.error("❌ Error deleting invoice:", e);
    throw e;
  }
}

async function saveExpenseToFirebase(data, expenseKey) {
  // ⚡ OPTIMASI: Simpan ke IndexedDB dulu untuk hemat Firebase usage
  let key = expenseKey;
  
  if (expenseKey) {
    // Update existing expense
    const expensePath = "expenses/" + expenseKey;
    
    // Simpan ke IndexedDB dulu
    if (typeof HybridDB !== 'undefined' && HybridDB.localSet) {
      await HybridDB.localSet(expensePath, data);
      console.log(`💾 Expense saved to IndexedDB: ${expenseKey}`);
    }
    
    // Simpan ke Firebase (atau queue jika offline)
    if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
      await PendingSyncQueue.addToQueue('set', expensePath, data, { priority: 'normal' });
      console.log(`📝 Expense queued for sync: ${expenseKey}`);
    } else {
      await db.ref(expensePath).set(data);
      console.log(`🔥 Expense saved to Firebase: ${expenseKey}`);
    }
  } else {
    // Generate new key for push
    key = "-" + Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
    const expensePath = "expenses/" + key;
    
    // Simpan ke IndexedDB dulu
    if (typeof HybridDB !== 'undefined' && HybridDB.localSet) {
      await HybridDB.localSet(expensePath, data);
      console.log(`💾 New expense saved to IndexedDB: ${key}`);
    }
    
    // Simpan ke Firebase (atau queue jika offline)
    if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
      await PendingSyncQueue.addToQueue('set', expensePath, data, { priority: 'normal' });
      console.log(`📝 New expense queued for sync: ${key}`);
    } else {
      await db.ref(expensePath).set(data);
      console.log(`🔥 New expense saved to Firebase: ${key}`);
    }
  }
  
  // Invalidate cache after save
  DataCache.invalidate('expenses');
  
  return key;
}
async function deleteExpenseFromFirebase(expenseKey) {
  showLoading("Menghapus pengeluaran...");
  try {
    await db.ref("expenses/" + expenseKey).remove();
    // Invalidate cache after delete
    DataCache.invalidate('expenses');
    hideLoading();
  } catch (e) {
    hideLoading();
    throw e;
  }
}

// --- INVOICE NUMBER GENERATION (now from Firebase) ---
async function generateInvoiceNumber() {
  const date = invoiceDateInput.value;
  if (!date) return "";
  const [yyyy, mm, dd] = date.split("-");
  const base = `INV-${dd}${mm}${yyyy}`;
  const invoices = await getAllInvoices();
  let nums = invoices
    .filter((inv) => inv.invoiceNumber && inv.invoiceNumber.startsWith(base))
    .map((inv) => {
      const m = inv.invoiceNumber.match(/-(\d{3})$/);
      return m ? parseInt(m[1], 10) : 0;
    });
  let next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${base}-${String(next).padStart(3, "0")}`;
}
async function setAutoInvoiceNumber(forceRegenerate = false) {
  if (!invoiceDateInput || !invoiceDateInput.value) return;
  if (!invoiceNumberInput) return;

  // Never auto-change invoice number while editing an existing invoice.
  if (isInvoiceEditMode()) return;

  const current = (invoiceNumberInput.value || "").trim();
  const isAuto = invoiceNumberInput.getAttribute("data-auto-generated") === "1";
  const looksLikePlaceholder =
    current.startsWith("INV-") && !/^INV-\d{8}-\d{3}$/i.test(current);

  // 1) Always fill if empty, or if the field still looks like a placeholder.
  if (!current || looksLikePlaceholder) {
    invoiceNumberInput.value = await generateInvoiceNumber();
    invoiceNumberInput.setAttribute("data-auto-generated", "1");
    return;
  }

  // 2) Regenerate only when explicitly requested AND current number was auto-generated
  if (forceRegenerate && isAuto) {
    invoiceNumberInput.value = await generateInvoiceNumber();
    invoiceNumberInput.setAttribute("data-auto-generated", "1");
  }
}

// If user types invoice number manually, stop auto-overwriting it.
if (invoiceNumberInput) {
  invoiceNumberInput.addEventListener("input", function () {
    if (isInvoiceEditMode()) return;
    invoiceNumberInput.removeAttribute("data-auto-generated");
  });
}
if (invoiceDateInput) {
  invoiceDateInput.addEventListener("change", () => setAutoInvoiceNumber(true));
  invoiceDateInput.addEventListener("blur", () => setAutoInvoiceNumber(true));
}
document
  .getElementById("customer-name")
  .addEventListener("input", () => setAutoInvoiceNumber(false));
// Event listener sudah ditambahkan di atas saat deklarasi variabel orderNameInput

// === CUSTOMER NAME AUTOCOMPLETE & MANAGEMENT ===
// Fungsi untuk mengelola daftar pelanggan
const CustomerManager = {
  // Get all customers from Firebase
  getCustomers: async function () {
    try {
      const snap = await db.ref("customerList").once("value");
      const val = snap.val();
      return val ? Object.values(val) : [];
    } catch (e) {
      console.error("Error loading customer list:", e);
      return [];
    }
  },

  // Save customer list to Firebase
  saveCustomers: async function (customers) {
    try {
      // Convert array to object for Firebase
      const customersObj = {};
      customers.forEach((name, idx) => {
        customersObj[idx] = name;
      });
      
      const customerPath = "customerList";
      
      // ⚡ OPTIMASI: Simpan ke IndexedDB dulu
      if (typeof HybridDB !== 'undefined' && HybridDB.localSet) {
        await HybridDB.localSet(customerPath, customersObj);
        console.log(`💾 Customer list saved to IndexedDB`);
      }
      
      // Simpan ke Firebase (atau queue jika offline)
      if (typeof PendingSyncQueue !== 'undefined' && !navigator.onLine) {
        await PendingSyncQueue.addToQueue('set', customerPath, customersObj, { priority: 'low' });
        console.log(`📝 Customer list queued for sync`);
      } else {
        await db.ref(customerPath).set(customersObj);
        console.log(`🔥 Customer list saved to Firebase`);
      }
    } catch (e) {
      console.error("Error saving customer list:", e);
    }
  },

  // Add new customer to list (if not exists)
  addCustomer: async function (customerName) {
    if (!customerName || !customerName.trim()) return;

    const name = customerName.trim().toUpperCase();
    const customers = await this.getCustomers();

    // Check if customer already exists (case-insensitive)
    if (!customers.some((c) => c.toUpperCase() === name)) {
      customers.push(name);
      // Sort alphabetically
      customers.sort();
      await this.saveCustomers(customers);
      console.log("✅ Customer added:", name);
    }
  },

  // Search customers by query
  searchCustomers: async function (query) {
    if (!query || !query.trim()) return [];

    const searchTerm = query.trim().toUpperCase();
    const customers = await this.getCustomers();

    return customers
      .filter((c) => c.toUpperCase().includes(searchTerm))
      .slice(0, 10); // Limit to 10 results
  },

  // Remove customer from list
  removeCustomer: async function (customerName) {
    const name = customerName.trim().toUpperCase();
    const customers = await this.getCustomers();
    const filtered = customers.filter((c) => c.toUpperCase() !== name);
    await this.saveCustomers(filtered);
  },
};

// Setup autocomplete for customer name input
function setupCustomerAutocomplete() {
  const customerInput = document.getElementById("customer-name");
  if (!customerInput) return;

  let autocompleteDiv = document.getElementById("customer-autocomplete");

  // Create autocomplete dropdown if doesn't exist
  if (!autocompleteDiv) {
    autocompleteDiv = document.createElement("div");
    autocompleteDiv.id = "customer-autocomplete";
    autocompleteDiv.className = "autocomplete-dropdown customer-autocomplete";
    autocompleteDiv.style.display = "none";
    customerInput.parentNode.style.position = "relative";
    customerInput.parentNode.appendChild(autocompleteDiv);
  }

  let selectedIndex = -1;

  // Function to show autocomplete suggestions
  async function showSuggestions(query) {
    const suggestions = await CustomerManager.searchCustomers(query);

    if (suggestions.length === 0) {
      autocompleteDiv.style.display = "none";
      return;
    }

    autocompleteDiv.innerHTML = "";
    suggestions.forEach((customer, index) => {
      const div = document.createElement("div");
      div.textContent = customer;
      div.dataset.index = index;

      div.onclick = function () {
        customerInput.value = customer;
        autocompleteDiv.style.display = "none";
        selectedIndex = -1;
        setAutoInvoiceNumber();
      };

      autocompleteDiv.appendChild(div);
    });

    autocompleteDiv.style.display = "block";
    selectedIndex = -1;
  }

  // Function to hide autocomplete
  function hideSuggestions() {
    setTimeout(() => {
      autocompleteDiv.style.display = "none";
      selectedIndex = -1;
    }, 200);
  }

  // Input event - show suggestions
  customerInput.addEventListener("input", function (e) {
    const query = e.target.value;
    if (query.trim().length > 0) {
      showSuggestions(query);
    } else {
      autocompleteDiv.style.display = "none";
    }
  });

  // Focus event - show all customers
  customerInput.addEventListener("focus", async function () {
    const query = this.value.trim();
    if (query.length > 0) {
      showSuggestions(query);
    } else {
      // Show all customers when focused (empty)
      const allCustomers = (await CustomerManager.getCustomers()).slice(0, 10);
      if (allCustomers.length > 0) {
        autocompleteDiv.innerHTML = "";
        allCustomers.forEach((customer, index) => {
          const div = document.createElement("div");
          div.textContent = customer;
          div.dataset.index = index;

          div.onclick = function () {
            customerInput.value = customer;
            autocompleteDiv.style.display = "none";
            selectedIndex = -1;
            setAutoInvoiceNumber();
          };

          autocompleteDiv.appendChild(div);
        });
        autocompleteDiv.style.display = "block";
      }
    }
  });

  // Blur event - hide suggestions
  customerInput.addEventListener("blur", function () {
    hideSuggestions();
  });

  // Keyboard navigation
  customerInput.addEventListener("keydown", function (e) {
    const items = autocompleteDiv.querySelectorAll("div");

    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % items.length;
      updateSelection(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex = selectedIndex <= 0 ? items.length - 1 : selectedIndex - 1;
      updateSelection(items);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && items[selectedIndex]) {
        customerInput.value = items[selectedIndex].textContent;
        autocompleteDiv.style.display = "none";
        selectedIndex = -1;
        setAutoInvoiceNumber();
      }
    } else if (e.key === "Escape") {
      autocompleteDiv.style.display = "none";
      selectedIndex = -1;
    }
  });

  function updateSelection(items) {
    items.forEach((item, index) => {
      if (index === selectedIndex) {
        item.classList.add("active");
        item.scrollIntoView({ block: "nearest" });
      } else {
        item.classList.remove("active");
      }
    });
  }
}

// Initialize customer autocomplete when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupCustomerAutocomplete);
} else {
  setupCustomerAutocomplete();
}

// Function to load existing customer names from invoices
async function loadExistingCustomers() {
  try {

    let invoices = await getFromDBFresh("invoices");
    if (!invoices) {
      return;
    }
    // If invoices is an object, convert to array
    if (!Array.isArray(invoices)) {
      invoices = Object.values(invoices);
    }
    if (invoices.length === 0) {
      return;
    }
    // Extract unique customer names from invoices
    const customerNames = new Set();
    invoices.forEach((invoice) => {
      if (invoice && invoice.customerName && invoice.customerName.trim()) {
        customerNames.add(invoice.customerName.trim().toUpperCase());
      }
    });

    // Merge with existing customers
    const existingCustomers = await CustomerManager.getCustomers();
    existingCustomers.forEach((name) => customerNames.add(name.toUpperCase()));

    // Save all unique customers
    const allCustomers = Array.from(customerNames).sort();
    await CustomerManager.saveCustomers(allCustomers);
  } catch (error) {
    console.error("❌ Error loading existing customers:", error);
  }
}

// Load existing customers on startup
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadExistingCustomers);
} else {
  loadExistingCustomers();
}

// Mockup image upload and preview
let mockupDataUrl = "";

// Tambahkan tombol hapus mockup
let removeMockupBtn = document.createElement("button");
removeMockupBtn.type = "button";
removeMockupBtn.id = "remove-mockup-btn";
removeMockupBtn.textContent = "Hapus Gambar";
removeMockupBtn.style =
  "margin-left:8px;display:none;background:slategray;color:#fff;padding:4px 10px;border-radius:5px;border:none;cursor:pointer;font-size:0.95em;";

// Sisipkan tombol setelah mockupPreview
if (mockupPreview && mockupPreview.parentNode) {
  mockupPreview.parentNode.insertBefore(
    removeMockupBtn,
    mockupPreview.nextSibling
  );
}

// === KOMPRESI GAMBAR UNTUK MENGHEMAT BANDWIDTH FIREBASE ===
async function compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.7) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        
        // Create canvas and compress
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to compressed JPEG
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        
        // Log compression stats
        const originalSize = e.target.result.length;
        const compressedSize = compressedDataUrl.length;
        const savings = ((1 - compressedSize / originalSize) * 100).toFixed(1);
        console.log(`🗜️ Gambar dikompresi: ${(originalSize/1024).toFixed(1)}KB → ${(compressedSize/1024).toFixed(1)}KB (hemat ${savings}%)`);
        
        resolve(compressedDataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

mockupInput.addEventListener("change", async function (e) {
  const file = e.target.files[0];
  if (!file) {
    mockupPreview.style.display = "none";
    mockupDataUrl = "";
    removeMockupBtn.style.display = "none";
    return;
  }
  
  // Kompresi gambar untuk menghemat bandwidth Firebase
  try {
    mockupPreview.style.display = "block";
    mockupPreview.src = ""; // Show loading state
    mockupPreview.alt = "Mengkompresi gambar...";
    
    mockupDataUrl = await compressImage(file, 800, 800, 0.7);
    mockupPreview.src = mockupDataUrl;
    mockupPreview.alt = "Mockup";
    removeMockupBtn.style.display = "inline-block";
  } catch (err) {
    console.error("Error compressing image:", err);
    // Fallback to original
    const reader = new FileReader();
    reader.onload = function (evt) {
      mockupDataUrl = evt.target.result;
      mockupPreview.src = mockupDataUrl;
      mockupPreview.style.display = "block";
      removeMockupBtn.style.display = "inline-block";
    };
    reader.readAsDataURL(file);
  }
});

// Tombol hapus gambar mockup
removeMockupBtn.onclick = function () {
  mockupPreview.style.display = "none";
  mockupPreview.src = "";
  mockupInput.value = "";
  mockupDataUrl = "";
  removeMockupBtn.style.display = "none";
};

// When loading invoice, show mockup preview if exists
function setMockupPreview(dataUrl) {
  if (dataUrl) {
    mockupPreview.src = dataUrl;
    mockupPreview.style.display = "block";
    mockupDataUrl = dataUrl;
    removeMockupBtn.style.display = "inline-block";
  } else {
    mockupPreview.style.display = "none";
    mockupPreview.src = "";
    mockupDataUrl = "";
    removeMockupBtn.style.display = "none";
  }
}

// Add item row
function addItem(item) {
  const tr = createItemRow(item);
  orderItems.appendChild(tr);
  updateTotals();
  tr.querySelectorAll("input, select").forEach((input) => {
    input.addEventListener("input", updateTotals);
  });

  // Handle size dropdown change
  const sizeSelect = tr.querySelector(".item-size");
  const sizeCustomInput = tr.querySelector(".item-size-custom");

  sizeSelect.addEventListener("change", function () {
    if (this.value === "custom") {
      sizeCustomInput.style.display = "block";
      sizeCustomInput.focus();
    } else {
      sizeCustomInput.style.display = "none";
      sizeCustomInput.value = "";
    }
  });

  tr.querySelector(".remove-item").onclick = () => {
    tr.remove();
    updateTotals();
  };
  enableItemNameAutocomplete(tr);
}
addItemBtn.onclick = () => {
  const lastRow = orderItems.querySelector("tr:last-child");
  if (lastRow) {
    // Copy data dari baris terakhir
    const sizeSelect = lastRow.querySelector(".item-size");
    const sizeCustomInput = lastRow.querySelector(".item-size-custom");
    let sizeValue = sizeSelect.value;

    // If custom was selected, use the custom input value
    if (sizeValue === "custom" && sizeCustomInput.value) {
      sizeValue = sizeCustomInput.value;
    }

    const lastData = {
      category: lastRow.querySelector(".item-category").value,
      name: lastRow.querySelector(".item-name").value,
      size: sizeValue,
      qty: lastRow.querySelector(".item-qty").value,
      unit: lastRow.querySelector(".item-unit").value,
      price: lastRow.querySelector(".item-price").value,
    };
    addItem(lastData);
  } else {
    addItem();
  }
};

// Update header tabel invoice (tambahkan kolom Satuan)
document.addEventListener("DOMContentLoaded", function () {
  const orderTableHead = document.querySelector("#order-table thead tr");
  if (orderTableHead && orderTableHead.children.length === 6) {
    // Tambah kolom Satuan setelah Qty
    const satuanTh = document.createElement("th");
    satuanTh.textContent = "Satuan";
    orderTableHead.insertBefore(satuanTh, orderTableHead.children[3]);
  }
  // Update tfoot colspan
  const tfootRow = document.querySelector("#order-table tfoot tr");
  if (tfootRow && tfootRow.children.length === 6) {
    tfootRow.children[0].setAttribute("colspan", "3");
  }
});

function parseNumberInput(val) {
  // Hilangkan semua karakter selain digit dan koma/desimal
  val = (val || "").toString().replace(/[^\d,]/g, "");
  // Ganti koma dengan titik jika ada
  val = val.replace(",", ".");
  return Number(val) || 0;
}

// Update totals
function updateTotals() {
  let qtySum = 0,
    priceSum = 0;
  orderItems.querySelectorAll("tr").forEach((tr) => {
    const qty = Number(tr.querySelector(".item-qty").value) || 0;
    const price = Number(tr.querySelector(".item-price").value) || 0;
    const total = qty * price;
    tr.querySelector(".item-total").textContent = formatNumber(total);
    qtySum += qty;
    priceSum += total;
  });
  totalQty.textContent = qtySum;
  totalPrice.textContent = formatNumber(priceSum);

  // Payment calculation
  const paid = parseNumberInput(paidAmount.value);
  const disc = Number(discount.value) || 0;

  // PERBAIKAN: Kalkulasi dengan pembulatan untuk menghindari floating point error
  let unpaid = Math.max(priceSum - disc - paid, 0);
  unpaid = Math.round(unpaid * 100) / 100;

  const change = Math.max(paid + disc - priceSum, 0);
  unpaidAmount.textContent = formatNumber(unpaid);
  changeAmount.textContent = formatNumber(change);
}
orderItems.addEventListener("input", updateTotals);
paidAmount.addEventListener("input", updateTotals);
discount.addEventListener("input", updateTotals);

if (paidFullBtn) {
  paidFullBtn.onclick = function () {
    // Ambil total harga dan diskon
    const total =
      Number(
        totalPrice.textContent
          .toString()
          .replace(/[^\d,]/g, "")
          .replace(",", ".")
      ) || 0;
    const disc = Number(discount.value) || 0;
    const toPay = Math.max(total - disc, 0);
    paidAmount.value = toPay;
    updateTotals();
    paidAmount.focus();
  };
}

// Collect invoice data
function collectInvoiceData() {
  const invoiceDate = document.getElementById("invoice-date").value;
  const invoiceNumber = document.getElementById("invoice-number").value;
  const customerName = document.getElementById("customer-name").value;

  // Ambil nama pesanan (manual input)
  const orderName = orderNameInput ? orderNameInput.value.trim() : "";

  console.log("🔍 collectInvoiceData - Mengambil items dari tabel...");

  // Ambil orderCategory dari item pertama yang ada kategorinya (untuk workflow produksi)
  const items = Array.from(orderItems.querySelectorAll("tr"))
    .map((tr, index) => {
      const categorySelect = tr.querySelector(".item-category");
      const category = categorySelect?.value || "";
      const name = tr.querySelector(".item-name").value;

      // Get size value - check if custom was selected
      const sizeSelect = tr.querySelector(".item-size");
      const sizeCustomInput = tr.querySelector(".item-size-custom");
      let sizeValue = sizeSelect?.value || "";

      // If "custom" is selected and there's a custom value, use that instead
      if (sizeValue === "custom" && sizeCustomInput?.value) {
        sizeValue = sizeCustomInput.value.trim();
      } else if (sizeValue === "custom") {
        sizeValue = ""; // If custom is selected but no value entered
      }

      console.log(
        `  Row ${
          index + 1
        }: Name="${name}", Category="${category}", Size="${sizeValue}"`
      );

      if (!category) {
        console.warn(
          `  ⚠️ Row ${
            index + 1
          } tidak punya kategori! Pastikan dropdown kategori dipilih.`
        );
      }

      return {
        category: category,
        name: name,
        size: sizeValue,
        qty: Number(tr.querySelector(".item-qty").value) || 0,
        unit: tr.querySelector(".item-unit").value,
        price: Number(tr.querySelector(".item-price").value) || 0,
      };
    })
    .filter((i) => i.name);

  console.log(`📊 Total items yang valid: ${items.length}`);
  console.log("📦 Items dengan kategori:", items);

  const orderCategory =
    items.length > 0 && items[0].category ? items[0].category : "";

  const dateline = document.getElementById("dateline").value;
  const discountVal = Number(discount.value) || 0;
  const paidVal = parseNumberInput(paidAmount.value);
  let totalQty = 0,
    totalPrice = 0;
  items.forEach((item) => {
    totalQty += item.qty;
    totalPrice += item.qty * item.price;
  });

  // PERBAIKAN: Kalkulasi unpaid dengan pembulatan untuk menghindari floating point error
  let unpaid = Math.max(totalPrice - discountVal - paidVal, 0);
  unpaid = Math.round(unpaid * 100) / 100;

  const change = Math.max(paidVal + discountVal - totalPrice, 0);

  return {
    invoiceDate,
    invoiceNumber,
    customerName,
    orderCategory,
    orderName,
    dateline,
    items,
    totalQty,
    totalPrice,
    paidAmount: paidVal,
    discount: discountVal,
    unpaidAmount: unpaid,
    changeAmount: change,
    businessName: document.querySelector(".business-name")
      ? document.querySelector(".business-name").innerHTML
      : "",
    logo: document.querySelector(".logo")
      ? document.querySelector(".logo").src
      : "",
    mockup: mockupDataUrl || "",
  };
}

// Fill invoice data
function fillInvoiceData(data) {
  const invoiceDateEl = document.getElementById("invoice-date");
  const invoiceNumberEl = document.getElementById("invoice-number");
  const customerNameEl = document.getElementById("customer-name");
  const datelineEl = document.getElementById("dateline");
  const discountEl = document.getElementById("discount");
  const paidAmountEl = document.getElementById("paid-amount");
  const businessNameEl = document.querySelector(".business-name");
  const logoEl = document.querySelector(".logo");

  // Check if invoice elements exist before filling
  if (!invoiceDateEl || !invoiceNumberEl || !customerNameEl) {
    console.warn(
      "Invoice form elements not found. Make sure you're on the nota page."
    );
    return;
  }

  invoiceDateEl.value = data.invoiceDate || data.date || "";
  invoiceNumberEl.value = data.invoiceNumber || "";
  customerNameEl.value = data.customerName || "";

  // Store original invoice number for edit tracking
  if (data.invoiceNumber) {
    invoiceNumberEl.setAttribute("data-original-invoice", data.invoiceNumber);
    invoiceNumberEl.setAttribute("readonly", "true");
    invoiceNumberEl.removeAttribute("data-auto-generated");
  }

  // Set nama pesanan
  if (orderNameInput) {
    orderNameInput.value = data.orderName || "";
  }

  if (datelineEl) datelineEl.value = data.dateline || "";
  if (orderItems) {
    orderItems.innerHTML = "";
    (data.items || []).forEach((item) => addItem(item));
  }
  if (discountEl) discountEl.value = data.discount || 0;
  if (paidAmountEl)
    paidAmountEl.value = data.paidAmount || data.amountPaid || 0;
  if (businessNameEl) {
    businessNameEl.innerHTML = "NAMA VENDORMU";
  }
  // Set alamat dan kontak
  const businessAddressEl = document.querySelector(".business-address");
  if (businessAddressEl) {
    businessAddressEl.innerHTML = "ALAMAT WORKSHOPMU";
  }
  const businessContactEl = document.querySelector(".business-contact");
  if (businessContactEl) {
    businessContactEl.innerHTML = "WhatsApp: 08123456789";
  }
  if (logoEl) {
    logoEl.style.display = "";
    logoEl.src = "assets/images/logo.png";
    logoEl.onerror = function () {
      // Hide if image fails to load
      this.style.display = "none";
    };
  }
  setMockupPreview(data.mockup);
  updateTotals();

  // Auto-generate invoice number if creating new invoice (no invoiceNumber provided)
  if (!data.invoiceNumber) {
    ensureInvoiceDateAndNumberForNew();
  }
}

// --- SAVE INVOICE (Firebase only) ---
saveBtn.onclick = async function () {
  await saveInvoiceWithOptions({
    redirectToBookkeeping: true,
    showBookkeepingLoading: true,
  });
};

// Tambahkan fungsi untuk mengunduh invoice sebagai JPG menggunakan html2canvas
async function downloadInvoiceAsJPG() {
  if (typeof html2canvas === "undefined") {
    return modernAlert(
      "html2canvas library is not loaded. Please include it in your project.",
      "Error",
      "error"
    );
  }
  const invoiceView = document.querySelector(".invoice-view");
  if (!invoiceView)
    return modernAlert("Invoice tidak ditemukan!", "Error", "error");
  
  showLoading("Membuat gambar invoice...");
  
  const controls = document.getElementById("invoice-preview-controls");
  let downloadBtn;
  if (controls) {
    downloadBtn = controls.querySelector("#download-invoice-jpg");
    if (downloadBtn) downloadBtn.classList.add("no-capture");
  }

  // Clone invoice untuk capture tanpa margin/padding dari parent
  const clone = invoiceView.cloneNode(true);
  clone.style.position = "absolute";
  clone.style.left = "-9999px";
  clone.style.top = "0";
  clone.style.margin = "0";
  clone.style.padding = "0 20px 0 0";
  clone.style.borderRadius = "0";
  clone.style.boxShadow = "none";
  clone.style.border = "none";
  clone.style.width = invoiceView.offsetWidth + "px";
  
  // Hapus margin/padding pada header dan header-image di clone
  const cloneHeader = clone.querySelector(".header");
  const cloneHeaderImageContainer = clone.querySelector(".header-image-container");
  const cloneHeaderImage = clone.querySelector(".header-image");
  
  if (cloneHeader) {
    cloneHeader.style.margin = "0";
    cloneHeader.style.padding = "0";
  }
  if (cloneHeaderImageContainer) {
    cloneHeaderImageContainer.style.margin = "0";
    cloneHeaderImageContainer.style.padding = "0";
  }
  if (cloneHeaderImage) {
    cloneHeaderImage.style.margin = "0";
    cloneHeaderImage.style.padding = "0";
  }
  
  // Hapus elemen no-capture dari clone
  clone.querySelectorAll(".no-capture").forEach(el => el.remove());
  
  document.body.appendChild(clone);

  // Try to keep logo visible in the JPG by inlining it as a data URL.
  // This avoids html2canvas "tainted canvas" issues when the image is cross-origin or blocked.
  const logoImg = clone.querySelector(".logo");
  const logoSection = clone.querySelector(".logo-section");
  let logoSectionMargin = "";
  let restoreLogoSrc = null;
  let didHideLogoForCapture = false;

  async function blobToDataUrl(blob) {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () =>
        reject(reader.error || new Error("FileReader error"));
      reader.readAsDataURL(blob);
    });
  }

  async function tryInlineImageToDataUrl(imgEl) {
    if (!imgEl) return null;
    const src = imgEl.currentSrc || imgEl.src || "";
    if (!src) return null;
    if (src.startsWith("data:")) return null;

    try {
      // Helps some browsers attempt CORS-enabled fetch.
      imgEl.crossOrigin = "anonymous";

      const response = await fetch(src, { cache: "force-cache" });
      if (!response.ok)
        throw new Error(`Fetch image failed: ${response.status}`);
      const blob = await response.blob();
      const dataUrl = await blobToDataUrl(blob);

      const originalSrc = imgEl.src;
      imgEl.src = dataUrl;
      return () => {
        imgEl.src = originalSrc;
      };
    } catch (e) {
      console.warn(
        "⚠️ Could not inline logo image for capture. Falling back.",
        e
      );
      return null;
    }
  }

  if (logoImg) {
    restoreLogoSrc = await tryInlineImageToDataUrl(logoImg);
    if (!restoreLogoSrc) {
      // Fallback: hide only if we cannot safely inline it.
      didHideLogoForCapture = true;
      logoImg.style.display = "none";
    }
  }

  // Fix logo section margin during capture
  if (logoSection) {
    logoSectionMargin = logoSection.style.marginBottom;
    logoSection.style.marginBottom = "0";
  }

  // Tunggu semua gambar di clone ter-load
  const allImages = clone.querySelectorAll("img");
  await Promise.all(
    Array.from(allImages).map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete) {
            resolve();
          } else {
            img.onload = resolve;
            img.onerror = resolve;
          }
        })
    )
  );

  // Debug: check what will be captured
  console.log("🖼️ Clone to capture:", clone);
  console.log("💸 Clone dimensions:", {
    width: clone.offsetWidth,
    height: clone.offsetHeight,
    scrollHeight: clone.scrollHeight,
  });

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      allowTaint: true,
      useCORS: true,
      logging: true,
      windowHeight: clone.scrollHeight,
      y: 0,
      x: 0,
      scrollX: 0,
      scrollY: 0,
      backgroundColor: "#ffffff",
      ignoreElements: (el) => el.classList.contains("no-capture"),
    });

    console.log("✅ Canvas created:", {
      width: canvas.width,
      height: canvas.height,
    });

    const dataUrl = canvas.toDataURL("image/jpeg", 1.0);
    const base64Data = dataUrl.replace(/^data:image\/jpeg;base64,/, "");

    if (window.cordova && window.resolveLocalFileSystemURL) {
      const fileName = `invoice_${Date.now()}.jpg`;

      window.resolveLocalFileSystemURL(
        cordova.file.externalDataDirectory,
        function (dirEntry) {
          dirEntry.getFile(
            fileName,
            { create: true, exclusive: false },
            function (fileEntry) {
              fileEntry.createWriter(function (fileWriter) {
                const blob = b64toBlob(base64Data, "image/jpeg");
                fileWriter.write(blob);
                modernAlert(
                  `✅ Invoice disimpan sebagai ${fileName} di folder aplikasi.`,
                  "Sukses",
                  "success"
                );
              });
            },
            function (err) {
              console.error("Gagal membuat file:", err);
              modernAlert("❌ Gagal menyimpan file.", "Error", "error");
            }
          );
        },
        function (err) {
          console.error("Gagal mengakses direktori:", err);
          modernAlert(
            "❌ Tidak dapat mengakses penyimpanan.",
            "Error",
            "error"
          );
        }
      );
    } else {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `invoice_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } catch (error) {
    console.error("Gagal menangkap invoice:", error);
    hideLoading();
    await modernAlert(
      "❌ Terjadi kesalahan saat membuat gambar invoice.",
      "Error",
      "error"
    );
  } finally {
    hideLoading();
    // Hapus clone dari body
    if (clone && clone.parentNode) {
      clone.parentNode.removeChild(clone);
    }
    if (downloadBtn) downloadBtn.classList.remove("no-capture");
  }
}

function b64toBlob(b64Data, contentType = "", sliceSize = 512) {
  const byteCharacters = atob(b64Data);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
}

// Fungsi untuk share invoice ke WhatsApp (lebih andal, pakai Web Share API, Clipboard, fallback download)
async function shareToWhatsApp() {
  showLoading("Menyiapkan gambar untuk share...");
  try {
    const invoiceView = document.querySelector(".invoice-view");
    if (!invoiceView) {
      hideLoading();
      alert("Invoice tidak ditemukan!");
      return;
    }

    // Clone & style for rendering
    const clone = invoiceView.cloneNode(true);
    clone.style.background = "#fff";
    clone.style.color = "#111";
    clone.style.width = `${invoiceView.offsetWidth}px`;
    clone.style.margin = "0 auto";
    clone.style.position = "static";

    function copyAllStyles(src, dest) {
      const srcStyle = getComputedStyle(src);
      for (let prop of srcStyle)
        dest.style[prop] = srcStyle.getPropertyValue(prop);
      Array.from(src.children).forEach((c, i) => {
        if (dest.children[i]) copyAllStyles(c, dest.children[i]);
      });
    }
    copyAllStyles(invoiceView, clone);

    const imgs = clone.querySelectorAll("img");
    imgs.forEach((img) => (img.crossOrigin = "anonymous"));

    const container = document.createElement("div");
    container.style.position = "fixed";
    container.style.left = "-9999px";
    container.style.top = "0";
    container.style.zIndex = "-1";
    container.appendChild(clone);
    document.body.appendChild(container);

    await Promise.all(
      Array.from(imgs).map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((r) => {
              img.onload = img.onerror = () => r();
            })
      )
    );
    await new Promise((r) => setTimeout(r, 120));

    // Render canvas
    if (typeof html2canvas === "undefined") {
      document.body.removeChild(container);
      return alert("html2canvas belum dimuat.");
    }
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#fff",
      logging: false,
      windowWidth: clone.offsetWidth,
      windowHeight: clone.offsetHeight,
      ignoreElements: (el) =>
        el.classList && el.classList.contains("no-capture"),
    });

    document.body.removeChild(container);

    // Ambil info invoice untuk teks
    const invNoEl = invoiceView.querySelector(".invoice-info");
    const invNo = invNoEl
      ? (invNoEl.textContent || "").replace(/\s+/g, " ").trim()
      : "";
    const customerEl = invoiceView.querySelector(".invoice-view-header2-left");
    const customer = customerEl
      ? (customerEl.textContent || "").replace(/\s+/g, " ").trim()
      : "";
    const totalEl = invoiceView.querySelector("tfoot tr td:last-child");
    const total = totalEl ? (totalEl.textContent || "").trim() : "";

    // Konversi canvas ke blob
    const blob = await new Promise((res) =>
      canvas.toBlob(res, "image/jpeg", 0.92)
    );
    if (!blob) throw new Error("Gagal membuat gambar.");

    const file = new File([blob], "invoice.jpg", { type: "image/jpeg" });

    // Helper to detect mobile
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(
      navigator.userAgent || ""
    );

    // 1) Coba Web Share API dengan file (paling seamless di mobile & beberapa desktop)
    hideLoading();
    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: "Invoice Pembayaran",
          text: `${invNo}\n${customer}\nTotal: ${total}`,
        });
        return;
      } catch (e) {
        // lanjut ke metode berikutnya
      }
    }

    // 2) Coba copy image ke clipboard (Chrome/Edge modern) -> pengguna tinggal paste di chat WA Web
    if (navigator.clipboard && window.ClipboardItem) {
      try {
        const item = new ClipboardItem({ [blob.type]: blob });
        await navigator.clipboard.write([item]);
        // Buka WhatsApp Web / WA mobile dan beri instruksi paste
        const waUrl = isMobile
          ? `https://wa.me/?text=${encodeURIComponent(
              `${invNo}\n${customer}\nTotal: ${total}`
            )}`
          : `https://web.whatsapp.com/send?text=${encodeURIComponent(
              `${invNo}\n${customer}\nTotal: ${total}\n\n(Gambar sudah disalin ke clipboard. Tekan Ctrl+V atau Paste di chat untuk melampirkan gambar.)`
            )}`;
        window.open(waUrl, "_blank");
        alert(
          "Gambar invoice telah disalin ke clipboard. Buka chat WhatsApp lalu tekan Ctrl+V / Paste untuk melampirkan gambar dan kirim."
        );
        return;
      } catch (e) {
        // clipboard gagal -> lanjut
      }
    }

    // 3) Fallback: sediakan unduhan otomatis + buka WhatsApp Web dengan teks agar user attach file manual
    // Trigger download
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Invoice_${new Date().toISOString().slice(0, 10)}.jpg`;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      URL.revokeObjectURL(link.href);
      link.remove();
    }, 1500);

    // Buka WA (mobile wa.me, desktop web.whatsapp.com)
    const waFallbackUrl = isMobile
      ? `https://wa.me/?text=${encodeURIComponent(
          `${invNo}\n${customer}\nTotal: ${total}\n\nGambar invoice telah diunduh. Silakan buka chat dan lampirkan file tersebut secara manual.`
        )}`
      : `https://web.whatsapp.com/send?text=${encodeURIComponent(
          `${invNo}\n${customer}\nTotal: ${total}\n\nGambar invoice telah diunduh. Lampirkan file JPG yang baru saja terunduh dan kirim.`
        )}`;
    window.open(waFallbackUrl, "_blank");
    alert(
      "Gambar invoice diunduh. Buka WhatsApp dan lampirkan file JPG secara manual jika perlu."
    );
  } catch (err) {
    hideLoading();
    console.error(err);
    alert(
      "Gagal membagikan invoice. Silakan coba unduh lalu kirim secara manual."
    );
  }
}

// View invoice (readonly)
viewBtn.onclick = function () {
  const data = collectInvoiceData();
  // Tambahkan tombol share WhatsApp di atas invoice
  const controlsHtml = `
    <div id="invoice-preview-controls">
      <button id="download-invoice-jpg" class="preview-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        <span>Download JPG</span>
      </button>
      <button id="share-wa" class="preview-btn">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 2c-5.506 0-9.969 4.463-9.969 9.969 0 1.763.459 3.419 1.263 4.863l-1.325 4.831 4.95-1.3c1.397.763 2.991 1.194 4.681 1.194 5.506 0 9.969-4.463 9.969-9.969 0-5.506-4.463-9.969-9.969-9.969zm4.847 14.231c-.247.691-1.241 1.263-1.722 1.347-.481.084-1.106.15-3.141-.697-2.603-1.084-4.284-3.725-4.413-3.894-.128-.169-1.041-1.384-1.041-2.641 0-1.256.659-1.875.894-2.131.234-.256.513-.322.684-.322.172 0 .341.003.491.009.159.006.372-.059.581.45.219.534.75 1.828.816 1.963.066.134.109.291.022.466-.087.175-.131.284-.263.438-.131.153-.275.341-.391.459-.128.128-.263.269-.113.528.15.259.663 1.094 1.422 1.769.978.872 1.8 1.144 2.059 1.275.259.131.413.109.566-.066.153-.175.656-.766.831-1.028.175-.263.35-.219.591-.131.241.087 1.531.722 1.794.853.263.131.438.197.503.309.066.113.066.653-.181 1.344z"/></svg>
        <span>WhatsApp</span>
      </button>
    </div>
  `;
  showModal("", controlsHtml + renderInvoiceView(data), true);
  // Sembunyikan tombol "Hapus Nota Tersimpan" jika ada
  const deleteBtn = document.getElementById("delete-saved-invoice");
  if (deleteBtn) deleteBtn.style.display = "none";
  // Event tombol download
  document.getElementById("download-invoice-jpg").onclick =
    downloadInvoiceAsJPG;
  // Event tombol share WhatsApp
  document.getElementById("share-wa").onclick = shareToWhatsApp;
};

// Print A4 function
printA4Btn.onclick = function () {
  const data = collectInvoiceData();

  // Render A4 invoice HTML with merged cells for identical items
  function renderA4Invoice(data) {
    // Helper: format number
    function formatNumber(num) {
      return new Intl.NumberFormat("id-ID").format(num);
    }

    // Group items by name for merging
    let grouped = {};
    (data.items || []).forEach((item) => {
      if (!item.name) return;
      if (!grouped[item.name]) grouped[item.name] = [];
      grouped[item.name].push(item);
    });

    // Generate table rows with rowspan for merged cells
    let rows = "";
    let totalQty = 0;
    let totalPrice = 0;
    Object.keys(grouped).forEach((name) => {
      const items = grouped[name];
      items.forEach((item, idx) => {
        const qty = Number(item.qty) || 0;
        const price = Number(item.price) || 0;
        const subtotal = qty * price;
        totalQty += qty;
        totalPrice += subtotal;

        rows += `<tr>`;
        // Merge cell for name (rowspan) - UPPERCASE
        if (idx === 0) {
          rows += `<td rowspan="${
            items.length
          }" style="text-align:left;vertical-align:middle;padding:8px;border:1px solid #333;font-weight:500;">${name.toUpperCase()}</td>`;
        }
        const displaySize = item.size
          ? String(item.size).trim().toUpperCase()
          : "-";
        const displayUnit = item.unit
          ? String(item.unit).trim().toUpperCase()
          : "-";
        rows += `
          <td style="text-align:center;padding:8px;border:1px solid #333;">${displaySize}</td>
          <td style="text-align:center;padding:8px;border:1px solid #333;">${qty}</td>
          <td style="text-align:center;padding:8px;border:1px solid #333;">${displayUnit}</td>
          <td style="text-align:right;padding:8px;border:1px solid #333;">${formatNumber(
            price
          )}</td>
          <td style="text-align:right;padding:8px;border:1px solid #333;font-weight:600;">${formatNumber(
            subtotal
          )}</td>
        </tr>`;
      });
    });

    const paidAmount = Number(data.paidAmount) || 0;
    const discount = Number(data.discount) || 0;
    const unpaidAmount = Number(data.unpaidAmount) || 0;
    const changeAmount = Number(data.changeAmount) || 0;

    // Mockup HTML if available
    let mockupHtml = "";
    if (data.mockup) {
      mockupHtml = `
        <div style="text-align:center;margin:20px 0;">
          <img src="${data.mockup}" alt="Mockup" style="max-width:400px;width:100%;height:auto;border:1px solid #ddd;border-radius:8px;" />
        </div>
      `;
    }

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Print Invoice A4</title>
        <style>
          @page {
            size: A4;
            margin: 15mm;
          }
          body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.4;
            color: #222;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 190mm;
            margin: 0 auto;
            padding: 10mm;
          }
          .header {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-bottom: 15px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
            gap: 10px;
            position: relative;
          }
          .header-image {
            width: 100%;
            max-width: 100%;
            height: auto;
            object-fit: contain;
          }
          .header-invoice-info {
            position: absolute;
            top: 50%;
            right: 20px;
            transform: translateY(-50%);
            text-align: right;
            background: rgba(255, 255, 255, 0.95);
            padding: 10px 15px;
            border-radius: 6px;
            font-size: 10pt;
            line-height: 1.6;
          }    position: absolute;
          .logo {
            max-width: 70px;
            height: auto;
            flex-shrink: 0;
          }
          .company-info {
            flex: 1;
            text-align: left;
          }
          .company-name {
            font-size: 18pt;
            font-weight: bold;
            color: #333;
            margin: 0 0 8px 0;
            text-transform: uppercase;
          }
          .company-address {
            font-size: 10pt;
            color: #555;
            line-height: 1.6;
            margin: 0;
          }
          .invoice-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
            font-size: 10pt;
            padding: 10px 15px;
            background: #f5f5f5;
            border: 1px solid #ddd;
            border-radius: 4px;
          }
          .invoice-info-item {
            flex: 1;
            text-align: center;
            padding: 0 10px;
            border-right: 1px solid #ddd;
          }
          .invoice-info-item:last-child {
            border-right: none;
          }
          .invoice-info-item b {
            display: block;
            margin-bottom: 4px;
            font-size: 9pt;
            color: #666;
          }
          .invoice-info-item span {
            font-weight: 600;
            font-size: 11pt;
            color: #222;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          th {
            background: #333;
            color: white;
            padding: 10px 8px;
            text-align: center;
            font-weight: bold;
            border: 1px solid #333;
            text-transform: uppercase;
            font-size: 10pt;
          }
          td {
            padding: 8px;
            border: 1px solid #333;
          }
          tfoot td {
            font-weight: bold;
            background: #f5f5f5;
          }
          .payment-section {
            margin-top: 20px;
            padding: 15px;
            border: 1px solid #333;
            background: #f9f9f9;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }
          .payment-section div {
            display: flex;
            justify-content: space-between;
            margin-bottom: 0;
            font-size: 11pt;
          }
          .payment-section b {
            min-width: 0;
          }
          .note {
            margin-top: 15px;
            padding: 10px;
            border: 1px dashed #666;
            background: #f9f9f9;
            font-size: 8pt;
            line-height: 1.4;
            display: flex;
            gap: 20px;
          }
          .note-column {
            flex: 1;
          }
          .note b {
            font-size: 8.5pt;
          }
          .receipt-section {
            margin-top: 20px;
            padding: 10px 0;
            border: none;
            background: #fff;
          }
          .receipt-title {
            font-size: 12pt;
            font-weight: bold;
            text-align: center;
            margin-bottom: 15px;
            text-transform: uppercase;
            border-bottom: 1px solid #333;
            padding-bottom: 5px;
          }
          .receipt-content {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .receipt-info {
            flex: 1;
            font-size: 10pt;
            line-height: 1.8;
          }
          .signature-box {
            width: 200px;
            text-align: center;
          }
          .signature-line {
            border-bottom: 1px solid #333;
            height: 60px;
            margin-bottom: 5px;
          }
          .signature-label {
            font-size: 10pt;
            color: #333;
          }
          @media print {
            body {
              margin: 0;
              padding: 0;
            }
            .container {
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="assets/images/header.png" alt="Header" class="header-image" />
            <div class="header-invoice-info">
              <div><b>TANGGAL:</b> ${data.invoiceDate || "-"}</div>
              <div><b>NO. NOTA:</b> ${data.invoiceNumber || "-"}</div>
            </div>
          </div>
          
          <div class="invoice-info">
            <div class="invoice-info-item">
              <b>PELANGGAN</b>
              <span>${(data.customerName || "-").toUpperCase()}</span>
            </div>
            <div class="invoice-info-item">
              <b>PESANAN</b>
              <span>${(data.orderName || "-").toUpperCase()}</span>
            </div>
            <div class="invoice-info-item">
              <b>DATELINE</b>
              <span>${(data.dateline || "-").toUpperCase()}</span>
            </div>
          </div>

          ${mockupHtml}

          <table>
            <thead>
              <tr>
                <th style="width:25%;">Nama Barang</th>
                <th style="width:12%;">Size</th>
                <th style="width:8%;">Qty</th>
                <th style="width:12%;">Satuan</th>
                <th style="width:18%;">Harga Satuan</th>
                <th style="width:20%;">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="text-align:center;border:1px solid #333;">TOTAL</td>
                <td style="text-align:center;border:1px solid #333;">${totalQty}</td>
                <td colspan="2" style="text-align:right;border:1px solid #333;">TOTAL HARGA</td>
                <td style="text-align:right;border:1px solid #333;font-weight:bold;">${formatNumber(
                  totalPrice
                )}</td>
              </tr>
            </tfoot>
          </table>

          <div class="payment-section">
            <div><b>Terbayar:</b> <span>Rp ${formatNumber(
              paidAmount
            )}</span></div>
            <div><b>Diskon:</b> <span>Rp ${formatNumber(discount)}</span></div>
            <div><b>Belum Terbayar:</b> <span>Rp ${formatNumber(
              unpaidAmount
            )}</span></div>
            <div><b>Kembalian:</b> <span>Rp ${formatNumber(
              changeAmount
            )}</span></div>
          </div>

          <div class="note">
            <div class="note-column">
              <b>Transfer Bank:</b><br>
              BRI: 123456789 a/n Namamu <br>
              BCA: 123456789 a/n Namamu
            </div>
            <div class="note-column">
              <b>Keterangan:</b><br>
              - Batas konfirmasi DP 1x24 jam setelah tagihan dikirim.<br>
              - Lewat dari 1x24 jam, maka dateline produksi dihitung setelah konfirmasi DP.<br>
              - Pastikan sudah mengecek detail pesanan, kelalaian pelanggan bukan tanggung jawab kami.
            </div>
          </div>

          <div class="receipt-section">
            <div class="receipt-title">Tanda Terima</div>
            <div class="receipt-content">
              <div class="signature-box">
                <div class="signature-line"></div>
                <div class="signature-label">Hormat Kami,</div>
              </div>
              <div class="signature-box">
                <div class="signature-line"></div>
                <div class="signature-label">Pelanggan</div>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
    return html;
  }

  // Open print window
  const win = window.open("", "", "width=800,height=900");
  const html = renderA4Invoice(data);
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 500);
};

printBtn.onclick = function () {
  const data = collectInvoiceData();

  // Render struk HTML sesuai format permintaan
  function renderStruk(data) {
    // Helper: format tanggal dd/mm/yyyy
    function formatDate(d) {
      if (!d) return "-";
      const [y, m, day] = d.split("-");
      return `${day}/${m}/${y}`;
    }
    // Nama toko & alamat
    let businessName = (data.businessName || "NAMA VENDORMU").replace(
      /\n/g,
      "<br>"
    );
    // Hapus alamat jika sudah ada di businessName
    const addressText =
      "ALAMAT WORKSHOPMU<br>WhatsApp: 08123456789";
    if (
      businessName.includes("RIAU BARAT") ||
      businessName.includes("KOTA BLITAR")
    ) {
      businessName = businessName;
    } else {
      businessName += `<br>${addressText}`;
    }
    // Group items by name, keep order
    let rows = "";
    let totalQty = 0,
      total = 0;
    (data.items || []).forEach((item) => {
      if (!item.name) return;
      const qty = Number(item.qty) || 0;
      const price = Number(item.price) || 0;
      const subtotal = qty * price;
      totalQty += qty;
      total += subtotal;
      rows += `
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:2px;">
          <div style="flex:1;">
            <span style="font-size:10px;white-space:normal;overflow:visible;text-overflow:unset;display:block;">
              - ${item.name}${item.size ? " (" + item.size + ")" : ""}
            </span>
            <span>${qty} x <span style="font-weight:bold;">${formatNumber(
        price
      )}</span></span>
          </div>
          <div style="text-align:right;min-width:60px;">
            <span style="font-weight:bold;">${formatNumber(subtotal)}</span>
          </div>
        </div>
        <div style="border-top:1px dashed #bbb;margin:2px 0 2px 0;"></div>
      `;
    });

    // Semua font pakai Segoe UI, ukuran 12px
    let html = `
      <div style="width:60mm;max-width:100vw;font-family:'Segoe UI',Arial,sans-serif;font-size:12px;line-height:1.35;background:#fff;color:#222;padding:0;margin:0;text-transform:uppercase;">
        <div style="text-align:center;margin-bottom:2px;">
          <img src="assets/images/nhljooh - imgur.png" alt="Logo" style="width:85px;height:85px;display:block;margin:0 auto 10px auto;filter:grayscale(1);" />
        </div>
        
        <div style="display:flex;justify-content:space-between;">
          <span>Tgl: ${formatDate(data.invoiceDate)}</span>
          <span>No: ${data.invoiceNumber}</span>
        </div>
        <div>Pelanggan: <b>${data.customerName || "-"}</b></div>
        <div>Pesanan: <b>${data.orderName || "-"}</b></div>
        <div style="border-top:1.2px dashed #222;margin:4px 0 5px 0;"></div>
        ${rows}
        <div style="border-top:1.2px dashed #222;margin:5px 0 5px 0;"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span>Total Qty:</span>
          <span style="font-weight:bold;">${totalQty}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span>Total:</span>
          <span style="font-weight:bold;">${formatNumber(total)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span>Diskon:</span>
          <span style="font-weight:bold;">${formatNumber(
            data.discount || 0
          )}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span>Terbayar:</span>
          <span style="font-weight:bold;">${formatNumber(
            data.paidAmount || 0
          )}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span>Belum Lunas:</span>
          <span style="font-weight:bold;">${formatNumber(
            data.unpaidAmount || 0
          )}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span>Kembalian:</span>
          <span style="font-weight:bold;">${formatNumber(
            data.changeAmount || 0
          )}</span>
        </div>
        <div style="border-top:1.2px dashed #222;margin:6px 0 0 0;"></div>
        <div style="text-align:center;margin-top:4px;line-height:1.2;font-weight:500;">
          Terima kasih<br>
          Semoga Berkah dan Manfaat
        </div>
      </div>
    `;
    return html;
  }

  // Open print window
  const win = window.open("", "", "width=400,height=600");
  const html = `
        <html>
            <head>
                <title>Print Struk</title>
                <style>
                    @media print {
                        body { margin:0; background:#fff; }
                        .struk-print { width:50mm !important; max-width:100vw; }
                    }
                </style>
            </head>
            <body>
                <div class="struk-print">
                    ${renderStruk(data)}
                </div>
            </body>
        </html>
    `;
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 400);
};

// ========== SHARE INVOICE FEATURE ==========
// Share invoice button handler - generates shareable link with Firebase
if (shareInvoiceBtn) {
  shareInvoiceBtn.onclick = async function () {
    try {
      const data = collectInvoiceData();

      // Validate invoice number
      if (!data.invoiceNumber) {
        await showPopup({
          title: "Error",
          message:
            "Invoice belum memiliki nomor. Simpan invoice terlebih dahulu.",
          type: "error",
        });
        return;
      }

      showLoading("Membuat link share...");

      // Prepare data for sharing
      const shareData = {
        invoiceNumber: data.invoiceNumber,
        invoiceDate: data.invoiceDate,
        customerName: data.customerName,
        businessName: data.businessName,
        orderName: data.orderName,
        orderCategory: data.orderCategory,
        items: data.items,
        mockup: data.mockup,
        discount: data.discount,
        paidAmount: data.paidAmount,
        unpaidAmount: data.unpaidAmount,
        dateline: data.dateline,
      };

      // Attach current production progress (if any) so share.html can show stages immediately
      try {
        const getQueue = window.getAllProductionQueue;
        if (typeof getQueue === "function") {
          const queueItems = await getQueue();
          const candidates = (queueItems || []).filter(
            (q) => q && q.invoiceNumber === data.invoiceNumber
          );
          const bestMatch =
            candidates.find((q) => q.orderCategory === data.orderCategory) ||
            candidates[0];

          if (
            bestMatch &&
            Array.isArray(bestMatch.workflow) &&
            bestMatch.workflow.length > 0
          ) {
            shareData.prod = {
              w: bestMatch.workflow,
              cs: Number(bestMatch.currentStage) || 0,
              notes: bestMatch.notes || "",
            };
          }
        }
      } catch (e) {
        console.warn(
          "⚠️ Failed to attach production progress to shareData:",
          e
        );
      }

      // Check if Firebase is available and initialized
      let useFirebase = false;
      if (
        typeof firebase !== "undefined" &&
        typeof createShareLink === "function"
      ) {
        try {
          // Try to initialize Firebase if not already done
          if (typeof initializeFirebase === "function") {
            initializeFirebase();
          }
          useFirebase = true;
        } catch (err) {
          console.warn("Firebase initialization failed, using fallback:", err);
        }
      }

      let finalShareUrl = "";

      if (useFirebase) {
        // === FIREBASE METHOD (SHORT LINK) ===
        try {
          const shortId = await createShareLink("invoice", shareData);
          const baseUrl =
            window.location.origin +
            window.location.pathname.replace("index.html", "");
          finalShareUrl = `${baseUrl}share.html?s=${shortId}`;

          console.log("✅ Firebase link created:", finalShareUrl);
        } catch (firebaseError) {
          console.error("Firebase error, falling back:", firebaseError);
          useFirebase = false;
        }
      }

      if (!useFirebase) {
        // === FALLBACK METHOD (EMBEDDED URL) ===
        const compressedData = {
          n: shareData.invoiceNumber,
          d: shareData.invoiceDate,
          c: shareData.customerName,
          b: shareData.businessName,
          o: shareData.orderName,
          oc: shareData.orderCategory,
          i: shareData.items,
          prod: shareData.prod,
          dc: shareData.discount,
          p: shareData.paidAmount,
          u: shareData.unpaidAmount,
          dl: shareData.dateline,
        };
        const encodedData = btoa(JSON.stringify(compressedData));
        const baseUrl =
          window.location.origin +
          window.location.pathname.replace("index.html", "");
        finalShareUrl = `${baseUrl}share.html#invoice/${encodedData}`;

        console.log(
          "ℹ️ Fallback link created:",
          finalShareUrl.substring(0, 100) + "..."
        );
      }

      hideLoading();

      // Calculate total
      let totalPrice = 0;
      (data.items || []).forEach((item) => {
        const qty = Number(item.qty) || 0;
        const price = Number(item.price) || 0;
        totalPrice += qty * price;
      });
      const finalTotal = totalPrice - (Number(data.discount) || 0);

      // WhatsApp message
      const customerName = data.customerName || "Pelanggan";
      const totalItems = data.items ? data.items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0) : 0;
      const kekurangan = finalTotal - (Number(data.paidAmount) || 0);
      const datelineText = data.dateline ? new Date(data.dateline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';
      
      const waMessage = `Halo Yth, ${customerName}, Berikut adalah invoice pesanan Anda:
-  No Invoice : ${data.invoiceNumber}
- Total barang : ${totalItems}
- Total harga : ${formatCurrency(finalTotal)}
- Kekurangan : ${formatCurrency(kekurangan)}
- Perkiraan jadi tgl. : ${datelineText}

- Klik link berikut untuk melihat detail invoice :
${finalShareUrl}

${useFirebase ? "Update otomatis & real-time!\n" : ""}Terima kasih! - NAMA VENDORMU

Info rekening :
BRI: 123456789 a/n Namamu
BCA: 123456789 a/n Namamu`;

      // Copy to clipboard automatically
      try {
        await navigator.clipboard.writeText(finalShareUrl);

        // Show success popup
        const linkTypeInfo = useFirebase
          ? `<div style="padding: 10px; background: #dcfce7; border-radius: 6px; font-size: 0.85em; color: #166534; margin-bottom: 15px;">
               <strong>🚀 Firebase Link Aktif!</strong><br>
               ✅ Link pendek (~${finalShareUrl.length} karakter)<br>
               ✅ Realtime updates<br>
               ✅ Berlaku 30 hari
             </div>`
          : `<div style="padding: 10px; background: #fef3c7; border-radius: 6px; font-size: 0.85em; color: #92400e; margin-bottom: 15px;">
               ℹ️ Menggunakan metode lama (link lebih panjang).<br>
               Untuk link pendek, aktifkan Firebase Realtime Database.
             </div>`;

        const result = await showPopup({
          title: "✅ Link Berhasil Dibuat!",
          message: `
            <div style="margin: 20px 0;">
              <div style="margin-bottom: 15px; padding: 12px; background: #f0f9ff; border-radius: 8px; border-left: 4px solid #10b981;">
                <div style="font-weight: 600; margin-bottom: 8px; color: #166534;">✅ Link sudah disalin otomatis!</div>
                <div style="font-size: 0.9em; color: #166534;">Link sudah ada di clipboard, tinggal paste ke chat pelanggan.</div>
              </div>
              ${linkTypeInfo}
              <div style="margin-bottom: 15px; padding: 12px; background: #fef3c7; border-radius: 8px;">
                <div style="font-weight: 600; margin-bottom: 8px;">📄 ${
                  data.invoiceNumber
                }</div>
                <div style="font-size: 0.9em; color: #64748b;">Pelanggan: ${customerName}</div>
                <div style="font-size: 0.9em; color: #64748b;">Total: ${formatCurrency(
                  finalTotal
                )}</div>
              </div>
              <div style="margin-bottom: 15px;">
                <label style="font-weight: 600; display: block; margin-bottom: 8px; font-size: 0.9em;">Link:</label>
                <input type="text" value="${finalShareUrl}" readonly onclick="this.select()" 
                       style="width: 100%; padding: 8px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.75em; font-family: monospace;">
              </div>
            </div>
          `,
          type: "success",
          confirmText: "Preview Link 👁️",
          showCancel: true,
          cancelText: "Buka WhatsApp 💬",
        });

        if (result === true) {
          window.open(finalShareUrl, "_blank");
        } else if (result === false) {
          const encodedMessage = encodeURIComponent(waMessage);
          window.open(`https://wa.me/?text=${encodedMessage}`, "_blank");
        }
      } catch (clipErr) {
        console.error("Clipboard error:", clipErr);

        // Show without clipboard
        const result = await showPopup({
          title: "Link Berhasil Dibuat!",
          message: `
            <div style="margin: 20px 0;">
              <label style="font-weight: 600; display: block; margin-bottom: 8px;">Salin link ini:</label>
              <textarea readonly onclick="this.select()" 
                       style="width: 100%; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.8em; height: 80px;">${finalShareUrl}</textarea>
            </div>
          `,
          type: "success",
          confirmText: "Preview Link 👁️",
          showCancel: true,
          cancelText: "Buka WhatsApp 💬",
        });

        if (result === true) {
          window.open(finalShareUrl, "_blank");
        } else if (result === false) {
          const encodedMessage = encodeURIComponent(waMessage);
          window.open(`https://wa.me/?text=${encodedMessage}`, "_blank");
        }
      }
    } catch (error) {
      console.error("Error sharing invoice:", error);
      hideLoading();
      await showPopup({
        title: "Error",
        message: "Gagal membuat link share: " + error.message,
        type: "error",
      });
    }
  };
}

// Helper function for currency formatting (if not already defined)
if (typeof formatCurrency === "undefined") {
  function formatCurrency(amount) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }
}

// Render invoice view (readonly)
function renderInvoiceView(data) {
  const paidAmount = Number(data.paidAmount) || 0;
  const discount = Number(data.discount) || 0;
  const unpaidAmount = Number(data.unpaidAmount) || 0;
  const changeAmount = Number(data.changeAmount) || 0;

  // --- Watermark LUNAS jika sudah lunas ---
  let watermarkHtml = "";
  if (unpaidAmount <= 0 && paidAmount > 0) {
    let pelunasanDate = data.invoiceDate || "";
    watermarkHtml = `
      <div class="lunas-watermark" style="
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%) rotate(-7deg);
        z-index: 10;
        pointer-events: none;
        opacity: 0.13;
        font-family: 'Arial Narrow', Arial, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: center;
      ">
        <div style="
          width: 220px;
          height: 220px;
          border-radius: 50%;
          border: 7px solid slategray;
          background: rgba(255,255,255,0.12);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 24px 0 rgba(231,76,60,0.09);
        ">
          <div style="
            color: slategray;
            font-size: 2.7em;
            font-weight: bold;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            background: none;
            border: none;
            border-radius: 50%;
            padding: 0;
            margin-bottom: 8px;
            box-shadow: none;
            text-align: center;
          ">LUNAS</div>
          <div style="
            color: slategray;
            font-size: 1em;
            font-weight: 600;
            background: none;
            border-radius: 2px;
            padding: 2px 12px;
            border: 1px solid slategray;
            opacity: 0.7;
            margin-top: 2px;
            text-align: center;
          ">${pelunasanDate}</div>
        </div>
      </div>
    `;
  }

  // --- Debug: Log all items untuk memastikan semua data size ada ---
  console.log("🔍 DEBUG - All items in invoice:", data.items);

  // --- Group items by name for merging ---
  let grouped = {};
  (data.items || []).forEach((item) => {
    if (!item.name) return;
    if (!grouped[item.name]) grouped[item.name] = [];
    grouped[item.name].push(item);
  });

  console.log("📦 DEBUG - Grouped items:", grouped);

  let rows = "";
  let totalQty = 0;
  let totalPrice = 0;
  Object.keys(grouped).forEach((name) => {
    const items = grouped[name];
    items.forEach((item, idx) => {
      const qty = Number(item.qty) || 0;
      const price = Number(item.price) || 0;
      const subtotal = qty * price;
      totalQty += qty;
      totalPrice += subtotal;

      // Debug log untuk setiap item
      console.log(`🔹 Item: ${name}, Size: "${item.size}", Qty: ${qty}`);

      rows += `<tr style="border-bottom:1px dotted #ccc;">`;
      // Merge cell for name (rowspan)
      if (idx === 0) {
        rows += `<td rowspan="${items.length}" style="text-align:left;vertical-align:middle;padding:5px 4px;font-size:0.85em;">${name}</td>`;
      }
      // Kolom lain tetap per item - pastikan size ditampilkan
      const displaySize = item.size ? String(item.size).trim() : "-";
      rows += `<td style="text-align:center;padding:5px 2px;font-size:0.85em;">${displaySize}</td>
                <td style="text-align:center;padding:5px 2px;font-size:0.85em;">${qty}</td>
                <td style="text-align:center;padding:5px 2px;font-size:0.85em;">${item.unit || "-"}</td>
                <td style="text-align:right;padding:5px 4px;font-size:0.85em;">${formatNumber(price)}</td>
                <td style="text-align:right;padding:5px 4px;font-size:0.85em;font-weight:500;">${formatNumber(subtotal)}</td>
            </tr>`;
    });
  });

  const mockupHtml = data.mockup
    ? `<img src="${data.mockup}" class="mockup-large" alt="Mockup" />`
    : "";

  // Note transfer bank & keterangan (HTML 2 kolom rapi)
  const noteHtml = `
    <div class="invoice-footer-notes" style="
      margin-top: 20px;
      padding: 15px;
      border: 1px dashed #cbd5e0;
      border-radius: 8px;
      background: #f7fafc;
      font-size: 0.75em;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      color: #4a5568;
      line-height: 1.5;
    ">
      <div style="flex:1;">
        <b style="color:#2d3748; text-transform:uppercase; font-size:0.9em; display:block; margin-bottom:5px;">💳 Transfer Bank:</b>
        <div style="background:#fff; padding:8px; border-radius:6px; border:1px solid #e2e8f0;">
          BRI: 123456789 a/n Namamu<br>
          BCA: 123456789 a/n Namamu
        </div>
      </div>
      <div style="flex:1;">
        <b style="color:#2d3748; text-transform:uppercase; font-size:0.9em; display:block; margin-bottom:5px;">📝 Keterangan:</b>
        <ul style="margin:0; padding-left:15px;">
          <li>Batas konfirmasi DP 1x24 jam setelah tagihan dikirim.</li>
          <li>Lewat dari 1x24 jam, maka dateline produksi dihitung setelah konfirmasi DP.</li>
          <li>Pastikan sudah mengecek detail pesanan, kelalaian pelanggan bukan tanggung jawab kami.</li>
        </ul>
      </div>
    </div>
  `;

  return `
    <div class="invoice-container invoice-view" style="max-width:900px;width:95vw;min-width:0;margin:0 auto;position:relative;background:#fff;padding:0 20px 0 0;border-radius:0;box-shadow:none;border:none;">
        ${watermarkHtml}
        <div class="header" style="margin:0;padding:0;border:none;display:block;">
            <div class="header-image-container" style="position:relative;width:100%;display:flex;justify-content:center;align-items:flex-start;margin:0;padding:0;">
                <img src="assets/images/header.png" class="header-image" style="width:100%;max-width:100%;height:auto;object-fit:contain;display:block;margin:0;padding:0;" />
                <div class="invoice-info" style="position:absolute;top:0;right:0;z-index:10;text-align:right;background:rgba(255,255,255,0.85);backdrop-filter:blur(8px);padding:8px 12px;border-radius:0 0 0 15px;box-shadow:-2px 2px 15px rgba(0,0,0,0.1);display:flex;flex-direction:column;gap:4px;border-left:1px solid rgba(0,0,0,0.05);border-bottom:1px solid rgba(0,0,0,0.05);">
                    <div style="font-size:0.8em;font-weight:700;color:#2d3748;background:#fff;padding:2px 8px;border-radius:4px;border:1px solid #e2e8f0;white-space:nowrap;"><b>TGL:</b> ${data.invoiceDate}</div>
                    <div style="font-size:0.8em;font-weight:700;color:#2d3748;background:#fff;padding:2px 8px;border-radius:4px;border:1px solid #e2e8f0;white-space:nowrap;"><b>NO:</b> ${data.invoiceNumber}</div>
                </div>
            </div>
        </div>
        <div class="invoice-body-content" style="padding:15px 32px 15px 15px; overflow:visible;">
            <div class="header2 invoice-view-header2-flex">
                <div class="invoice-view-header2-left">
                    <div><b>Pelanggan:</b> ${data.customerName || "-"}</div>
                    <div><b>Pesanan:</b> ${data.orderName || "-"}</div>
                    <div><b>Dateline:</b> ${data.dateline || "-"}</div>
                </div>
                <div class="invoice-view-header2-right" style="overflow:visible; display:flex; justify-content:center; align-items:flex-start;">
                    ${mockupHtml}
                </div>
            </div>
        </div>
        <div class="invoice-table-wrapper" style="padding:0 15px 15px 15px; box-sizing:border-box; width:100%;">
        <table class="invoice-view-table" style="margin-bottom:10px; width:100%; border-collapse:collapse;">
            <thead>
                <tr style="border-bottom:2px solid #333;">
                    <th style="text-align:left; padding:6px 4px; font-size:0.8em; font-weight:600;">BARANG</th>
                    <th style="text-align:center; padding:6px 2px; font-size:0.8em; font-weight:600;">SIZE</th>
                    <th style="text-align:center; padding:6px 2px; font-size:0.8em; font-weight:600;">QTY</th>
                    <th style="text-align:center; padding:6px 2px; font-size:0.8em; font-weight:600;">UNIT</th>
                    <th style="text-align:right; padding:6px 4px; font-size:0.8em; font-weight:600;">HARGA</th>
                    <th style="text-align:right; padding:6px 4px; font-size:0.8em; font-weight:600;">JUMLAH</th>
                </tr>
            </thead>
            <tbody>
                ${rows}
            </tbody>
        </table>
        <div style="border-top:1px dashed #333; padding-top:8px; font-size:0.85em;">
            <div style="display:flex; justify-content:space-between; padding:3px 0;"><span>Total Qty:</span><span style="font-weight:600;">${totalQty} pcs</span></div>
            <div style="display:flex; justify-content:space-between; padding:3px 0;"><span>Sub Total:</span><span style="font-weight:600;">${formatNumber(totalPrice)}</span></div>
            <div style="display:flex; justify-content:space-between; padding:3px 0;"><span>Diskon:</span><span>${formatNumber(discount)}</span></div>
            <div style="display:flex; justify-content:space-between; padding:3px 0; border-top:1px dashed #333; margin-top:5px; padding-top:8px;"><span style="font-weight:700;">GRAND TOTAL:</span><span style="font-weight:700; font-size:1.1em;">${formatNumber(totalPrice - discount)}</span></div>
        </div>
        <div style="border-top:1px dashed #333; margin-top:8px; padding-top:8px; font-size:0.85em;">
            <div style="display:flex; justify-content:space-between; padding:3px 0;"><span>Terbayar:</span><span style="font-weight:600;">${formatNumber(paidAmount)}</span></div>
            <div style="display:flex; justify-content:space-between; padding:3px 0; ${unpaidAmount > 0 ? 'color:#c00; font-weight:600;' : ''}"><span>Sisa Tagihan:</span><span>${formatNumber(unpaidAmount)}</span></div>
            <div style="display:flex; justify-content:space-between; padding:3px 0; ${changeAmount > 0 ? 'color:#080;' : ''}"><span>Kembalian:</span><span>${formatNumber(changeAmount)}</span></div>
        </div>
        </div>
        </div>
        <div style="padding:15px;">
            ${noteHtml}
        </div>
    </div>
    `;
}

// --------- PENGELUARAN (EXPENSE) ---------
expenseBtn.onclick = function () {
  showExpenseForm();
};

function showExpenseForm(expenseData = null, expenseKey = null) {
  const html = `
        <form id="expense-form" ${
          expenseKey ? `data-expense-key="${expenseKey}"` : ""
        } style="font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
            <div style="margin-bottom:14px;">
                <label style="font-weight:bold;letter-spacing:0.08em;color:slategray;">TANGGAL:</label>
                <input type="date" id="expense-date" required value="${new Date()
                  .toISOString()
                  .slice(
                    0,
                    10
                  )}" style="text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid slategray;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
            </div>
            <div style="margin-bottom:14px;">
                <label style="font-weight:bold;letter-spacing:0.08em;color:slategray;">JENIS PENGELUARAN:</label>
                <select id="expense-type" required style="text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid slategray;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
                    <option value="">--PILIH--</option>
                    <option value="Bahan Kain">BAHAN KAIN</option>
                    <option value="Bahan Sablon">BAHAN SABLON</option>
                    <option value="Cetak">CETAK</option>
                    <option value="Ongkos Jahit">ONGKOS JAHIT</option>
                    <option value="Kebutuhan Toko">KEBUTUHAN TOKO</option>
                    <option value="Gaji">GAJI</option>
                    <option value="Iuran Wajib">IURAN WAJIB</option>
                    <option value="Lain-lain">LAIN-LAIN (ISI MANUAL)</option>
                </select>
                <input type="text" id="expense-type-manual" placeholder="ISI JENIS LAIN-LAIN" style="display:none;margin-top:4px;text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid slategray;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
            </div>
            <div style="margin-bottom:14px;">
                <label style="font-weight:bold;letter-spacing:0.08em;color:slategray;">NAMA SUPPLIER:</label>
                <input type="text" id="expense-supplier" required style="text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid slategray;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
            </div>
            <div style="margin-bottom:14px;">
                <label style="font-weight:bold;letter-spacing:0.08em;color:slategray;">RINCIAN PEMBELIAN:</label>
                <table id="expense-items-table" style="width:100%;margin-bottom:8px;border-radius: 2px;box-shadow:0 2px 12px 0 rgba(230,126,34,0.08);overflow:hidden;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
                    <thead style="background:slategray;">
                        <tr style="color:#fff;text-transform:uppercase;font-weight:bold;letter-spacing:0.07em;">
                            <th>NAMA BARANG</th>
                            <th>QTY</th>
                            <th>SATUAN</th>
                            <th>HARGA SATUAN</th>
                            <th>DISKON</th>
                            <th>JUMLAH</th>
                            <th>HAPUS</th>
                        </tr>
                    </thead>
                    <tbody id="expense-items-body">
                        <!-- Baris barang pengeluaran -->
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="7" style="text-align:center;">
                              <button type="button" id="add-expense-item" style="background:slategray;color:#fff;font-weight:bold;padding:7px 18px;border-radius:6px;border:none;cursor:pointer;text-transform:uppercase;box-shadow:0 1px 6px 0 rgba(230,126,34,0.10);font-family:'Exo', 'Segoe UI', Arial, sans-serif;">TAMBAH BARANG</button>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
            <div style="margin-bottom:14px;">
                <label style="font-weight:bold;letter-spacing:0.08em;color:slategray;">TOTAL PENGELUARAN (RP):</label>
                <input type="number" id="expense-amount" required min="0" readonly style="background:#fff;text-transform:uppercase;font-weight:bold;padding:6px 12px;border-radius:6px;border:1px solid slategray;color:slategray;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">
            </div>
            <button type="submit" style="margin-top:8px;background:slategray;color:#fff;font-weight:bold;padding:10px 24px;border-radius: 2px;border:none;cursor:pointer;text-transform:uppercase;box-shadow:0 2px 12px 0 rgba(230,126,34,0.13);font-size:1.08em;letter-spacing:0.08em;font-family:'Exo', 'Segoe UI', Arial, sans-serif;">SIMPAN PENGELUARAN</button>
        </form>
        <style>
          @import url('https://fonts.googleapis.com/css?family=Exo:400,700&display=swap');
          #expense-items-table th, #expense-items-table td {
            font-size:1em;
            text-transform:uppercase;
            padding:8px 6px;
            border-bottom:1px solid #f3f3f3;
            font-family:'Exo', 'Segoe UI', Arial, sans-serif;
          }
          #expense-items-table th {
            background:slategray;
            color:#fff;
            font-weight:bold;
            font-family:'Exo', 'Segoe UI', Arial, sans-serif;
          }
          #expense-items-table tr:last-child td {
            border-bottom:none;
          }
          #expense-items-table input, #expense-items-table select {
            text-transform:uppercase;
            font-weight:bold;
            padding:4px 8px;
            border-radius:5px;
            border:1px solid slategray;
            font-family:'Exo', 'Segoe UI', Arial, sans-serif;
          }
        </style>
    `;
  // Tambahkan judul dengan box dan rata tengah, huruf kapital semua
  const titleBox = `
    <div style="
      text-align:center;
      background:slategray;
      color:#fff;
      font-weight:bold;
      font-size:1.25em;
      letter-spacing:0.08em;
      padding:14px 0 12px 0;
      border-radius: 2px;
      margin-bottom:18px;
      text-transform:uppercase;
      box-shadow:0 2px 12px 0 rgba(0,0,0,0.07);
    ">
      PENGELUARAN TOKO
    </div>
  `;
  showModal("", titleBox + html);

  // Show/hide manual input for "Lain-lain"
  const expenseType = document.getElementById("expense-type");
  const expenseTypeManual = document.getElementById("expense-type-manual");
  expenseType.addEventListener("change", function () {
    if (this.value === "Lain-lain") {
      expenseTypeManual.style.display = "inline-block";
      expenseTypeManual.required = true;
    } else {
      expenseTypeManual.style.display = "none";
      expenseTypeManual.required = false;
      expenseTypeManual.value = "";
    }
  });

  // --- Barang pengeluaran: tabel dinamis ---
  function createExpenseItemRow(item = {}) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td data-label="Nama Barang"><input type="text" class="expense-item-name" value="${
          item.name || ""
        }" required></td>
        <td data-label="Qty"><input type="number" class="expense-item-qty" value="${
          item.qty || 1
        }" min="0" step="any" required style="width:60px;"></td>
        <td data-label="Satuan">
          <select class="expense-item-unit" style="width:70px;">
            ${satuanList
              .map(
                (s) =>
                  `<option value="${s}"${
                    item.unit === s ? " selected" : ""
                  }>${s}</option>`
              )
              .join("")}
          </select>
        </td>
        <td data-label="Harga Satuan"><input type="number" class="expense-item-price" value="${
          item.price || 0
        }" min="0" step="any" required style="width:90px;"></td>
        <td data-label="Diskon"><input type="number" class="expense-item-discount" value="${
          item.discount || 0
        }" min="0" step="any" style="width:70px;" title="Diskon per barang"></td>
        <td data-label="Jumlah" class="expense-item-total">0</td>
        <td data-label="Hapus">
          <button type="button" class="remove-expense-item" title="Hapus" style="background:none;border:none;cursor:pointer;">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 20 20" fill="none">
            <rect x="5" y="8" width="10" height="8" rx="2" fill="slategray"/>
            <rect x="8" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
            <rect x="10.5" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
            <rect x="3" y="6" width="14" height="2" rx="1" fill="slategray"/>
            <rect x="7" y="3" width="6" height="2" rx="1" fill="slategray"/>
          </svg>
          </button>
        </td>
      `;
    return tr;
  }
  const expenseItemsBody = document.getElementById("expense-items-body");
  function addExpenseItemRow(item) {
    const tr = createExpenseItemRow(item);
    expenseItemsBody.appendChild(tr);
    updateExpenseItemsTotal();
    tr.querySelectorAll("input, select").forEach((input) => {
      input.addEventListener("input", updateExpenseItemsTotal);
    });
    tr.querySelector(".remove-expense-item").onclick = () => {
      tr.remove();
      updateExpenseItemsTotal();
    };
  }

  // Saat klik tambah barang, copy data dari baris terakhir
  document.getElementById("add-expense-item").onclick = () => {
    const lastRow = expenseItemsBody.querySelector("tr:last-child");
    if (lastRow) {
      // Ambil data dari baris terakhir
      const lastData = {
        name: lastRow.querySelector(".expense-item-name").value,
        qty: lastRow.querySelector(".expense-item-qty").value,
        unit: lastRow.querySelector(".expense-item-unit").value,
        price: lastRow.querySelector(".expense-item-price").value,
        discount: lastRow.querySelector(".expense-item-discount").value,
      };
      addExpenseItemRow(lastData);
    } else {
      addExpenseItemRow();
    }
  };

  // Minimal 1 baris default
  addExpenseItemRow();

  function updateExpenseItemsTotal() {
    let total = 0;
    expenseItemsBody.querySelectorAll("tr").forEach((tr) => {
      const qty = Number(tr.querySelector(".expense-item-qty").value) || 0;
      const price = Number(tr.querySelector(".expense-item-price").value) || 0;
      const discount =
        Number(tr.querySelector(".expense-item-discount")?.value) || 0;
      const subtotal = Math.max(qty * price - discount, 0);
      tr.querySelector(".expense-item-total").textContent =
        formatNumber(subtotal);
      total += subtotal;
    });
    document.getElementById("expense-amount").value = total;
  }

  // Jika edit, isi data
  if (expenseData) {
    document.getElementById("expense-date").value = expenseData.date || "";
    document.getElementById("expense-supplier").value =
      expenseData.supplier || "";
    // Jenis
    let found = false;
    for (let i = 0; i < expenseType.options.length; i++) {
      if (expenseType.options[i].value === expenseData.type) {
        expenseType.selectedIndex = i;
        found = true;
        break;
      }
    }
    if (!found) {
      expenseType.value = "Lain-lain";
      expenseTypeManual.style.display = "inline-block";
      expenseTypeManual.value = expenseData.type;
    } else {
      expenseTypeManual.style.display = "none";
      expenseTypeManual.value = "";
    }
    // Items
    expenseItemsBody.innerHTML = "";
    (expenseData.items || []).forEach((item) => addExpenseItemRow(item));
    // Total
    let total = 0;
    expenseItemsBody.querySelectorAll("tr").forEach((tr2) => {
      const qty = Number(tr2.querySelector(".expense-item-qty").value) || 0;
      const price = Number(tr2.querySelector(".expense-item-price").value) || 0;
      const discount =
        Number(tr2.querySelector(".expense-item-discount")?.value) || 0;
      const subtotal = Math.max(qty * price - discount, 0);
      tr2.querySelector(".expense-item-total").textContent =
        formatNumber(subtotal);
      total += subtotal;
    });
    document.getElementById("expense-amount").value = total;
  }

  document.getElementById("expense-form").onsubmit = saveExpense;
}

// Simpan pengeluaran: rincian barang berupa array
async function saveExpense(e) {
  e.preventDefault();
  const date = document.getElementById("expense-date").value;
  let type = document.getElementById("expense-type").value;
  const typeManual = document
    .getElementById("expense-type-manual")
    .value.trim();
  if (type === "Lain-lain" && typeManual) type = typeManual;
  const supplier = document.getElementById("expense-supplier").value.trim();

  // Ambil array barang
  const items = Array.from(document.querySelectorAll("#expense-items-body tr"))
    .map((tr) => ({
      name: tr.querySelector(".expense-item-name").value,
      qty: Number(tr.querySelector(".expense-item-qty").value),
      unit: tr.querySelector(".expense-item-unit").value,
      price: Number(tr.querySelector(".expense-item-price").value),
      discount: Number(tr.querySelector(".expense-item-discount")?.value) || 0,
    }))
    .filter((i) => i.name && i.qty && i.price >= 0);

  if (!date) {
    alert("Tanggal pengeluaran harus diisi!");
    return;
  }
  if (!type || !supplier || !items.length)
    return alert("Lengkapi semua data dan minimal 1 barang!");

  // Total = SUM(qty*price - discount) per item
  const amount = items.reduce(
    (sum, i) => sum + Math.max(i.qty * i.price - (i.discount || 0), 0),
    0
  );

  // Ambil expenseKey jika ada (edit mode)
  const form = document.getElementById("expense-form");
  const expenseKey = form.getAttribute("data-expense-key") || null;

  await saveExpenseToFirebase(
    { date, type, supplier, items, amount },
    expenseKey
  );

  // Jika edit, tutup modal setelah update
  if (expenseKey) {
    closeModalFunc();
    renderExpenseList();
    return;
  }

  document.getElementById("expense-form").reset();
  // Reset tabel barang
  expenseItemsBody.innerHTML = "";
  // Tambah baris default
  addExpenseItemRow();
  document.getElementById("expense-date").value = new Date()
    .toISOString()
    .slice(0, 10);
  document.getElementById("expense-type-manual").style.display = "none";
}

// Tampilkan daftar pengeluaran: rincian barang sebagai tabel
async function renderExpenseList() {
  let expenses = await getAllExpenses();
  if (!expenses.length) {
    document.getElementById("expense-list-section").innerHTML =
      "<i>Belum ada pengeluaran tercatat.</i>";
    return;
  }
  let total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  let html = `
        <h3>Daftar Pengeluaran</h3>
        <table style="width:100%;font-size:1em;">
            <thead>
                <tr>
                    <th>Tanggal</th>
                    <th>Jenis</th>
                    <th>Supplier</th>
                    <th>Rincian Pembelian</th>
                    <th>Jumlah</th>
                    <th>Jenis</th>
                    <th>Hapus</th>
                </tr>
            </thead>
            <tbody>
                ${expenses
                  .map(
                    (e, i) => `
                    <tr>
                        <td>${e.date}</td>
                        <td>${e.type || "-"}</td>
                        <td>${e.supplier || "-"}</td>
                        <td>
                            <table style="width:100%;background:#fff;border-radius:4px;">
                                <thead>
                                    <tr>
                                        <th style="font-size:0.95em;">Nama Barang</th>
                                        <th style="font-size:0.95em;">Qty</th>
                                        <th style="font-size:0.95em;">Satuan</th>
                                        <th style="font-size:0.95em;">Harga Satuan</th>
                                        <th style="font-size:0.95em;">Diskon</th>
                                        <th style="font-size:0.95em;">Jumlah</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(e.items || [])
                                      .map(
                                        (item) => `
                                        <tr>
                                            <td>${item.name}</td>
                                            <td>${item.qty}</td>
                                            <td>${item.unit || "-"}</td>
                                            <td style="text-align:right;">${formatNumber(
                                              item.price
                                            )}</td>
                                            <td style="text-align:right;">${formatNumber(
                                              item.discount || 0
                                            )}</td>
                                            <td style="text-align:right;">${formatNumber(
                                              Math.max(
                                                (item.qty || 0) *
                                                  (item.price || 0) -
                                                  (item.discount || 0),
                                                0
                                              )
                                            )}</td>
                                        </tr>
                                    `
                                      )
                                      .join("")}
                                </tbody>
                            </table>
                        </td>
                        <td style="text-align:right;">${formatNumber(
                          e.amount
                        )}</td>
                        <td>${e.type || "-"}</td>
                        <td>
                          <button class="delete-expense" data-idx="${i}" title="Hapus" style="background:none;border:none;cursor:pointer;">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 20 20" fill="none">
                              <rect x="5" y="8" width="10" height="8" rx="2" fill="slategray"/>
                              <rect x="8" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
                              <rect x="10.5" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
                              <rect x="3" y="6" width="14" height="2" rx="1" fill="slategray"/>
                              <rect x="7" y="3" width="6" height="2" rx="1" fill="slategray"/>
                            </svg>
                          </button>
                        </td>
                    </tr>
                `
                  )
                  .join("")}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="3" style="font-weight:bold;">Total</td>
                    <td style="font-weight:bold;text-align:right;">${formatNumber(
                      total
                    )}</td>
                    <td colspan="2"></td>
                </tr>
            </tfoot>
        </table>
    `;
  document.getElementById("expense-list-section").innerHTML = html;
  document.querySelectorAll(".delete-expense").forEach((btn, idx) => {
    btn.onclick = async function () {
      const confirmed = await modernConfirm(
        "Hapus pengeluaran ini?",
        "Konfirmasi Hapus",
        "Ya, Hapus",
        "Batal"
      );
      if (confirmed) {
        // Get expenses from cache and use the _key property
        const expensesList = await getAllExpenses();
        const expenseKey = expensesList[idx]?._key;
        if (expenseKey) {
          await deleteExpenseFromFirebase(expenseKey);
          renderExpenseList();
          await modernAlert("Pengeluaran berhasil dihapus!", "Sukses", "success");
        }
      }
    };
  });
}

// === FUNGSI EXPORT PEMBUKUAN KE EXCEL ===
async function showExportPembukuanModal(invoices, expenses, uniqueMonths, currentMonth) {
  // Helper format currency - return raw number tanpa formatting (0 decimal)
  function formatCurrencyExcel(num) {
    if (!num && num !== 0) return "";
    return Math.round(Number(num));
  }
  
  // Modal: Pilih bulan dengan opsi export semua
  let html = `
    <div style="margin-bottom:16px;">
      <label for="export-bk-month" style="font-weight:bold;text-transform:uppercase;letter-spacing:0.05em;display:block;margin-bottom:8px;">PILIH BULAN:</label>
      <select id="export-bk-month" style="width:100%;max-width:200px;padding:10px 14px;border-radius:6px;border:1px solid #cbd5e1;font-weight:bold;text-transform:uppercase;font-size:1em;">
        <option value="ALL">SEMUA BULAN</option>
        ${uniqueMonths
          .map(
            (m) =>
              `<option value="${m}" ${m === currentMonth ? 'selected' : ''}>${m.replace(
                /(\d{4})-(\d{2})/,
                "$2-$1"
              ).toUpperCase()}</option>`
          )
          .join("")}
      </select>
    </div>
    <div style="margin-bottom:20px;">
      <button id="export-bk-excel-btn" style="background:#10b981;color:#fff;font-weight:bold;padding:14px 28px;border-radius:8px;border:none;cursor:pointer;text-transform:uppercase;letter-spacing:0.05em;font-size:1.05em;display:flex;align-items:center;gap:10px;box-shadow:0 2px 8px rgba(16,185,129,0.3);transition:all 0.2s;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        DOWNLOAD EXCEL
      </button>
    </div>
    <div style="font-size:0.9em;color:#64748b;background:#f8fafc;padding:14px;border-radius:8px;border-left:4px solid #10b981;">
      <b style="text-transform:uppercase;color:#334155;">KETERANGAN:</b><br>
      • FILE EXCEL BERISI 3 SHEET:<br>
      &nbsp;&nbsp;1. PEMBUKUAN (RINGKASAN)<br>
      &nbsp;&nbsp;2. DETAIL PEMASUKAN (ITEM INVOICE)<br>
      &nbsp;&nbsp;3. DETAIL PENGELUARAN (ITEM EXPENSE)<br>
      • FORMAT CURRENCY: ANGKA MURNI (TANPA FORMAT)<br>
      • SEMUA TEXT UPPERCASE
    </div>
  `;
  
  const titleBox = `
    <div style="
    text-align:center;
    background:slategray;
    color:#fff;
    font-weight:bold;
    font-size:1.25em;
    letter-spacing:0.08em;
    padding:14px 0 12px 0;
    border-radius: 2px;
    margin-bottom:18px;
    text-transform:uppercase;
    box-shadow:0 2px 12px 0 rgba(0,0,0,0.07);
    ">
    EXPORT PEMBUKUAN KE EXCEL
    </div>
  `;
  
  showModal("", titleBox + html);
  
  document.getElementById("export-bk-excel-btn").onclick = async function () {
    const monthValue = document.getElementById("export-bk-month").value;
    const isExportAll = monthValue === "ALL";
    
    // Filter invoice & expense sesuai bulan atau semua
    let filteredInvoices = isExportAll 
      ? invoices 
      : invoices.filter((inv) => (inv.invoiceDate || "").slice(0, 7) === monthValue);
    let filteredExpenses = isExportAll 
      ? expenses 
      : expenses.filter((exp) => (exp.date || "").slice(0, 7) === monthValue);

    // Hitung saldo awal dari bulan sebelumnya
    function getPreviousMonthSaldo(selectedMonth) {
      if (!selectedMonth || isExportAll) return 0;
      let prevInvoices = invoices.filter(
        (inv) => (inv.invoiceDate || "").slice(0, 7) < selectedMonth
      );
      let prevExpenses = expenses.filter(
        (exp) => (exp.date || "").slice(0, 7) < selectedMonth
      );
      let saldo = 0;
      prevInvoices.forEach((inv) => {
        saldo += Number(inv.paidAmount) || 0;
      });
      prevExpenses.forEach((exp) => {
        saldo -= Number(exp.amount) || 0;
      });
      return saldo;
    }
    
    // === SHEET 1: PEMBUKUAN RINGKASAN ===
    let sheetPembukuan = [
      ["TANGGAL", "SUBJEK", "KETERANGAN", "MASUK", "KELUAR", "SALDO"]
    ];

    // Gabungkan transaksi
    let transactions = [];
    filteredInvoices.forEach((inv) => {
      transactions.push({
        date: inv.invoiceDate,
        type: "INVOICE",
        subjek: (inv.customerName || "-").toUpperCase(),
        keterangan: (inv.orderName || "-").toUpperCase(),
        income: inv.paidAmount || 0,
        expense: 0,
        raw: inv,
      });
    });
    filteredExpenses.forEach((exp) => {
      const expenseCategory = exp.expenseCategory || exp.type || "-";
      transactions.push({
        date: exp.date,
        type: "EXPENSE",
        subjek: (exp.supplier || "-").toUpperCase(),
        keterangan: expenseCategory.toUpperCase(),
        income: 0,
        expense: exp.amount || 0,
        raw: exp,
      });
    });
    
    // Sort transaksi berdasarkan tanggal dan tipe
    transactions = transactions
      .filter((t) => t.date)
      .sort((a, b) => {
        if (a.date < b.date) return -1;
        if (a.date > b.date) return 1;
        if (a.type === b.type) return 0;
        return a.type === "INVOICE" ? -1 : 1;
      });

    let saldoAwal = getPreviousMonthSaldo(monthValue);
    let saldo = saldoAwal;
    
    // Tambahkan saldo awal jika ada transaksi dan bukan export semua
    if (transactions.length && !isExportAll) {
      sheetPembukuan.push(["", "", "SALDO AWAL", "", "", formatCurrencyExcel(saldoAwal)]);
    }
    
    let totalIncome = 0;
    let totalExpense = 0;
    
    transactions.forEach((t) => {
      saldo += (Number(t.income) || 0) - (Number(t.expense) || 0);
      totalIncome += Number(t.income) || 0;
      totalExpense += Number(t.expense) || 0;
      sheetPembukuan.push([
        t.date,
        t.subjek,
        t.keterangan,
        t.income ? formatCurrencyExcel(t.income) : "",
        t.expense ? formatCurrencyExcel(t.expense) : "",
        formatCurrencyExcel(saldo),
      ]);
    });
    
    // Footer total
    sheetPembukuan.push([]);
    sheetPembukuan.push(["", "", "TOTAL", formatCurrencyExcel(totalIncome), formatCurrencyExcel(totalExpense), formatCurrencyExcel(saldo)]);
    sheetPembukuan.push(["", "", "OMSET", formatCurrencyExcel(totalIncome), "", ""]);
    sheetPembukuan.push(["", "", "PROFIT", formatCurrencyExcel(totalIncome - totalExpense), "", ""]);
    
    // === SHEET 2: DETAIL PEMASUKAN (INVOICE ITEMS) ===
    let sheetPemasukan = [
      ["TANGGAL", "NO. NOTA", "PELANGGAN", "PESANAN", "NAMA BARANG", "SIZE", "QTY", "SATUAN", "HARGA SATUAN", "SUBTOTAL", "TOTAL NOTA", "TERBAYAR", "SISA TAGIHAN"]
    ];
    
    filteredInvoices.forEach((inv) => {
      const items = inv.items || [];
      const totalNota = Number(inv.totalPrice) - Number(inv.discount || 0);
      const terbayar = Number(inv.paidAmount) || 0;
      const sisaTagihan = Number(inv.unpaidAmount) || 0;
      
      if (items.length === 0) {
        // Invoice tanpa item detail
        sheetPemasukan.push([
          inv.invoiceDate,
          (inv.invoiceNumber || "-").toUpperCase(),
          (inv.customerName || "-").toUpperCase(),
          (inv.orderName || "-").toUpperCase(),
          "-",
          "-",
          "-",
          "-",
          "-",
          "-",
          formatCurrencyExcel(totalNota),
          formatCurrencyExcel(terbayar),
          formatCurrencyExcel(sisaTagihan),
        ]);
      } else {
        items.forEach((item, idx) => {
          const subtotal = (Number(item.qty) || 0) * (Number(item.price) || 0);
          sheetPemasukan.push([
            idx === 0 ? inv.invoiceDate : "",
            idx === 0 ? (inv.invoiceNumber || "-").toUpperCase() : "",
            idx === 0 ? (inv.customerName || "-").toUpperCase() : "",
            idx === 0 ? (inv.orderName || "-").toUpperCase() : "",
            (item.name || item.productName || "-").toUpperCase(),
            (item.size || "-").toUpperCase(),
            item.qty || 0,
            (item.unit || "PCS").toUpperCase(),
            formatCurrencyExcel(item.price || 0),
            formatCurrencyExcel(subtotal),
            idx === 0 ? formatCurrencyExcel(totalNota) : "",
            idx === 0 ? formatCurrencyExcel(terbayar) : "",
            idx === 0 ? formatCurrencyExcel(sisaTagihan) : "",
          ]);
        });
      }
    });
    
    // Footer total pemasukan
    const totalPemasukan = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
    const totalTagihan = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.totalPrice) - Number(inv.discount || 0)), 0);
    const totalSisaTagihan = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.unpaidAmount) || 0), 0);
    sheetPemasukan.push([]);
    sheetPemasukan.push(["", "", "", "", "", "", "", "", "", "TOTAL:", formatCurrencyExcel(totalTagihan), formatCurrencyExcel(totalPemasukan), formatCurrencyExcel(totalSisaTagihan)]);
    
    // === SHEET 3: DETAIL PENGELUARAN (EXPENSE ITEMS) ===
    let sheetPengeluaran = [
      ["TANGGAL", "JENIS", "SUPPLIER", "NAMA BARANG", "QTY", "SATUAN", "HARGA SATUAN", "DISKON", "SUBTOTAL", "TOTAL PENGELUARAN"]
    ];
    
    filteredExpenses.forEach((exp) => {
      const items = exp.items || [];
      const totalExp = Number(exp.amount) || 0;
      
      if (items.length === 0) {
        // Expense tanpa item detail
        sheetPengeluaran.push([
          exp.date,
          (exp.type || "-").toUpperCase(),
          (exp.supplier || "-").toUpperCase(),
          "-",
          "-",
          "-",
          "-",
          "-",
          "-",
          formatCurrencyExcel(totalExp),
        ]);
      } else {
        items.forEach((item, idx) => {
          const subtotal = Math.max((Number(item.qty) || 0) * (Number(item.price) || 0) - (Number(item.discount) || 0), 0);
          sheetPengeluaran.push([
            idx === 0 ? exp.date : "",
            idx === 0 ? (exp.type || "-").toUpperCase() : "",
            idx === 0 ? (exp.supplier || "-").toUpperCase() : "",
            (item.name || "-").toUpperCase(),
            item.qty || 0,
            (item.unit || "-").toUpperCase(),
            formatCurrencyExcel(item.price || 0),
            formatCurrencyExcel(item.discount || 0),
            formatCurrencyExcel(subtotal),
            idx === 0 ? formatCurrencyExcel(totalExp) : "",
          ]);
        });
      }
    });
    
    // Footer total pengeluaran
    const totalPengeluaranAll = filteredExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
    sheetPengeluaran.push([]);
    sheetPengeluaran.push(["", "", "", "", "", "", "", "", "TOTAL:", formatCurrencyExcel(totalPengeluaranAll)]);

    // Export ke Excel (pakai SheetJS/xlsx)
    if (typeof XLSX === "undefined") {
      await modernAlert(
        "Library XLSX (SheetJS) belum dimuat. Silakan tambahkan di project Anda.",
        "Error",
        "error"
      );
      return;
    }
    
    let wb = XLSX.utils.book_new();
    
    // Sheet 1: Pembukuan Ringkasan
    let ws1 = XLSX.utils.aoa_to_sheet(sheetPembukuan);
    // Set column widths
    ws1['!cols'] = [
      { wch: 12 }, // Tanggal
      { wch: 25 }, // Subjek
      { wch: 25 }, // Keterangan
      { wch: 18 }, // Masuk
      { wch: 18 }, // Keluar
      { wch: 18 }, // Saldo
    ];
    XLSX.utils.book_append_sheet(wb, ws1, "PEMBUKUAN");
    
    // Sheet 2: Detail Pemasukan
    let ws2 = XLSX.utils.aoa_to_sheet(sheetPemasukan);
    ws2['!cols'] = [
      { wch: 12 }, // Tanggal
      { wch: 15 }, // No Nota
      { wch: 20 }, // Pelanggan
      { wch: 25 }, // Pesanan
      { wch: 25 }, // Nama Barang
      { wch: 10 }, // Size
      { wch: 8 },  // Qty
      { wch: 10 }, // Satuan
      { wch: 18 }, // Harga Satuan
      { wch: 18 }, // Subtotal
      { wch: 18 }, // Total Nota
      { wch: 18 }, // Terbayar
      { wch: 18 }, // Sisa Tagihan
    ];
    XLSX.utils.book_append_sheet(wb, ws2, "DETAIL PEMASUKAN");
    
    // Sheet 3: Detail Pengeluaran
    let ws3 = XLSX.utils.aoa_to_sheet(sheetPengeluaran);
    ws3['!cols'] = [
      { wch: 12 }, // Tanggal
      { wch: 18 }, // Jenis
      { wch: 20 }, // Supplier
      { wch: 25 }, // Nama Barang
      { wch: 8 },  // Qty
      { wch: 10 }, // Satuan
      { wch: 18 }, // Harga Satuan
      { wch: 15 }, // Diskon
      { wch: 18 }, // Subtotal
      { wch: 18 }, // Total Pengeluaran
    ];
    XLSX.utils.book_append_sheet(wb, ws3, "DETAIL PENGELUARAN");
    
    const monthLabel = isExportAll ? "SEMUA" : monthValue.replace(/(\d{4})-(\d{2})/, "$2-$1");
    const fileName = `PEMBUKUAN_${monthLabel}.xlsx`;
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const xlsxBlob = new Blob([wbout], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    
    // Download file
    downloadBlob(xlsxBlob, fileName);
    
    await modernAlert(
      `✅ FILE EXCEL BERHASIL DIDOWNLOAD!<br><br>
      <b>Nama File:</b> <code>${fileName}</code><br><br>
      <b>Isi File:</b><br>
      • Sheet 1: PEMBUKUAN (${transactions.length} Transaksi)<br>
      • Sheet 2: DETAIL PEMASUKAN (${filteredInvoices.length} Invoice)<br>
      • Sheet 3: DETAIL PENGELUARAN (${filteredExpenses.length} Transaksi)`,
      "EXPORT SUKSES",
      "success"
    );

    // Opsi simpan ke Google Drive
    const wantDrive = await modernConfirm(
      `☁️ SIMPAN FILE EXCEL KE <strong>GOOGLE DRIVE</strong>?<br><br>
      File: <code>${fileName}</code>`,
      "SIMPAN KE DRIVE",
      "SIMPAN",
      "LEWATI"
    );

    if (wantDrive) {
      try {
        showLoading("MENGUPLOAD EXCEL KE GOOGLE DRIVE...");
        const uploaded = await driveUploadFile({
          fileName,
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          contentBlob: xlsxBlob,
        });
        hideLoading();
        await modernAlert(
          `✅ FILE EXCEL TERSIMPAN DI GOOGLE DRIVE!<br><br>
          NAMA FILE: <code>${fileName}</code><br>
          FILE ID: <code>${uploaded.id}</code>`,
          "DRIVE SUKSES",
          "success"
        );
      } catch (e) {
        hideLoading();
        await modernAlert(
          "❌ GAGAL UPLOAD EXCEL KE DRIVE: " + e.message,
          "DRIVE ERROR",
          "error"
        );
      }
    }

    // Opsi kirim via email
    const wantEmail = await modernConfirm(
      `📧 KIRIM FILE EXCEL VIA GMAIL?<br><br>
      FILE SUDAH TERUNDUH: <code>${fileName}</code><br>
      ANDA TINGGAL ATTACH FILE TERSEBUT DI GMAIL LALU KIRIM.`,
      "KIRIM VIA GMAIL",
      "BUKA GMAIL",
      "TUTUP"
    );

    if (wantEmail) {
      await maybeUpdateBackupEmailTo();
      const toEmail = await ensureBackupEmailTo();
      if (toEmail) {
        openGmailCompose({
          toEmail,
          subject: `LAPORAN PEMBUKUAN (EXCEL) - ${monthLabel}`,
          body:
            `HALO,\n\n` +
            `TERLAMPIR LAPORAN PEMBUKUAN EXCEL ${isExportAll ? 'SEMUA BULAN' : 'BULAN ' + monthLabel}.\n` +
            `SILAKAN ATTACH FILE YANG BARU SAJA TERUNDUH:\n- ${fileName}\n\n` +
            `TERIMA KASIH.`,
        });
      }
    }

    closeModalFunc();
  };
}

// --- BOOKKEEPING, STATISTICS, UTANG PIUTANG, SEARCH ---
bookkeepingBtn.onclick = async function () {
  const startTime = Date.now();
  
  // Show loading indicator immediately
  modal.style.display = "flex";
  const updateProgress = (msg) => {
    modalBody.innerHTML = `
      <div style="text-align:center; padding:60px 20px;">
        <div style="width:50px;height:50px;border:4px solid #e2e8f0;border-top:4px solid #3b82f6;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 20px;"></div>
        <p style="color:#64748b;font-size:16px;">${msg}</p>
      </div>
      <style>@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style>
    `;
  };
  
  updateProgress('Memuat data...');
  
  // Load invoices and expenses in PARALLEL for faster loading
  const [rawInvoices, rawExpenses] = await Promise.all([
    getAllInvoices(),
    getAllExpenses()
  ]);
  
  console.log(`📊 Loaded ${rawInvoices.length} invoices, ${rawExpenses.length} expenses`);
  if (rawInvoices.length > 0) {
    console.log('Sample invoice:', rawInvoices[0]);
    console.log('Sample invoice paidAmount:', rawInvoices[0].paidAmount);
    console.log('Sample invoice totalPrice:', rawInvoices[0].totalPrice);
  }
  
  updateProgress(`Memproses ${rawInvoices.length} invoice dan ${rawExpenses.length} pengeluaran...`);
  
  // Defer heavy normalization with setTimeout to prevent UI blocking
  await new Promise(resolve => setTimeout(resolve, 10));
  
  let invoices = rawInvoices.map(normalizeInvoice);
  let expenses = rawExpenses.map(normalizeExpense);
  
  // Log untuk debugging pemasukan
  const totalPaidAmount = invoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
  console.log(`💰 Total pemasukan dari ${invoices.length} invoice: ${totalPaidAmount}`);
  if (totalPaidAmount === 0 && invoices.length > 0) {
    console.warn('⚠️ PERINGATAN: Tidak ada pemasukan terdeteksi. Kemungkinan semua invoice memiliki paidAmount = 0');
    console.warn('Cek sample invoice untuk memastikan field paidAmount ada dan > 0');
  }
  
  console.log(`âš¡ Data loaded in ${Date.now() - startTime}ms`);

  // --- Filter by year and month ---
  let allMonths = [
    ...invoices.map((inv) => (inv.invoiceDate || "").slice(0, 7)),
    ...expenses.map((exp) => (exp.date || "").slice(0, 7)),
  ].filter(Boolean);
  let uniqueMonths = Array.from(new Set(allMonths)).sort().reverse();

  let defaultMonth = new Date().toISOString().slice(0, 7);
  if (!uniqueMonths.includes(defaultMonth) && uniqueMonths.length)
    defaultMonth = uniqueMonths[0];

  // Fungsi untuk menghitung saldo akhir bulan sebelumnya
  function getPreviousMonthSaldo(selectedMonth) {
    if (!selectedMonth) return 0;
    // Ambil semua transaksi sebelum bulan terpilih
    let prevInvoices = invoices.filter(
      (inv) => inv && (inv.invoiceDate || "").slice(0, 7) < selectedMonth
    );
    let prevExpenses = expenses.filter(
      (exp) => exp && (exp.date || "").slice(0, 7) < selectedMonth
    );
    let saldo = 0;
    prevInvoices.forEach((inv) => {
      const paid = Number(inv && inv.paidAmount) || 0;
      saldo += paid;
    });
    prevExpenses.forEach((exp) => {
      const amt = Number(exp && exp.amount) || 0;
      saldo -= amt;
    });
    // Debug log
    console.log('[Keuangan] Saldo awal bulan', selectedMonth, ':', saldo, '| Invoice:', prevInvoices.length, '| Expense:', prevExpenses.length);
    return saldo;
  }

  // Fungsi render ulang tabel sesuai filter
  async function renderBookkeepingTable(
    selectedMonth,
    highlightRef = null,
    highlightType = null,
    showAll = false
  ) {
    // Filter data
    let filteredInvoices = selectedMonth
      ? invoices.filter(
          (inv) => (inv.invoiceDate || "").slice(0, 7) === selectedMonth
        )
      : invoices;
    let filteredExpenses = selectedMonth
      ? expenses.filter((exp) => (exp.date || "").slice(0, 7) === selectedMonth)
      : expenses;

    // Gabungkan transaksi
    let transactions = [];
    filteredInvoices.forEach((inv) => {
      transactions.push({
        date: inv.invoiceDate,
        type: "INVOICE",
        subjek: inv.customerName || "-",
        keterangan: inv.orderName || "-",
        income: inv.paidAmount || 0,
        expense: 0,
        ref: inv.invoiceNumber,
        raw: inv,
      });
    });
    filteredExpenses.forEach((exp) => {
      const expenseCategory = exp.expenseCategory || exp.type || "-";
      transactions.push({
        date: exp.date,
        type: "EXPENSE",
        subjek: exp.supplier || "-",
        keterangan: expenseCategory,
        income: 0,
        expense: exp.amount || 0,
        ref: exp._key || exp,
        raw: exp,
      });
    });
    // Sort transaksi untuk perhitungan saldo (kronologis: lama -> baru)
    const transactionsAsc = transactions
      .filter((t) => t.date)
      .sort((a, b) => {
        // Sort by date, then by type (INVOICE before EXPENSE if same date)
        if (a.date < b.date) return -1;
        if (a.date > b.date) return 1;
        if (a.type === b.type) return 0;
        return a.type === "INVOICE" ? -1 : 1;
      });

    // Hitung saldo awal dari bulan sebelumnya
    let saldoAwal = 0;
    // Jika bulan terpilih BUKAN bulan paling awal, hitung saldo awal akumulatif
    if (selectedMonth && uniqueMonths.length && selectedMonth !== uniqueMonths[uniqueMonths.length - 1]) {
      saldoAwal = getPreviousMonthSaldo(selectedMonth);
    }

    // Hitung saldo berjalan (berdasarkan urutan kronologis)
    let saldo = saldoAwal;
    const saldoByTx = new Map();
    transactionsAsc.forEach((t, idx) => {
      const income = Number(t.income) || 0;
      const expense = Number(t.expense) || 0;
      saldo += income - expense;
      saldoByTx.set(t, saldo);
      // Debug jika saldo minus
      if (saldo < 0) {
        console.warn(`[Keuangan] Saldo minus di transaksi #${idx}:`, t, '| Saldo:', saldo);
      }
    });

    // Tampilkan transaksi terbaru paling atas (baru -> lama)
    transactions = transactionsAsc.slice().reverse();
    
    // OPTIMIZATION: Limit initial render to speed up display (unless showAll is true or highlight is needed)
    const INITIAL_RENDER_LIMIT = 150;
    let displayTransactions;
    let highlightIdx = -1;
    let shouldPaginate;
    if (highlightRef && highlightType) {
      // Cari index transaksi yang perlu di-highlight
      highlightIdx = transactions.findIndex(
        (t) => t.ref == highlightRef && t.type == highlightType
      );
      // Jika ditemukan, render window di sekitar baris highlight
      if (highlightIdx >= 0 && transactions.length > INITIAL_RENDER_LIMIT) {
        const half = Math.floor(INITIAL_RENDER_LIMIT / 2);
        let start = Math.max(0, highlightIdx - half);
        let end = Math.min(transactions.length, start + INITIAL_RENDER_LIMIT);
        // Pastikan highlight tetap di tengah jika memungkinkan
        if (end - start < INITIAL_RENDER_LIMIT && end === transactions.length) {
          start = Math.max(0, end - INITIAL_RENDER_LIMIT);
        }
        displayTransactions = transactions.slice(start, end);
        shouldPaginate = false;
      } else {
        displayTransactions = transactions;
        shouldPaginate = false;
      }
    } else {
      shouldPaginate = !showAll && transactions.length > INITIAL_RENDER_LIMIT;
      displayTransactions = shouldPaginate 
        ? transactions.slice(0, INITIAL_RENDER_LIMIT) 
        : transactions;
    }

    // Store for later loading
    const filteredTransactions = transactions;

    let rows = displayTransactions
      .map((t, idx) => {
        let deleteBtn = "";
        if (t.type === "INVOICE") {
          deleteBtn = `<button class="delete-bk-invoice" data-ref="${t.ref}" title="Hapus Invoice" style="background:none;border:none;cursor:pointer;">
            <img src="assets/images/trash.png" style="width: 12px; height: 12px;" alt="Hapus">
            </button>`;
        } else if (t.type === "EXPENSE") {
          deleteBtn = `<button class="delete-bk-expense" data-key="${t.ref}" title="Hapus Pengeluaran" style="background:none;border:none;cursor:pointer;">
            <img src="assets/images/trash.png" style="width: 12px; height: 12px;" alt="Hapus">
            </button>`;
        }
        // Highlight baris jika ref/type sesuai
        let highlightClass = "";
        if (
          highlightRef &&
          highlightType &&
          t.ref == highlightRef &&
          t.type == highlightType
        ) {
          highlightClass = "bk-row-highlight";
        }
        // Check if invoice is unpaid (belum lunas)
        let rowStyle = "cursor:pointer;";
        if (t.type === "INVOICE" && t.raw && (t.raw.unpaidAmount || 0) > 0) {
          rowStyle += "color:#ef4444;font-weight:600;"; // Red color for unpaid invoices
        }
        return `<tr class="bk-row ${highlightClass}" data-type="${
          t.type
        }" data-idx="${idx}" data-ref="${t.ref}" style="${rowStyle}">
                <td style="padding:10px 8px; border-bottom:1px solid #f1f5f9;">${t.date}</td>
                <td style="padding:10px 8px; border-bottom:1px solid #f1f5f9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${t.subjek}</td>
                <td style="padding:10px 8px; border-bottom:1px solid #f1f5f9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${t.type === "EXPENSE" ? t.keterangan : t.keterangan}</td>
                <td style="text-align:right; padding:10px 8px; border-bottom:1px solid #f1f5f9;">${
                  t.income ? formatNumber(t.income) : ""
                }</td>
                <td style="text-align:right; padding:10px 8px; border-bottom:1px solid #f1f5f9;">${
                  t.expense ? formatNumber(t.expense) : ""
                }</td>
                <td style="text-align:right; padding:10px 8px; border-bottom:1px solid #f1f5f9;">${formatNumber(
                  saldoByTx.get(t) ?? saldoAwal
                )}</td>
                <td style="text-align:center; padding:10px 8px; border-bottom:1px solid #f1f5f9;">${deleteBtn}</td>
            </tr>`;
      })
      .join("");

    let totalIncome = transactions.reduce(
      (sum, t) => sum + (Number(t.income) || 0),
      0
    );
    let totalExpense = transactions.reduce(
      (sum, t) => sum + (Number(t.expense) || 0),
      0
    );
    let saldoAkhir = transactionsAsc.length
      ? saldoByTx.get(transactionsAsc[transactionsAsc.length - 1])
      : saldoAwal;

    // --- Next/Prev Button Logic ---
    let currentIdx = uniqueMonths.indexOf(selectedMonth || "");
    let prevMonth =
      currentIdx < uniqueMonths.length - 1
        ? uniqueMonths[currentIdx + 1]
        : null;
    let nextMonth = currentIdx > 0 ? uniqueMonths[currentIdx - 1] : null;

    let navHtml = `
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
                <button id="bk-prev-month" ${
                  !prevMonth ? "disabled" : ""
                } style="padding:4px 12px;">&lt; Prev</button>
                <span style="font-weight:bold;">${
                  selectedMonth || "Semua Bulan"
                }</span>
                <button id="bk-next-month" ${
                  !nextMonth ? "disabled" : ""
                } style="padding:4px 12px;">Next &gt;</button>
            </div>
        `;

    // Filter select
    let filterHtml = `
            <div style="margin-bottom:12px;">
                <label for="bookkeeping-month">Pilih Bulan:</label>
                <select id="bookkeeping-month">
                    <option value="">Semua</option>
                    ${uniqueMonths
                      .map(
                        (m) =>
                          `<option value="${m}"${
                            m === selectedMonth ? " selected" : ""
                          }>${m}</option>`
                      )
                      .join("")}
                </select>
            </div>
        `;

    // ...existing code...
    let html = `
        ${navHtml}
        ${filterHtml}
        <div class="bk-table-wrap">
        <table class="bk-table" style="width:100%;border-collapse:collapse;table-layout:fixed;">
                <thead>
                    <tr style="background:#f1f5f9;">
                        <th style="width:12%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:left; font-size:0.9em;">Tanggal</th>
                        <th style="width:20%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:left; font-size:0.9em;">Subjek</th>
                        <th style="width:28%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:left; font-size:0.9em;">Keterangan</th>
                        <th style="width:12%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:right; font-size:0.9em;">Masuk</th>
                        <th style="width:12%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:right; font-size:0.9em;">Keluar</th>
                        <th style="width:12%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:right; font-size:0.9em;">Saldo</th>
                        <th style="width:4%; border-bottom:1px solid #cbd5e1; padding:12px 8px; text-align:center;"></th>
                    </tr>
                </thead>
                <tbody>
                    ${
                      selectedMonth
                        ? `<tr style="background:#f8fafc;font-weight:bold;">
                            <td colspan="5" style="text-align:right; padding:10px;">Saldo Awal</td>
                            <td style="text-align:right; padding:10px;">${formatNumber(
                              saldoAwal
                            )}</td>
                            <td></td>
                          </tr>`
                        : ""
                    }
                    ${rows}
                </tbody>
                <tfoot>
                    <tr style="background:#f1f5f9; font-weight:bold;">
                        <td colspan="3" style="padding:12px 8px;">Total</td>
                        <td style="text-align:right; padding:12px 8px;">${formatNumber(
                          totalIncome
                        )}</td>
                        <td style="text-align:right; padding:12px 8px;">${formatNumber(
                          totalExpense
                        )}</td>
                        <td style="text-align:right; padding:12px 8px;">${formatNumber(
                          saldoAkhir
                        )}</td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>
              </div>
            ${shouldPaginate ? `
              <div style="text-align:center; margin-top:16px;">
                <button id="bk-load-more" style="background:#3b82f6;color:white;padding:10px 24px;border:none;border-radius:8px;cursor:pointer;font-weight:600;">
                  Muat ${transactions.length - INITIAL_RENDER_LIMIT} Transaksi Lagi
                </button>
              </div>
            ` : ''}
            <div style="margin-top:10px;padding:10px 0 0 0;border-top:1px solid #bbb;">
                <b>Omset:</b> ${formatNumber(totalIncome)} &nbsp; | &nbsp;
                <b>Profit:</b> ${formatNumber(
                  totalIncome - totalExpense
                )} &nbsp; | &nbsp;
                <b>Saldo Akhir:</b> ${formatNumber(saldoAkhir)}
            </div>
        `;
    // Tambahkan judul dengan Modern Header
    const titleBox = `
      <div class="modern-page-header" style="margin: -20px -20px 24px -20px;">
        <div class="header-left">
          <div class="header-icon" style="background: linear-gradient(135deg, #10b981, #059669);">
            <img src="assets/images/dollar.gif" alt="Keuangan" style="width: 28px; height: 28px;">
          </div>
          <div class="header-info">
            <h2>Catatan Keuangan</h2>
            <p class="header-subtitle">Omset: ${formatNumber(totalIncome)} • Profit: ${formatNumber(totalIncome - totalExpense)}</p>
          </div>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button id="bk-export-excel-btn" class="header-action-btn" title="Export ke Excel" style="padding: 8px 16px; background: #10b981; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 6px; font-size: 0.9em; text-transform: uppercase;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            EXPORT
          </button>
          <button class="keuangan-close-btn header-action-btn secondary" title="Tutup" style="padding: 8px 12px;"><img src="assets/images/delete.png" style="width: 18px; height: 18px;" alt="Tutup"></button>
        </div>
      </div>
    `;

    // === FITUR PENCARIAN NAMA PELANGGAN/SUPPLIER DI MODAL PEMBUKUAN ===
    // Tambahkan input dan tombol cari di atas tabel
    let searchBoxHtml = `
      <div id="bk-search-bar-row" style="
        margin-bottom: 20px;
        display: flex;
        gap: 10px;
        width: 100%;
        flex-wrap: wrap;
      ">
        <input type="text" id="bk-search-bar" placeholder="Cari Nama Pelanggan/Supplier..." style="
          padding: 10px 15px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          background: #f8fafc;
          color: #1e293b;
          font-size: 1em;
          flex: 1;
          min-width: 200px;
          box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
        ">
        <div style="display:flex; gap:8px;">
          <button id="bk-search-btn" style="background:#475569;color:#fff;padding:10px 20px;border-radius:8px;border:none;cursor:pointer;font-size:1em;font-weight:600;transition:all 0.2s;">Cari</button>
          <button id="bk-search-reset-btn" style="background:#e2e8f0;color:#475569;padding:10px 20px;border-radius:8px;border:none;cursor:pointer;font-size:1em;font-weight:600;display:none;transition:all 0.2s;">Reset</button>
        </div>
      </div>
    `;

    showModal("", titleBox + searchBoxHtml + html);

    // Handler Load More button
    const loadMoreBtn = document.getElementById("bk-load-more");
    if (loadMoreBtn) {
      loadMoreBtn.onclick = function() {
        // Re-render with all transactions
        renderBookkeepingTable(selectedMonth, null, null, true);
      };
    }

    // Handler tombol Export Excel
    const bkExportBtn = document.getElementById("bk-export-excel-btn");
    if (bkExportBtn) {
      bkExportBtn.onclick = async function() {
        await showExportPembukuanModal(invoices, expenses, uniqueMonths, selectedMonth);
      };
    }

    // Handler tombol close
    const keuanganCloseBtn = document.querySelector(".keuangan-close-btn");
    if (keuanganCloseBtn) {
      keuanganCloseBtn.onclick = function () {
        const modal = document.getElementById("modal");
        if (modal) modal.style.display = "none";
        const backHomeBtn = document.getElementById("back-home-btn");
        if (backHomeBtn) backHomeBtn.click();
      };
    }

    // Handler pencarian
    document.getElementById("bk-search-btn").onclick = function () {
      const keyword = document
        .getElementById("bk-search-bar")
        .value.trim()
        .toLowerCase();
      if (!keyword) return;
      // Filter transaksi: cari di subjek (pelanggan/supplier)
      let filteredTransactions = transactions.filter((t) =>
        (t.subjek || "").toLowerCase().includes(keyword)
      );

      // Hitung saldo berdasarkan urutan kronologis (lama -> baru)
      const filteredTransactionsAsc = filteredTransactions
        .filter((t) => t.date)
        .slice()
        .sort((a, b) => {
          if (a.date < b.date) return -1;
          if (a.date > b.date) return 1;
          if (a.type === b.type) return 0;
          return a.type === "INVOICE" ? -1 : 1;
        });

      let saldoAwal = getPreviousMonthSaldo(selectedMonth);
      let saldo = saldoAwal;
      const saldoByTx = new Map();
      filteredTransactionsAsc.forEach((t) => {
        saldo += (Number(t.income) || 0) - (Number(t.expense) || 0);
        saldoByTx.set(t, saldo);
      });

      // Tampilkan terbaru paling atas
      filteredTransactions = filteredTransactionsAsc.slice().reverse();
      let rows = filteredTransactions
        .map((t, idx) => {
          let deleteBtn = "";
          if (t.type === "INVOICE") {
            deleteBtn = `<button class="delete-bk-invoice" data-ref="${t.ref}" title="Hapus Invoice" style="background:none;border:none;cursor:pointer;">
          <img src="assets/images/trash.png" style="width: 22px; height: 22px;" alt="Hapus">
          </button>`;
          } else if (t.type === "EXPENSE") {
            deleteBtn = `<button class="delete-bk-expense" data-key="${t.ref}" title="Hapus Pengeluaran" style="background:none;border:none;cursor:pointer;">
          <img src="assets/images/trash.png" style="width: 22px; height: 22px;" alt="Hapus">
          </button>`;
          }
          // Check if invoice is unpaid (belum lunas)
          let rowStyle = "cursor:pointer;";
          if (t.type === "INVOICE" && t.raw && (t.raw.unpaidAmount || 0) > 0) {
            rowStyle += "color:#ef4444;font-weight:600;"; // Red color for unpaid invoices
          }
          return `<tr class="bk-row" data-type="${
            t.type
          }" data-idx="${idx}" data-ref="${t.ref}" style="${rowStyle}">
            <td>${t.date}</td>
            <td>${t.subjek}</td>
            <td>${t.type === "EXPENSE" ? t.keterangan : t.keterangan}</td>
            <td style="text-align:right;">${
              t.income ? formatNumber(t.income) : ""
            }</td>
            <td style="text-align:right;">${
              t.expense ? formatNumber(t.expense) : ""
            }</td>
            <td style="text-align:right;">${formatNumber(
              saldoByTx.get(t) ?? saldoAwal
            )}</td>
            <td>${deleteBtn}</td>
          </tr>`;
        })
        .join("");
      let totalIncome = filteredTransactions.reduce(
        (sum, t) => sum + (Number(t.income) || 0),
        0
      );
      let totalExpense = filteredTransactions.reduce(
        (sum, t) => sum + (Number(t.expense) || 0),
        0
      );
      let saldoAkhir = filteredTransactionsAsc.length
        ? saldoByTx.get(
            filteredTransactionsAsc[filteredTransactionsAsc.length - 1]
          )
        : saldoAwal;
      // Render hasil pencarian
      let html = `
      ${navHtml}
      ${filterHtml}
      <div id="bk-search-bar-row" style="margin-bottom:12px;display:flex;align-items:center;gap:8px;">
        <input type="text" id="bk-search-bar" placeholder="Cari Nama Pelanggan/Supplier..." style="padding:6px 14px;border-radius: 2px;border:1px solid #cbd5e1;background:#f3f4f6;color:#222;font-size:1em;font-weight:500;min-width:180px;" value="${keyword}">
        <button id="bk-search-btn" style="background:slategray;color:#fff;padding:6px 18px;border-radius: 2px;border:none;cursor:pointer;font-size:1em;font-weight:600;">Cari</button>
        <button id="bk-search-reset-btn" style="background:#e0e7ff;color:slategray;padding:6px 18px;border-radius: 2px;border:none;cursor:pointer;font-size:1em;font-weight:600;">Reset</button>
      </div>
      <div class="bk-table-wrap">
      <table class="bk-table" style="width:100%;border-collapse:collapse;">
        <thead>
          <tr>
            <th style="border-bottom:0.2px solid #111;">Tanggal</th>
            <th style="border-bottom:0.2px solid #111;">Subjek</th>
            <th style="border-bottom:0.2px solid #111;">Keterangan</th>
            <th style="border-bottom:0.2px solid #111;">Masuk</th>
            <th style="border-bottom:0.2px solid #111;">Keluar</th>
            <th style="border-bottom:0.2px solid #111;">Saldo</th>
            <th style="border-bottom:0.2px solid #111;">Hapus</th>
          </tr>
        </thead>
        <tbody>
          ${
            selectedMonth
              ? `<tr style="background:#f7f7f7;font-weight:bold;">
              <td colspan="5" style="text-align:right;">Saldo Awal</td>
              <td style="text-align:right;">${formatNumber(saldoAwal)}</td>
              <td></td>
            </tr>`
              : ""
          }
          ${rows}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="font-weight:bold;">Total</td>
            <td style="font-weight:bold;text-align:right;">${formatNumber(
              totalIncome
            )}</td>
            <td style="font-weight:bold;text-align:right;">${formatNumber(
              totalExpense
            )}</td>
            <td style="font-weight:bold;text-align:right;">${formatNumber(
              saldoAkhir
            )}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
      </div>
      <div style="margin-top:10px;padding:10px 0 0 0;border-top:1px solid #bbb;">
        <b>Omset:</b> ${formatNumber(totalIncome)} &nbsp; | &nbsp;
        <b>Profit:</b> ${formatNumber(
          totalIncome - totalExpense
        )} &nbsp; | &nbsp;
        <b>Saldo Akhir:</b> ${formatNumber(saldoAkhir)}
      </div>
      `;
      showModal("", titleBox + html);
      
      // Handler tombol close
      const keuanganCloseBtn = document.querySelector(".keuangan-close-btn");
      if (keuanganCloseBtn) {
        keuanganCloseBtn.onclick = function () {
          const modal = document.getElementById("modal");
          if (modal) modal.style.display = "none";
          const backHomeBtn = document.getElementById("back-home-btn");
          if (backHomeBtn) backHomeBtn.click();
        };
      }
      
      // Reset handler
      document.getElementById("bk-search-reset-btn").onclick = function () {
        renderBookkeepingTable(selectedMonth);
      };
      // Re-attach filter, prev/next, delete, edit events
      document.getElementById("bookkeeping-month").onchange = function () {
        renderBookkeepingTable(this.value);
      };
      document.getElementById("bk-prev-month").onclick = function () {
        if (prevMonth) renderBookkeepingTable(prevMonth);
      };
      document.getElementById("bk-next-month").onclick = function () {
        if (nextMonth) renderBookkeepingTable(nextMonth);
      };
      // Re-attach search button handler
      document.getElementById("bk-search-btn").onclick = function () {
        const keyword = document
          .getElementById("bk-search-bar")
          .value.trim()
          .toLowerCase();
        if (!keyword) return;
        // Filter transaksi: cari di subjek (pelanggan/supplier)
        let filteredTransactions = transactions.filter((t) =>
          (t.subjek || "").toLowerCase().includes(keyword)
        );

        const filteredTransactionsAsc = filteredTransactions
          .filter((t) => t.date)
          .slice()
          .sort((a, b) => {
            if (a.date < b.date) return -1;
            if (a.date > b.date) return 1;
            if (a.type === b.type) return 0;
            return a.type === "INVOICE" ? -1 : 1;
          });

        let saldoAwal = getPreviousMonthSaldo(selectedMonth);
        let saldo = saldoAwal;
        const saldoByTx = new Map();
        filteredTransactionsAsc.forEach((t) => {
          saldo += (Number(t.income) || 0) - (Number(t.expense) || 0);
          saldoByTx.set(t, saldo);
        });

        filteredTransactions = filteredTransactionsAsc.slice().reverse();
        let rows = filteredTransactions
          .map((t, idx) => {
            let deleteBtn = "";
            if (t.type === "INVOICE") {
              deleteBtn = `<button class="delete-bk-invoice" data-ref="${t.ref}" title="Hapus Invoice" style="background:none;border:none;cursor:pointer;">
            <img src="assets/images/trash.png" style="width: 12px; height: 12px;" alt="Hapus">
            </button>`;
            } else if (t.type === "EXPENSE") {
              deleteBtn = `<button class="delete-bk-expense" data-key="${t.ref}" title="Hapus Pengeluaran" style="background:none;border:none;cursor:pointer;">
            <img src="assets/images/trash.png" style="width: 12px; height: 12px;" alt="Hapus">
            </button>`;
            }
            // Check if invoice is unpaid (belum lunas)
            let rowStyle = "cursor:pointer;";
            if (
              t.type === "INVOICE" &&
              t.raw &&
              (t.raw.unpaidAmount || 0) > 0
            ) {
              rowStyle += "color:#ef4444;font-weight:600;"; // Red color for unpaid invoices
            }
            return `<tr class="bk-row" data-type="${
              t.type
            }" data-idx="${idx}" data-ref="${t.ref}" style="${rowStyle}">
              <td>${t.date}</td>
              <td>${t.subjek}</td>
              <td>${t.type === "EXPENSE" ? t.keterangan : t.keterangan}</td>
              <td style="text-align:right;">${
                t.income ? formatNumber(t.income) : ""
              }</td>
              <td style="text-align:right;">${
                t.expense ? formatNumber(t.expense) : ""
              }</td>
              <td style="text-align:right;">${formatNumber(
                saldoByTx.get(t) ?? saldoAwal
              )}</td>
              <td>${deleteBtn}</td>
            </tr>`;
          })
          .join("");
        let totalIncome = filteredTransactions.reduce(
          (sum, t) => sum + (Number(t.income) || 0),
          0
        );
        let totalExpense = filteredTransactions.reduce(
          (sum, t) => sum + (Number(t.expense) || 0),
          0
        );
        let saldoAkhir = filteredTransactionsAsc.length
          ? saldoByTx.get(
              filteredTransactionsAsc[filteredTransactionsAsc.length - 1]
            )
          : saldoAwal;
        // Render hasil pencarian
        let html = `
        ${navHtml}
        ${filterHtml}
        <div id="bk-search-bar-row" style="margin-bottom:12px;display:flex;align-items:center;gap:8px;">
          <input type="text" id="bk-search-bar" placeholder="Cari Nama Pelanggan/Supplier..." style="padding:6px 14px;border-radius: 2px;border:1px solid #cbd5e1;background:#f3f4f6;color:#222;font-size:1em;font-weight:500;min-width:180px;" value="${keyword}">
          <button id="bk-search-btn" style="background:slategray;color:#fff;padding:6px 18px;border-radius: 2px;border:none;cursor:pointer;font-size:1em;font-weight:600;">Cari</button>
          <button id="bk-search-reset-btn" style="background:#e0e7ff;color:slategray;padding:6px 18px;border-radius: 2px;border:none;cursor:pointer;font-size:1em;font-weight:600;">Reset</button>
        </div>
        <div class="bk-table-wrap">
        <table class="bk-table" style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="border-bottom:0.2px solid #111;">Tanggal</th>
              <th style="border-bottom:0.2px solid #111;">Subjek</th>
              <th style="border-bottom:0.2px solid #111;">Keterangan</th>
              <th style="border-bottom:0.2px solid #111;">Masuk</th>
              <th style="border-bottom:0.2px solid #111;">Keluar</th>
              <th style="border-bottom:0.2px solid #111;">Saldo</th>
              <th style="border-bottom:0.2px solid #111;">Hapus</th>
            </tr>
          </thead>
          <tbody>
            ${
              selectedMonth
                ? `<tr style="background:#f7f7f7;font-weight:bold;">
                <td colspan="5" style="text-align:right;">Saldo Awal</td>
                <td style="text-align:right;">${formatNumber(saldoAwal)}</td>
                <td></td>
              </tr>`
                : ""
            }
            ${rows}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="font-weight:bold;">Total</td>
              <td style="font-weight:bold;text-align:right;">${formatNumber(
                totalIncome
              )}</td>
              <td style="font-weight:bold;text-align:right;">${formatNumber(
                totalExpense
              )}</td>
              <td style="font-weight:bold;text-align:right;">${formatNumber(
                saldoAkhir
              )}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
        </div>
        <div style="margin-top:10px;padding:10px 0 0 0;border-top:1px solid #bbb;">
          <b>Omset:</b> ${formatNumber(totalIncome)} &nbsp; | &nbsp;
          <b>Profit:</b> ${formatNumber(
            totalIncome - totalExpense
          )} &nbsp; | &nbsp;
          <b>Saldo Akhir:</b> ${formatNumber(saldoAkhir)}
        </div>
        `;
        showModal("", titleBox + html);
        
        // Handler tombol close
        const keuanganCloseBtn = document.querySelector(".keuangan-close-btn");
        if (keuanganCloseBtn) {
          keuanganCloseBtn.onclick = function () {
            const modal = document.getElementById("modal");
            if (modal) modal.style.display = "none";
            const backHomeBtn = document.getElementById("back-home-btn");
            if (backHomeBtn) backHomeBtn.click();
          };
        }
        
        // Reset handler
        document.getElementById("bk-search-reset-btn").onclick = function () {
          renderBookkeepingTable(selectedMonth);
        };
        // Re-attach filter, prev/next handlers
        document.getElementById("bookkeeping-month").onchange = function () {
          renderBookkeepingTable(this.value);
        };
        document.getElementById("bk-prev-month").onclick = function () {
          if (prevMonth) renderBookkeepingTable(prevMonth);
        };
        document.getElementById("bk-next-month").onclick = function () {
          if (nextMonth) renderBookkeepingTable(nextMonth);
        };
        // Re-attach search button handler recursively
        document.getElementById("bk-search-btn").onclick = arguments.callee;
        // Re-attach delete handlers for search results
        document.querySelectorAll(".delete-bk-invoice").forEach((btn) => {
          btn.onclick = async function () {
            const confirmed = await modernConfirm(
              "Hapus invoice ini?",
              "Konfirmasi Hapus",
              "Ya, Hapus",
              "Batal"
            );
            if (confirmed) {
              await deleteInvoiceFromFirebase(btn.dataset.ref);
              invoices = (await getAllInvoices()).map(normalizeInvoice);
              renderBookkeepingTable(
                document.getElementById("bookkeeping-month").value
              );
              await modernAlert(
                "Invoice berhasil dihapus!",
                "Sukses",
                "success"
              );
            }
          };
        });
        document.querySelectorAll(".delete-bk-expense").forEach((btn) => {
          btn.onclick = async function () {
            const confirmed = await modernConfirm(
              "Hapus pengeluaran ini?",
              "Konfirmasi Hapus",
              "Ya, Hapus",
              "Batal"
            );
            if (confirmed) {
              await deleteExpenseFromFirebase(btn.dataset.key);
              await modernAlert(
                "Pengeluaran berhasil dihapus!",
                "Sukses",
                "success"
              );
              // Use getAllExpenses with force refresh (cache already invalidated by deleteExpenseFromFirebase)
              expenses = (await getAllExpenses(true)).map(normalizeExpense);
              renderBookkeepingTable(
                document.getElementById("bookkeeping-month").value
              );
            }
          };
        });
        // Re-attach row click handlers for search results
        document.querySelectorAll(".bk-row").forEach((tr) => {
          tr.addEventListener("click", async function (e) {
            if (e.target.closest("button")) return;
            const idx = Number(tr.dataset.idx);
            const t = filteredTransactions[idx];

            let currentMonth = document.getElementById("bookkeeping-month")
              ? document.getElementById("bookkeeping-month").value
              : selectedMonth;
            let lastEditedRef = t.ref;
            let lastEditedType = t.type;

            if (t.type === "INVOICE") {
              const inv = await getInvoiceByNumber(t.ref);
              if (inv) {
                // Close modal first
                modal.style.display = "none";

                // Show invoice page
                const homePage = document.getElementById("home-page");
                const searchBarContainer = document.getElementById(
                  "search-bar-container"
                );
                const invoiceMainContent = document.querySelector(
                  ".invoice-main-content"
                );
                const backHomeBtn = document.getElementById("back-home-btn");
                const productionContainer = document.getElementById(
                  "production-container"
                );

                if (homePage) homePage.style.display = "none";
                if (searchBarContainer)
                  searchBarContainer.style.display = "flex";
                if (invoiceMainContent)
                  invoiceMainContent.style.display = "block";
                if (backHomeBtn) backHomeBtn.style.display = "block";
                if (productionContainer)
                  productionContainer.style.display = "none";

                // Keep logout and refresh buttons visible
                const refreshBtn = document.getElementById("home-btn");
                if (refreshBtn) refreshBtn.style.display = "flex";

                // Fill invoice data
                fillInvoiceData(inv);
                window.scrollTo({ top: 0, behavior: "smooth" });

                const container = document.querySelector(".invoice-container");
                if (container) {
                  container.style.boxShadow = "0 0 0 4px slategray";
                  setTimeout(() => {
                    container.style.boxShadow = "";
                  }, 1200);
                }
                const origSave = saveBtn.onclick;
                saveBtn.onclick = async function () {
                  const data = collectInvoiceData();
                  if (!data.invoiceNumber) {
                    alert("Nomor nota harus diisi!");
                    return;
                  }
                  // Always use the original invoice number to prevent duplication
                  if (data.invoiceNumber !== inv.invoiceNumber) {
                    await modernAlert(
                      "❌ Nomor nota tidak boleh diubah saat edit!<br><br>Gunakan nomor nota asli: " +
                        inv.invoiceNumber,
                      "Peringatan",
                      "warning"
                    );
                    return;
                  }
                  data.originalInvoiceNumber = inv.invoiceNumber;
                  await saveInvoiceToFirebase(data, true, {
                    redirectToBookkeeping: false,
                    showBookkeepingLoading: false,
                  });
                  saveBtn.onclick = origSave;

                  // Update in-memory invoices list (no full refetch)
                  const normalized = normalizeInvoice(data);
                  const idx = invoices.findIndex(
                    (x) => x && x.invoiceNumber === normalized.invoiceNumber
                  );
                  if (idx >= 0) invoices[idx] = normalized;
                  else invoices.unshift(normalized);

                  // Re-render bookkeeping directly
                  renderBookkeepingTable(
                    currentMonth,
                    data.invoiceNumber,
                    "INVOICE"
                  );
                };
              }
            } else if (t.type === "EXPENSE") {
              // Close modal and show expense form in modal
              modal.style.display = "none";
              showExpenseForm(t.raw, t.ref);
              setTimeout(() => {
                const form = document.getElementById("expense-form");
                if (form) {
                  const origSubmit = form.onsubmit;
                  form.onsubmit = async function (e2) {
                    e2.preventDefault();
                    const date = document.getElementById("expense-date").value;
                    let type = document.getElementById("expense-type").value;
                    const typeManual = document
                      .getElementById("expense-type-manual")
                      .value.trim();
                    if (type === "Lain-lain" && typeManual) type = typeManual;
                    const supplier = document
                      .getElementById("expense-supplier")
                      .value.trim();
                    const items = Array.from(
                      document.querySelectorAll("#expense-items-body tr")
                    )
                      .map((tr2) => ({
                        name: tr2.querySelector(".expense-item-name").value,
                        qty: Number(
                          tr2.querySelector(".expense-item-qty").value
                        ),
                        unit: tr2.querySelector(".expense-item-unit").value,
                        price: Number(
                          tr2.querySelector(".expense-item-price").value
                        ),
                        discount:
                          Number(
                            tr2.querySelector(".expense-item-discount")?.value
                          ) || 0,
                      }))
                      .filter((i) => i.name && i.qty && i.price >= 0);
                    if (!date || !type || !supplier || !items.length)
                      return alert("Lengkapi semua data dan minimal 1 barang!");
                    const amount = items.reduce(
                      (sum, i) =>
                        sum + Math.max(i.qty * i.price - (i.discount || 0), 0),
                      0
                    );
                    const expenseKey =
                      form.getAttribute("data-expense-key") || null;
                    await saveExpenseToFirebase(
                      { date, type, supplier, items, amount },
                      expenseKey
                    );
                    closeModalFunc();
                    form.onsubmit = origSubmit;
                    invoices = (await getAllInvoices()).map(normalizeInvoice);
                    expenses = (await getAllExpenses(true)).map(normalizeExpense);
                    bookkeepingBtn.click();
                    setTimeout(() => {
                      renderBookkeepingTable(
                        currentMonth,
                        expenseKey,
                        "EXPENSE"
                      );
                      setTimeout(() => {
                        const row = document.querySelector(".bk-row-highlight");
                        if (row) {
                          row.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                          row.style.transition = "background 0.8s";
                          row.style.background = "#ffe066";
                          setTimeout(() => {
                            row.style.background = "";
                          }, 1200);
                        }
                      }, 400);
                    }, 400);
                  };
                }
                const modal = document.getElementById("modal");
                if (modal) {
                  modal.querySelector(".modal-content").style.boxShadow =
                    "0 0 0 4px slategray";
                  setTimeout(() => {
                    modal.querySelector(".modal-content").style.boxShadow = "";
                  }, 1200);
                }
              }, 200);
            }
          });
        });
      };
      document.querySelectorAll(".delete-bk-invoice").forEach((btn) => {
        btn.onclick = async function () {
          const confirmed = await modernConfirm(
            "Hapus invoice ini?",
            "Konfirmasi Hapus",
            "Ya, Hapus",
            "Batal"
          );
          if (confirmed) {
            await deleteInvoiceFromFirebase(btn.dataset.ref);
            invoices = (await getAllInvoices()).map(normalizeInvoice);
            renderBookkeepingTable(
              document.getElementById("bookkeeping-month").value
            );
            await modernAlert("Invoice berhasil dihapus!", "Sukses", "success");
          }
        };
      });
      document.querySelectorAll(".delete-bk-expense").forEach((btn) => {
        btn.onclick = async function () {
          const confirmed = await modernConfirm(
            "Hapus pengeluaran ini?",
            "Konfirmasi Hapus",
            "Ya, Hapus",
            "Batal"
          );
          if (confirmed) {
            await deleteExpenseFromFirebase(btn.dataset.key);
            await modernAlert(
              "Pengeluaran berhasil dihapus!",
              "Sukses",
              "success"
            );
            expenses = (await getAllExpenses(true)).map(normalizeExpense);
            renderBookkeepingTable(
              document.getElementById("bookkeeping-month").value
            );
          }
        };
      });
      document.querySelectorAll(".bk-row").forEach((tr) => {
        tr.addEventListener("click", async function (e) {
          if (e.target.closest("button")) return;
          const idx = Number(tr.dataset.idx);
          const t = filteredTransactions[idx];

          let currentMonth = document.getElementById("bookkeeping-month")
            ? document.getElementById("bookkeeping-month").value
            : selectedMonth;
          let lastEditedRef = t.ref;
          let lastEditedType = t.type;

          if (t.type === "INVOICE") {
            const inv = await getInvoiceByNumber(t.ref);
            if (inv) {
              // Close modal first
              modal.style.display = "none";

              // Show invoice page
              const homePage = document.getElementById("home-page");
              const searchBarContainer = document.getElementById(
                "search-bar-container"
              );
              const invoiceMainContent = document.querySelector(
                ".invoice-main-content"
              );
              const backHomeBtn = document.getElementById("back-home-btn");
              const productionContainer = document.getElementById(
                "production-container"
              );

              if (homePage) homePage.style.display = "none";
              if (searchBarContainer) searchBarContainer.style.display = "flex";
              if (invoiceMainContent)
                invoiceMainContent.style.display = "block";
              if (backHomeBtn) backHomeBtn.style.display = "block";
              if (productionContainer)
                productionContainer.style.display = "none";

              // Keep logout and refresh buttons visible
              const refreshBtn = document.getElementById("home-btn");
              if (refreshBtn) refreshBtn.style.display = "flex";

              // Fill invoice data
              fillInvoiceData(inv);
              window.scrollTo({ top: 0, behavior: "smooth" });

              const container = document.querySelector(".invoice-container");
              if (container) {
                container.style.boxShadow = "0 0 0 4px slategray";
                setTimeout(() => {
                  container.style.boxShadow = "";
                }, 1200);
              }
              const origSave = saveBtn.onclick;
              saveBtn.onclick = async function () {
                const data = collectInvoiceData();
                if (!data.invoiceNumber) {
                  alert("Nomor nota harus diisi!");
                  return;
                }
                // Always use the original invoice number to prevent duplication
                if (data.invoiceNumber !== inv.invoiceNumber) {
                  await modernAlert(
                    "❌ Nomor nota tidak boleh diubah saat edit!<br><br>Gunakan nomor nota asli: " +
                      inv.invoiceNumber,
                    "Peringatan",
                    "warning"
                  );
                  return;
                }
                data.originalInvoiceNumber = inv.invoiceNumber;
                await saveInvoiceToFirebase(data, true, {
                  redirectToBookkeeping: false,
                  showBookkeepingLoading: false,
                });
                saveBtn.onclick = origSave;

                const normalized = normalizeInvoice(data);
                const idx = invoices.findIndex(
                  (x) => x && x.invoiceNumber === normalized.invoiceNumber
                );
                if (idx >= 0) invoices[idx] = normalized;
                else invoices.unshift(normalized);

                renderBookkeepingTable(
                  currentMonth,
                  data.invoiceNumber,
                  "INVOICE"
                );
              };
            }
          } else if (t.type === "EXPENSE") {
            // Close modal and show expense form in modal
            modal.style.display = "none";
            showExpenseForm(t.raw, t.ref);
            setTimeout(() => {
              const form = document.getElementById("expense-form");
              if (form) {
                const origSubmit = form.onsubmit;
                form.onsubmit = async function (e2) {
                  e2.preventDefault();
                  const date = document.getElementById("expense-date").value;
                  let type = document.getElementById("expense-type").value;
                  const typeManual = document
                    .getElementById("expense-type-manual")
                    .value.trim();
                  if (type === "Lain-lain" && typeManual) type = typeManual;
                    await saveInvoiceToFirebase(data, true, {
                      redirectToBookkeeping: false,
                      showBookkeepingLoading: false,
                    });
                    saveBtn.onclick = origSave;

                    const normalized = normalizeInvoice(data);
                    const idx = invoices.findIndex(
                      (x) => x && x.invoiceNumber === normalized.invoiceNumber
                    );
                    if (idx >= 0) invoices[idx] = normalized;
                    else invoices.unshift(normalized);

                    renderBookkeepingTable(
                      currentMonth,
                      data.invoiceNumber,
                      "INVOICE"
                    );
                  let expenseKeys = [];
                  let newExpenses = [];
                  if (val) {
                    expenseKeys = Object.keys(val);
                    newExpenses = Object.values(val).map((e, i) => ({
                      ...e,
                      _key: expenseKeys[i],
                    }));
                  }
                  expenses = newExpenses.map(normalizeExpense);
                  bookkeepingBtn.click();
                  setTimeout(() => {
                    renderBookkeepingTable(currentMonth, expenseKey, "EXPENSE");
                    setTimeout(() => {
                      const row = document.querySelector(".bk-row-highlight");
                      if (row) {
                        row.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                        row.style.transition = "background 0.8s";
                        row.style.background = "#ffe066";
                        setTimeout(() => {
                          row.style.background = "";
                        }, 1200);
                      }
                    }, 400);
                  }, 400);
                };
              }
              const modal = document.getElementById("modal");
              if (modal) {
                modal.querySelector(".modal-content").style.boxShadow =
                  "0 0 0 4px slategray";
                setTimeout(() => {
                  modal.querySelector(".modal-content").style.boxShadow = "";
                }, 1200);
              }
            }, 200);
          }
        });
      });
    };

    // Reset handler
    document.getElementById("bk-search-reset-btn").onclick = function () {
      renderBookkeepingTable(selectedMonth);
    };

    // Event filter bulan
    document.getElementById("bookkeeping-month").onchange = function () {
      renderBookkeepingTable(this.value);
    };

    // Event tombol prev/next
    document.getElementById("bk-prev-month").onclick = function () {
      if (prevMonth) renderBookkeepingTable(prevMonth);
    };
    document.getElementById("bk-next-month").onclick = function () {
      if (nextMonth) renderBookkeepingTable(nextMonth);
    };

    // Event hapus invoice
    document.querySelectorAll(".delete-bk-invoice").forEach((btn) => {
      btn.onclick = async function () {
        const confirmed = await modernConfirm(
          "Hapus invoice ini?",
          "Konfirmasi Hapus",
          "Ya, Hapus",
          "Batal"
        );
        if (confirmed) {
          await deleteInvoiceFromFirebase(btn.dataset.ref);
          // Fetch ulang data setelah hapus
          invoices = (await getAllInvoices()).map(normalizeInvoice);
          renderBookkeepingTable(
            document.getElementById("bookkeeping-month").value
          );
          await modernAlert("Invoice berhasil dihapus!", "Sukses", "success");
        }
      };
    });
    // Event hapus expense
    document.querySelectorAll(".delete-bk-expense").forEach((btn) => {
      btn.onclick = async function () {
        const confirmed = await modernConfirm(
          "Hapus pengeluaran ini?",
          "Konfirmasi Hapus",
          "Ya, Hapus",
          "Batal"
        );
        if (confirmed) {
          await deleteExpenseFromFirebase(btn.dataset.key);
          // Fetch ulang data setelah hapus - use cached function
          expenses = (await getAllExpenses(true)).map(normalizeExpense);
          renderBookkeepingTable(
            document.getElementById("bookkeeping-month").value
          );
        }
      };
    });

    // === Event klik baris untuk edit ===
    document.querySelectorAll(".bk-row").forEach((tr) => {
      tr.addEventListener("click", async function (e) {
        // Jangan trigger jika klik tombol hapus
        if (e.target.closest("button")) return;
        const idx = Number(tr.dataset.idx);
        const t = transactions[idx];

        // Simpan info bulan & ref/type untuk kembali ke posisi setelah edit
        let currentMonth = document.getElementById("bookkeeping-month")
          ? document.getElementById("bookkeeping-month").value
          : selectedMonth;
        let lastEditedRef = t.ref;
        let lastEditedType = t.type;

        if (t.type === "INVOICE") {
          // Edit invoice: isi form utama
          const inv = await getInvoiceByNumber(t.ref);
          if (inv) {
            // Close modal first
            modal.style.display = "none";

            // Show invoice page
            const homePage = document.getElementById("home-page");
            const searchBarContainer = document.getElementById(
              "search-bar-container"
            );
            const invoiceMainContent = document.querySelector(
              ".invoice-main-content"
            );
            const backHomeBtn = document.getElementById("back-home-btn");
            const productionContainer = document.getElementById(
              "production-container"
            );

            if (homePage) homePage.style.display = "none";
            if (searchBarContainer) searchBarContainer.style.display = "flex";
            if (invoiceMainContent) invoiceMainContent.style.display = "block";
            if (backHomeBtn) backHomeBtn.style.display = "block";
            if (productionContainer) productionContainer.style.display = "none";

            // Keep logout and refresh buttons visible
            const refreshBtn = document.getElementById("home-btn");
            if (refreshBtn) refreshBtn.style.display = "flex";

            // Fill invoice data
            fillInvoiceData(inv);
            window.scrollTo({ top: 0, behavior: "smooth" });

            const container = document.querySelector(".invoice-container");
            if (container) {
              container.style.boxShadow = "0 0 0 4px slategray";
              setTimeout(() => {
                container.style.boxShadow = "";
              }, 1200);
            }
            // Override tombol save agar setelah save kembali ke bookkeeping
            const origSave = saveBtn.onclick;
            saveBtn.onclick = async function () {
              const data = collectInvoiceData();
              if (!data.invoiceNumber) {
                alert("Nomor nota harus diisi!");
                return;
              }

              // Always use the original invoice number to prevent duplication
              if (data.invoiceNumber !== inv.invoiceNumber) {
                await modernAlert(
                  "❌ Nomor nota tidak boleh diubah saat edit!<br><br>Gunakan nomor nota asli: " +
                    inv.invoiceNumber,
                  "Peringatan",
                  "warning"
                );
                return;
              }

              data.originalInvoiceNumber = inv.invoiceNumber;
              await saveInvoiceToFirebase(data, true, {
                redirectToBookkeeping: false,
                showBookkeepingLoading: false,
              });

              // Setelah save, kembali ke bookkeeping dan highlight baris
              saveBtn.onclick = origSave; // restore

              const normalized = normalizeInvoice(data);
              const idx = invoices.findIndex(
                (x) => x && x.invoiceNumber === normalized.invoiceNumber
              );
              if (idx >= 0) invoices[idx] = normalized;
              else invoices.unshift(normalized);

              renderBookkeepingTable(
                currentMonth,
                data.invoiceNumber,
                "INVOICE"
              );
            };
          }
        } else if (t.type === "EXPENSE") {
          // Edit pengeluaran: tampilkan form pengeluaran dan isi datanya
          // Close bookkeeping modal and show expense form in modal
          modal.style.display = "none";
          showExpenseForm(t.raw, t.ref);
          setTimeout(() => {
            const form = document.getElementById("expense-form");
            if (form) {
              const origSubmit = form.onsubmit;
              form.onsubmit = async function (e2) {
                e2.preventDefault();
                const date = document.getElementById("expense-date").value;
                let type = document.getElementById("expense-type").value;
                const typeManual = document
                  .getElementById("expense-type-manual")
                  .value.trim();
                if (type === "Lain-lain" && typeManual) type = typeManual;
                const supplier = document
                  .getElementById("expense-supplier")
                  .value.trim();
                const items = Array.from(
                  document.querySelectorAll("#expense-items-body tr")
                )
                  .map((tr2) => ({
                    name: tr2.querySelector(".expense-item-name").value,
                    qty: Number(tr2.querySelector(".expense-item-qty").value),
                    unit: tr2.querySelector(".expense-item-unit").value,
                    price: Number(
                      tr2.querySelector(".expense-item-price").value
                    ),
                    discount:
                      Number(
                        tr2.querySelector(".expense-item-discount")?.value
                      ) || 0,
                  }))
                  .filter((i) => i.name && i.qty && i.price >= 0);
                if (!date || !type || !supplier || !items.length)
                  return alert("Lengkapi semua data dan minimal 1 barang!");
                const amount = items.reduce(
                  (sum, i) =>
                    sum + Math.max(i.qty * i.price - (i.discount || 0), 0),
                  0
                );
                const expenseKey =
                  form.getAttribute("data-expense-key") || null;
                await saveExpenseToFirebase(
                  { date, type, supplier, items, amount },
                  expenseKey
                );
                closeModalFunc();
                form.onsubmit = origSubmit; // restore
                // Fetch ulang data - use cached functions
                invoices = (await getAllInvoices()).map(normalizeInvoice);
                expenses = (await getAllExpenses(true)).map(normalizeExpense);
                // Setelah save, kembali ke bookkeeping dan highlight baris
                bookkeepingBtn.click();
                setTimeout(() => {
                  renderBookkeepingTable(currentMonth, expenseKey, "EXPENSE");
                  setTimeout(() => {
                    const row = document.querySelector(".bk-row-highlight");
                    if (row) {
                      row.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                      row.style.transition = "background 0.8s";
                      row.style.background = "#ffe066";
                      setTimeout(() => {
                        row.style.background = "";
                      }, 1200);
                    }
                  }, 400);
                }, 400);
              };
            }
            const modal = document.getElementById("modal");
            if (modal) {
              modal.querySelector(".modal-content").style.boxShadow =
                "0 0 0 4px slategray";
              setTimeout(() => {
                modal.querySelector(".modal-content").style.boxShadow = "";
              }, 1200);
            }
          }, 200);
        }
      });
    });
    // Highlight baris jika perlu (saat kembali dari edit)
    if (highlightRef && highlightType) {
      setTimeout(() => {
        const row = document.querySelector(".bk-row-highlight");
        if (row) {
          row.scrollIntoView({ behavior: "smooth", block: "center" });
          row.style.transition = "background 0.8s";
          row.style.background = "#ffe066";
          setTimeout(() => {
            row.style.background = "";
          }, 1200);
        }
      }, 400);
    }
  }

  renderBookkeepingTable(defaultMonth);
  
  // Log performance metrics
  const totalTime = Date.now() - startTime;
  console.log(`âš¡ Pembukuan loaded in ${totalTime}ms (${invoices.length} invoices, ${expenses.length} expenses)`);

  // Tambahkan style highlight
  (function addBkRowHighlightStyle() {
    if (document.getElementById("bk-row-highlight-style")) return;
    const style = document.createElement("style");
    style.id = "bk-row-highlight-style";
    style.innerHTML = `
        .bk-row-highlight {
            background: #ffe066 !important;
            transition: background 0.8s;
        }
        `;
    document.head.appendChild(style);
  })();
};

// === STATISTIK KEUANGAN ===
statisticBtn.onclick = async function () {
  let invoices = (await getAllInvoices()).map(normalizeInvoice);
  let expenses = (await getAllExpenses()).map(normalizeExpense);
  let chart;

  // Gabungkan semua tanggal dari invoice dan expense
  let allDates = [
    ...invoices.map((inv) => inv.invoiceDate),
    ...expenses.map((exp) => exp.date),
  ].filter(Boolean);

  function getWeekNumber(dateStr) {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  }

  let allYears = Array.from(new Set(allDates.map((d) => (d || "").slice(0, 4))))
    .filter(Boolean)
    .sort()
    .reverse();
  let currentYear = new Date().getFullYear().toString();
  if (!allYears.includes(currentYear) && allYears.length)
    currentYear = allYears[0];

  function getMonthsForYear(year) {
    return Array.from(
      new Set(
        allDates
          .filter((d) => d && d.startsWith(year))
          .map((d) => d.slice(0, 7))
      )
    )
      .sort()
      .reverse();
  }

  function getMonthName(yearMonth) {
    const monthNames = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];
    const parts = yearMonth.split("-");
    if (parts.length === 2) {
      const monthIndex = parseInt(parts[1], 10) - 1;
      return `${monthNames[monthIndex]} ${parts[0]}`;
    }
    return yearMonth;
  }
  let months = getMonthsForYear(currentYear);
  let currentMonth = new Date().toISOString().slice(0, 7);
  if (!months.includes(currentMonth) && months.length) currentMonth = months[0];

  // Tambahkan style modern, clean, dan menarik
  (function addStatistikStyle() {
    if (document.getElementById("statistik-style")) return;
    const style = document.createElement("style");
    style.id = "statistik-style";
    style.innerHTML = `
      .statistic-modal {
        background: #ffffff;
        border-radius: 2px;
        box-shadow: 0 8px 32px 0 rgba(0,0,0,0.10);
        padding: 32px 24px 24px 24px !important;
        max-width: 900px;
        min-width: 320px;
        font-family: 'Segoe UI', 'Roboto', Arial, sans-serif;
      }
      #statistic-chart {
        background: #fff;
        border-radius: 12px;
        margin-bottom: 24px;
        box-shadow: 0 2px 12px 0 rgba(0,0,0,0.06);
        border: 1px solid #e5e7eb;
      }
      #stat-summary {
        background: #f1f5f9;
        border-radius: 10px;
        padding: 14px 18px;
        font-size: 1.13em;
        color: #222;
        margin-bottom: 22px;
        box-shadow: 0 1px 8px 0 rgba(0,0,0,0.03);
        letter-spacing: 0.01em;
        display: flex;
        gap: 24px;
        justify-content: center;
        align-items: center;
      }
      .stat-cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 16px;
        margin-bottom: 24px;
      }
      .stat-card {
        background: #ffffff;
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        border: 1px solid #e2e8f0;
        transition: all 0.3s ease;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .stat-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }
      .stat-card-icon {
        font-size: 2.5em;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: #475569;
        box-shadow: 0 4px 12px rgba(71, 85, 105, 0.3);
      }
      .stat-card-label {
        font-size: 0.95em;
        color: #64748b;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .stat-card-value {
        font-size: 2em;
        font-weight: 700;
        color: #1e293b;
        line-height: 1.2;
      }
      .stat-card-subtext {
        font-size: 0.85em;
        color: #94a3b8;
        margin-top: 4px;
      }
      .statistic-filter-bar {
        display: flex;
        gap: 18px;
        align-items: center;
        flex-wrap: wrap;
        margin-bottom: 24px;
        background: #fff;
        border-radius: 10px;
        box-shadow: 0 1px 8px 0 rgba(0,0,0,0.04);
        padding: 14px 18px 12px 18px;
        justify-content: center;
      }
      .statistic-filter-group {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-right: 10px;
      }
      .statistic-filter-label {
        font-weight: 600;
        color: #2563eb;
        font-size: 1.08em;
        letter-spacing: 0.01em;
      }
      .statistic-filter-select {
        font-size: 1em;
        padding: 6px 14px;
        border-radius: 2px;
        border: 1px solid #cbd5e1;
        background: #f3f4f6;
        color: #222;
        font-weight: 500;
        transition: border 0.2s;
        outline: none;
      }
      .statistic-filter-select:focus {
        border: 1px solid #2563eb;
        background: #e0e7ff;
      }
      @media (max-width: 900px) {
        .statistic-modal { padding: 16px !important; }
        .statistic-filter-bar { flex-direction: column; gap: 12px; padding: 16px; }
        .stat-cards-grid {
          grid-template-columns: 1fr;
          gap: 12px;
        }
        .stat-card {
          padding: 20px;
        }
      }
      @media (max-width: 600px) {
        .statistic-modal { padding: 12px !important; }
        .stat-card-value { font-size: 1.6em; }
        .stat-card {
          padding: 16px;
        }
      }
    `;
    document.head.appendChild(style);
  })();

  let html = `
    <div class="statistic-filter-bar">
      <div class="statistic-filter-group">
        <span class="statistic-filter-label">📅 Tahun</span>
        <select id="stat-year" class="statistic-filter-select">
          ${allYears
            .map(
              (y) =>
                `<option value="${y}"${
                  y === currentYear ? " selected" : ""
                }>${y}</option>`
            )
            .join("")}
        </select>
      </div>
      <div class="statistic-filter-group">
        <span class="statistic-filter-label">📅 Dari Bulan</span>
        <select id="stat-month-from" class="statistic-filter-select">
          <option value="">Awal Tahun</option>
          ${getMonthsForYear(currentYear)
            .map((m) => `<option value="${m}">${getMonthName(m)}</option>`)
            .join("")}
        </select>
      </div>
      <div class="statistic-filter-group">
        <span class="statistic-filter-label">📅 Sampai Bulan</span>
        <select id="stat-month-to" class="statistic-filter-select">
          <option value="">Akhir Tahun</option>
          ${getMonthsForYear(currentYear)
            .map(
              (m) =>
                `<option value="${m}"${
                  m === currentMonth ? " selected" : ""
                }>${getMonthName(m)}</option>`
            )
            .join("")}
        </select>
      </div>
    </div>
    <div id="stat-cards" style="margin-bottom:20px;"></div>
    <div style="width:100%;max-width:900px;margin:0 auto;">
      <canvas id="statistic-chart" height="340"></canvas>
    </div>
  `;
  // Modern Header
  const titleBox = `
    <div class="modern-page-header" style="margin: -20px -20px 24px -20px;">
      <div class="header-left">
        <div class="header-icon" style="background: linear-gradient(135deg, #f59e0b, #d97706);">
          <img src="assets/images/graphic.gif" alt="Statistik" style="width: 28px; height: 28px;">
        </div>
        <div class="header-info">
          <h2>Statistik Keuangan</h2>
          <p class="header-subtitle">Analisis performa bisnis bulanan</p>
        </div>
      </div>
    </div>
  `;
  showModal("", titleBox + html);

  setTimeout(() => {
    const modalContent = document.querySelector(".modal-content");
    if (modalContent) {
      modalContent.classList.add("statistic-modal");
    }
    setTimeout(() => {
      if (window.Chart && window.Chart.instances) {
        Object.values(window.Chart.instances).forEach((c) => {
          if (c && c.resize) c.resize();
        });
      }
    }, 150);
  }, 50);

  function renderStatCards(year, monthFrom, monthTo) {
    let filteredInvoices = invoices.filter(
      (inv) => inv.invoiceDate && inv.invoiceDate.startsWith(year)
    );
    let filteredExpenses = expenses.filter(
      (exp) => exp.date && exp.date.startsWith(year)
    );

    // Filter by date range if specified
    if (monthFrom || monthTo) {
      const fromDate = monthFrom || `${year}-01`;
      const toDate = monthTo || `${year}-12`;

      filteredInvoices = filteredInvoices.filter((inv) => {
        const invMonth = inv.invoiceDate.substring(0, 7);
        return invMonth >= fromDate && invMonth <= toDate;
      });

      filteredExpenses = filteredExpenses.filter((exp) => {
        const expMonth = exp.date.substring(0, 7);
        return expMonth >= fromDate && expMonth <= toDate;
      });
    }

    let totalIncome = filteredInvoices.reduce(
      (sum, inv) => sum + (inv.paidAmount || 0),
      0
    );
    let totalExpense = filteredExpenses.reduce(
      (sum, exp) => sum + (exp.amount || 0),
      0
    );
    let profit = totalIncome - totalExpense;
    let invoiceCount = filteredInvoices.length;
    let expenseCount = filteredExpenses.length;

    let periodText = `Tahun ${year}`;
    if (monthFrom && monthTo && monthFrom === monthTo) {
      periodText = getMonthName(monthFrom);
    } else if (monthFrom || monthTo) {
      const from = monthFrom ? getMonthName(monthFrom) : "Januari " + year;
      const to = monthTo ? getMonthName(monthTo) : "Desember " + year;
      periodText = `${from} - ${to}`;
    }

    let html = `
      <div class="stat-cards-grid">
        <div class="stat-card">
          <div class="stat-card-icon">💰</div>
          <div class="stat-card-label">Total Pemasukan</div>
          <div class="stat-card-value">Rp ${formatNumber(totalIncome)}</div>
          <div class="stat-card-subtext">${invoiceCount} transaksi di ${periodText}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">💸</div>
          <div class="stat-card-label">Total Pengeluaran</div>
          <div class="stat-card-value">Rp ${formatNumber(totalExpense)}</div>
          <div class="stat-card-subtext">${expenseCount} transaksi di ${periodText}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">${profit >= 0 ? "📈" : "📉"}</div>
          <div class="stat-card-label">Profit/Loss</div>
          <div class="stat-card-value" style="color: ${
            profit >= 0 ? "#10b981" : "#ef4444"
          }">Rp ${formatNumber(Math.abs(profit))}</div>
          <div class="stat-card-subtext">${
            profit >= 0 ? "Keuntungan" : "Kerugian"
          } di ${periodText}</div>
        </div>
      </div>
    `;
    document.getElementById("stat-cards").innerHTML = html;
  }

  async function renderChart() {
    const year = document.getElementById("stat-year").value;
    const monthFrom = document.getElementById("stat-month-from").value;
    const monthTo = document.getElementById("stat-month-to").value;

    // Determine if single month or range
    const isSingleMonth = monthFrom && monthTo && monthFrom === monthTo;
    const mode = isSingleMonth ? "hari" : "bulan";

    let filteredInvoices = invoices.filter(
      (inv) => inv.invoiceDate && inv.invoiceDate.startsWith(year)
    );
    let filteredExpenses = expenses.filter(
      (exp) => exp.date && exp.date.startsWith(year)
    );

    // Filter by date range if specified
    if (monthFrom || monthTo) {
      const fromDate = monthFrom || `${year}-01`;
      const toDate = monthTo || `${year}-12`;

      filteredInvoices = filteredInvoices.filter((inv) => {
        const invMonth = inv.invoiceDate.substring(0, 7);
        return invMonth >= fromDate && invMonth <= toDate;
      });

      filteredExpenses = filteredExpenses.filter((exp) => {
        const expMonth = exp.date.substring(0, 7);
        return expMonth >= fromDate && expMonth <= toDate;
      });
    }

    let labels = [];
    let incomeData = [];
    let expenseData = [];
    let profitData = [];

    if (mode === "hari") {
      // Daily view for a specific month
      let dayMap = {};
      filteredInvoices.forEach((inv) => {
        if (!inv.invoiceDate) return;
        let day = inv.invoiceDate.slice(0, 10);
        dayMap[day] = dayMap[day] || { income: 0, expense: 0 };
        dayMap[day].income += inv.paidAmount || 0;
      });
      filteredExpenses.forEach((exp) => {
        if (!exp.date) return;
        let day = exp.date.slice(0, 10);
        dayMap[day] = dayMap[day] || { income: 0, expense: 0 };
        dayMap[day].expense += exp.amount || 0;
      });
      labels = Object.keys(dayMap).sort();
      incomeData = labels.map((l) => dayMap[l].income);
      expenseData = labels.map((l) => dayMap[l].expense);
      profitData = labels.map((l, i) => incomeData[i] - expenseData[i]);
    } else if (mode === "minggu") {
      let weekMap = {};
      filteredInvoices.forEach((inv) => {
        if (!inv.invoiceDate) return;
        let week = getWeekNumber(inv.invoiceDate);
        let key = `${inv.invoiceDate.slice(0, 4)}-W${String(week).padStart(
          2,
          "0"
        )}`;
        weekMap[key] = weekMap[key] || { income: 0, expense: 0 };
        weekMap[key].income += inv.paidAmount || 0;
      });
      filteredExpenses.forEach((exp) => {
        if (!exp.date) return;
        let week = getWeekNumber(exp.date);
        let key = `${exp.date.slice(0, 4)}-W${String(week).padStart(2, "0")}`;
        weekMap[key] = weekMap[key] || { income: 0, expense: 0 };
        weekMap[key].expense += exp.amount || 0;
      });
      labels = Object.keys(weekMap).sort();
      incomeData = labels.map((l) => weekMap[l].income);
      expenseData = labels.map((l) => weekMap[l].expense);
      profitData = labels.map((l, i) => incomeData[i] - expenseData[i]);
    } else if (mode === "bulan") {
      let monthMap = {};
      filteredInvoices.forEach((inv) => {
        if (!inv.invoiceDate) return;
        let m = inv.invoiceDate.slice(0, 7);
        monthMap[m] = monthMap[m] || { income: 0, expense: 0 };
        monthMap[m].income += inv.paidAmount || 0;
      });
      filteredExpenses.forEach((exp) => {
        if (!exp.date) return;
        let m = exp.date.slice(0, 7);
        monthMap[m] = monthMap[m] || { income: 0, expense: 0 };
        monthMap[m].expense += exp.amount || 0;
      });
      labels = Object.keys(monthMap).sort();
      incomeData = labels.map((l) => monthMap[l].income);
      expenseData = labels.map((l) => monthMap[l].expense);
      profitData = labels.map((l, i) => incomeData[i] - expenseData[i]);
    } else if (mode === "tahun") {
      let yearMap = {};
      invoices.forEach((inv) => {
        if (!inv.invoiceDate) return;
        let y = inv.invoiceDate.slice(0, 4);
        yearMap[y] = yearMap[y] || { income: 0, expense: 0 };
        yearMap[y].income += inv.paidAmount || 0;
      });
      expenses.forEach((exp) => {
        if (!exp.date) return;
        let y = exp.date.slice(0, 4);
        yearMap[y] = yearMap[y] || { income: 0, expense: 0 };
        yearMap[y].expense += exp.amount || 0;
      });
      labels = Object.keys(yearMap).sort();
      incomeData = labels.map((l) => yearMap[l].income);
      expenseData = labels.map((l) => yearMap[l].expense);
      profitData = labels.map((l, i) => incomeData[i] - expenseData[i]);
    }

    if (chart) {
      chart.destroy();
    }
    const ctx = document.getElementById("statistic-chart").getContext("2d");
    if (typeof window.Chart === "undefined") {
      alert(
        "Chart.js library is not loaded. Please include it in your project."
      );
      return;
    }
    chart = new window.Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Pemasukan",
            data: incomeData,
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59,130,246,0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: "#3b82f6",
            borderWidth: 3,
          },
          {
            label: "Pengeluaran",
            data: expenseData,
            borderColor: "#f59e0b",
            backgroundColor: "rgba(245,158,11,0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: "#f59e0b",
            borderWidth: 3,
          },
          {
            label: "Profit",
            data: profitData,
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: "#10b981",
            borderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        aspectRatio: 2.5,
        plugins: {
          legend: {
            position: "top",
            labels: {
              font: { size: 14, weight: "600" },
              color: "#1e293b",
              padding: 16,
              usePointStyle: true,
              pointStyle: "circle",
            },
          },
          title: {
            display: true,
            text:
              mode === "hari"
                ? "Trend Harian"
                : mode === "bulan"
                ? "Trend Bulanan"
                : "Trend Tahunan",
            font: { size: 18, weight: "700" },
            color: "#1e293b",
            padding: { top: 10, bottom: 20 },
          },
          tooltip: {
            backgroundColor: "rgba(255,255,255,0.95)",
            titleColor: "#1e293b",
            bodyColor: "#475569",
            borderColor: "#cbd5e1",
            borderWidth: 1,
            padding: 12,
            boxPadding: 6,
            usePointStyle: true,
            callbacks: {
              label: function (context) {
                return (
                  context.dataset.label +
                  ": Rp " +
                  formatNumber(context.parsed.y)
                );
              },
            },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text:
                mode === "hari"
                  ? "Tanggal"
                  : mode === "minggu"
                  ? "Minggu"
                  : mode === "bulan"
                  ? "Bulan"
                  : "Tahun",
              font: { size: 14, weight: "600" },
              color: "#475569",
            },
            ticks: { font: { size: 12 }, color: "#64748b" },
            grid: { color: "rgba(0,0,0,0.05)", drawBorder: false },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Nominal (Rp)",
              font: { size: 14, weight: "600" },
              color: "#475569",
            },
            ticks: {
              font: { size: 12 },
              color: "#64748b",
              callback: function (value) {
                return "Rp " + formatNumber(value);
              },
            },
            grid: { color: "rgba(0,0,0,0.05)", drawBorder: false },
          },
        },
      },
    });

    renderStatCards(year, monthFrom, monthTo);
  }

  document.getElementById("stat-year").onchange = function () {
    let year = this.value;
    let monthFromSel = document.getElementById("stat-month-from");
    let monthToSel = document.getElementById("stat-month-to");
    let months = getMonthsForYear(year);

    const fromOptions =
      `<option value="">Awal Tahun</option>` +
      months
        .map((m) => `<option value="${m}">${getMonthName(m)}</option>`)
        .join("");
    const toOptions =
      `<option value="">Akhir Tahun</option>` +
      months
        .map((m) => `<option value="${m}">${getMonthName(m)}</option>`)
        .join("");

    monthFromSel.innerHTML = fromOptions;
    monthToSel.innerHTML = toOptions;

    if (months.length > 0) {
      monthToSel.value = months[0];
    }
    renderChart();
  };

  document.getElementById("stat-month-from").onchange = renderChart;
  document.getElementById("stat-month-to").onchange = renderChart;
  renderChart();
};

// === UTANG PIUTANG ===
if (utangPiutangBtn) {
  utangPiutangBtn.onclick = async function () {
    console.log("🔍 Loading Utang Piutang...");
    let invoices = await getAllInvoices();

    // DEBUG: Tampilkan 5 sample invoice mentah untuk melihat struktur data
    console.log("📦 Sample 5 invoices RAW dari Firebase:");
    invoices.slice(0, 5).forEach((inv, idx) => {
      console.log(`\nSample #${idx + 1}:`, {
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName,
        totalPrice: inv.totalPrice,
        paidAmount: inv.paidAmount,
        "paid-amount": inv["paid-amount"],
        amountPaid: inv.amountPaid,
        discount: inv.discount,
        unpaidAmount: inv.unpaidAmount,
        allKeys: Object.keys(inv),
      });
    });

    // UPDATE: Perbaiki semua invoice yang tidak memiliki unpaidAmount
    let needUpdate = false;
    invoices = invoices.map((inv) => {
      const hasUnpaidField =
        inv.hasOwnProperty("unpaidAmount") &&
        inv.unpaidAmount !== undefined &&
        inv.unpaidAmount !== null;
      if (!hasUnpaidField) {
        needUpdate = true;
        console.log(`⚠️ Invoice ${inv.invoiceNumber} tidak punya unpaidAmount`);
      }
      return inv;
    });

    invoices = invoices.map(normalizeInvoice);

    console.log("\n📊 Sample 5 invoices SETELAH normalize:");
    invoices.slice(0, 5).forEach((inv, idx) => {
      console.log(`\nNormalized #${idx + 1}:`, {
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName,
        totalPrice: inv.totalPrice,
        paidAmount: inv.paidAmount,
        discount: inv.discount,
        unpaidAmount: inv.unpaidAmount,
        calculation: `${inv.totalPrice} - ${inv.discount} - ${inv.paidAmount} = ${inv.unpaidAmount}`,
        shouldBeUnpaid: inv.totalPrice > 0 && inv.unpaidAmount > 0.01,
      });
    });

    // TAMBAHAN: Hitung berapa invoice yang punya total > 0 tapi unpaid = 0
    const potentialMissing = invoices.filter((inv) => {
      const total = inv.totalPrice || 0;
      const paid = inv.paidAmount || 0;
      const disc = inv.discount || 0;
      const unpaid = inv.unpaidAmount || 0;
      return total > 0 && unpaid === 0 && paid < total - disc;
    });

    if (potentialMissing.length > 0) {
      console.warn(
        `⚠️ PERINGATAN: Ada ${potentialMissing.length} invoice yang mungkin terlewat:`
      );
      potentialMissing.forEach((inv) => {
        console.warn(
          `  - ${inv.invoiceNumber}: Total=${formatNumber(
            inv.totalPrice
          )}, Paid=${formatNumber(inv.paidAmount)}, Discount=${formatNumber(
            inv.discount
          )}, Unpaid=${formatNumber(inv.unpaidAmount)}`
        );
      });
    }

    // Filter invoice yang masih ada sisa belum terbayar
    let utangInvoices = invoices.filter((inv) => {
      const total = inv.totalPrice || 0;
      const paid = inv.paidAmount || 0;
      const disc = inv.discount || 0;
      const unpaid = inv.unpaidAmount || 0;

      // PERBAIKAN: Kalkulasi ulang unpaidAmount untuk memastikan 100% akurat
      // Ini penting karena ada kemungkinan data di Firebase tidak sync
      const recalculatedUnpaid =
        total > 0 ? Math.max(total - disc - paid, 0) : 0;

      // Update unpaidAmount dengan nilai yang baru dikalkulasi
      inv.unpaidAmount = recalculatedUnpaid;

      // Invoice dianggap piutang jika:
      // 1. Total price > 0 (ada transaksi)
      // 2. DAN ada sisa yang belum terbayar setelah dikurangi diskon dan pembayaran
      // 3. Toleransi 0.01 untuk menghindari masalah floating point
      const hasTotalPrice = total > 0;
      const hasUnpaidBalance = recalculatedUnpaid > 0.01;

      const isUtang = hasTotalPrice && hasUnpaidBalance;

      if (isUtang) {
        console.log(
          `💰 PIUTANG: ${inv.invoiceNumber} | ${
            inv.customerName
          } | Total: ${formatNumber(total)} | Paid: ${formatNumber(
            paid
          )} | Discount: ${formatNumber(disc)} | Unpaid: ${formatNumber(
            recalculatedUnpaid
          )}`
        );
      }

      return isUtang;
    });

    console.log(
      `\n💰 HASIL FILTER: ${utangInvoices.length} dari ${invoices.length} invoices`
    );
    console.log("📋 Daftar lengkap invoice dengan piutang:");
    utangInvoices.forEach((inv, idx) => {
      console.log(
        `  ${idx + 1}. ${inv.invoiceNumber}: ${
          inv.customerName
        } | Total: ${formatNumber(inv.totalPrice)} | Paid: ${formatNumber(
          inv.paidAmount
        )} | Discount: ${formatNumber(inv.discount)} | Unpaid: ${formatNumber(
          inv.unpaidAmount
        )}`
      );
    });

    // Sort by tanggal nota terbaru
    utangInvoices.sort((a, b) => (b.invoiceDate > a.invoiceDate ? 1 : -1));

    // Ringkasan total piutang
    let totalUnpaid = utangInvoices.reduce(
      (sum, inv) => sum + (inv.unpaidAmount || 0),
      0
    );

    console.log("\n💵 RINGKASAN PIUTANG:");
    console.log(`  • Total Invoice: ${invoices.length}`);
    console.log(`  • Invoice dengan Piutang: ${utangInvoices.length}`);
    console.log(`  • Total Piutang: ${formatNumber(totalUnpaid)}`);
    console.log(
      `  • Persentase: ${
        invoices.length > 0
          ? Math.round((utangInvoices.length / invoices.length) * 100)
          : 0
      }% invoice masih ada piutang\n`
    );

    let html = `
        <style>
            .utang-piutang-table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 16px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                border-radius: 8px;
                overflow: hidden;
            }
            .utang-piutang-table thead {
                background: #475569;
                color: white;
            }
            .utang-piutang-table th {
                padding: 12px 16px;
                text-align: left;
                font-weight: 600;
                font-size: 0.9em;
                letter-spacing: 0.05em;
                text-transform: uppercase;
                border-bottom: 3px solid #f8f9fa;
            }
            .utang-piutang-table tbody tr {
                border-bottom: 1px solid #e9ecef;
                transition: all 0.2s ease;
            }
            .utang-piutang-table tbody tr:hover {
                background-color: #f8f9fa;
                transform: translateX(2px);
                box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            }
            .utang-piutang-table td {
                padding: 12px 16px;
                font-size: 0.9em;
                color: #495057;
            }
            .utang-piutang-table .text-right {
                text-align: right;
                font-family: 'Courier New', monospace;
            }
            .utang-piutang-table .unpaid-amount {
                color: #dc3545;
                font-weight: 700;
                font-size: 1.05em;
            }
            .utang-piutang-table .paid-amount {
                color: #28a745;
                font-weight: 600;
            }
            .utang-summary {
                background: #475569;
                color: white;
                padding: 16px 20px;
                border-radius: 8px;
                margin-bottom: 16px;
                box-shadow: 0 4px 12px rgba(71, 85, 105, 0.3);
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .utang-summary-label {
                font-size: 1.1em;
                font-weight: 600;
                letter-spacing: 0.05em;
            }
            .utang-summary-amount {
                font-size: 1.5em;
                font-weight: 700;
                font-family: 'Courier New', monospace;
            }
            .btn-pay {
                background: #28a745;
                color: white;
                border: none;
                padding: 6px 14px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                font-size: 0.85em;
                transition: all 0.2s ease;
                box-shadow: 0 2px 4px rgba(40, 167, 69, 0.3);
            }
            .btn-pay:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 8px rgba(40, 167, 69, 0.4);
            }
            .btn-view {
                background: #6c757d;
                color: white;
                border: none;
                padding: 6px 14px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                font-size: 0.85em;
                margin-left: 6px;
                transition: all 0.2s ease;
                box-shadow: 0 2px 4px rgba(108, 117, 125, 0.3);
            }
            .btn-view:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 8px rgba(108, 117, 125, 0.4);
            }
            .utang-footer {
                margin-top: 16px;
                padding: 12px 16px;
                background: #f8f9fa;
                border-radius: 6px;
                color: #6c757d;
                font-size: 0.9em;
                border-left: 4px solid #667eea;
            }

            .utang-searchbar {
              display: flex;
              gap: 10px;
              align-items: center;
              margin: 0 0 10px 0;
            }
            #utang-search-input {
              flex: 1;
              padding: 10px 12px;
              border-radius: 8px;
              border: 1px solid #cbd5e1;
              outline: none;
              font-size: 0.95em;
            }
            #utang-search-input:focus {
              border-color: #475569;
              box-shadow: 0 0 0 3px rgba(71, 85, 105, 0.15);
            }
            #utang-search-clear {
              background: #475569;
              color: #fff;
              border: none;
              padding: 10px 14px;
              border-radius: 8px;
              cursor: pointer;
              font-weight: 600;
              font-size: 0.9em;
              white-space: nowrap;
            }
            #utang-search-clear:hover {
              opacity: 0.92;
            }
            #utang-search-meta {
              margin: 2px 0 0 0;
              color: #6c757d;
              font-size: 0.85em;
            }
            @media (max-width: 650px) {
              .utang-searchbar {
                flex-direction: column;
                align-items: stretch;
              }
              #utang-search-clear {
                width: 100%;
              }
            }
        </style>
        
        <!-- Modern Header -->
        <div class="modern-page-header" style="margin: -20px -20px 24px -20px;">
          <div class="header-left">
            <div class="header-icon" style="background: linear-gradient(135deg, #ef4444, #dc2626);">
              <img src="assets/images/money.gif" alt="Utang Piutang" style="width: 28px; height: 28px;">
            </div>
            <div class="header-info">
              <h2>Utang Piutang</h2>
              <p class="header-subtitle">${utangInvoices.length} nota belum lunas • Total: ${formatNumber(totalUnpaid)}</p>
            </div>
          </div>
        </div>
        
        <div style="margin-bottom: 12px; padding: 10px 16px; background: #e3f2fd; border-left: 4px solid #2196f3; border-radius: 4px; color: #1565c0; font-size: 0.9em;">
            📊 <strong>Ringkasan:</strong> ${
              utangInvoices.length
            } nota belum lunas dari ${invoices.length} total nota
        </div>

        <div class="utang-searchbar">
          <input id="utang-search-input" type="text" placeholder="Cari: nomor nota, pelanggan, pesanan, tanggal, dateline" autocomplete="off" />
          <button type="button" id="utang-search-clear">Hapus</button>
        </div>
        <div id="utang-search-meta"></div>
        
        <table class="utang-piutang-table">
            <thead>
                <tr>
                    <th>Tanggal Nota</th>
                    <th>Nomor Nota</th>
                    <th>Pelanggan</th>
                    <th>Pesanan</th>
                    <th class="text-right">Total</th>
                    <th class="text-right">Terbayar</th>
                    <th class="text-right">Belum Terbayar</th>
                    <th>Dateline</th>
                    <th style="text-align:center;">Aksi</th>
                </tr>
            </thead>
            <tbody id="utang-piutang-tbody"></tbody>
        </table>
        
        <div class="utang-footer">
            💡 <strong>Informasi:</strong> Hanya menampilkan nota yang belum lunas. Klik tombol "Bayar" untuk mencatat pembayaran tambahan atau cicilan.
        </div>
    `;
    showModal("", html);

    const allUtangInvoices = utangInvoices.slice();
    const utangTbody = document.getElementById("utang-piutang-tbody");
    const utangSearchInput = document.getElementById("utang-search-input");
    const utangSearchClear = document.getElementById("utang-search-clear");
    const utangSearchMeta = document.getElementById("utang-search-meta");

    function renderUtangRows(list) {
      if (!utangTbody) return;
      if (!Array.isArray(list) || list.length === 0) {
        utangTbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:40px; color:#6c757d;">
            <div style="font-size:3em; margin-bottom:16px;">📋</div>
            <div style="font-size:1.2em; font-weight:600; margin-bottom:8px;">Tidak Ada Piutang</div>
            <div style="font-size:0.9em;">Tidak ada hasil yang cocok dengan pencarian, atau semua nota sudah lunas.</div>
          </td></tr>`;
      } else {
        utangTbody.innerHTML = list
          .map(
            (inv) => `
              <tr>
                  <td>${inv.invoiceDate || "-"}</td>
                  <td><strong>${inv.invoiceNumber || "-"}</strong></td>
                  <td>${inv.customerName || "-"}</td>
                  <td>${inv.orderName || "-"}</td>
                  <td class="text-right">${formatNumber(inv.totalPrice)}</td>
                  <td class="text-right paid-amount">${formatNumber(
                    inv.paidAmount
                  )}</td>
                  <td class="text-right unpaid-amount">${formatNumber(
                    inv.unpaidAmount
                  )}</td>
                  <td>${inv.dateline || "-"}</td>
                  <td style="text-align:center;">
                      <button class="pay-utang-btn btn-pay" data-no="${
                        inv.invoiceNumber || ""
                      }">💰 Bayar</button>
                      <button class="view-invoice-btn btn-view" data-no="${
                        inv.invoiceNumber || ""
                      }">👁️ Lihat</button>
                  </td>
              </tr>
            `
          )
          .join("");
      }

      if (utangSearchMeta) {
        const shown = Array.isArray(list) ? list.length : 0;
        const sumUnpaid = Array.isArray(list)
          ? list.reduce((sum, inv) => sum + (Number(inv.unpaidAmount) || 0), 0)
          : 0;
        const sumPaid = Array.isArray(list)
          ? list.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0)
          : 0;
        const sumTotal = Array.isArray(list)
          ? list.reduce((sum, inv) => sum + (Number(inv.totalPrice) || 0), 0)
          : 0;

        utangSearchMeta.textContent = `Menampilkan ${shown} dari ${allUtangInvoices.length} nota • Total: ${formatNumber(
          sumTotal
        )} • Terbayar: ${formatNumber(sumPaid)} • Piutang: ${formatNumber(
          sumUnpaid
        )}`;
      }
    }

    function applyUtangFilter() {
      const q = (utangSearchInput?.value || "").trim().toLowerCase();
      if (!q) {
        renderUtangRows(allUtangInvoices);
        return;
      }
      const filtered = allUtangInvoices.filter((inv) => {
        const haystack = [
          inv.invoiceNumber,
          inv.customerName,
          inv.orderName,
          inv.invoiceDate,
          inv.dateline,
        ]
          .map((v) => (v ?? "").toString().toLowerCase())
          .join(" | ");
        return haystack.includes(q);
      });
      renderUtangRows(filtered);
    }

    renderUtangRows(allUtangInvoices);
    if (utangSearchInput) utangSearchInput.addEventListener("input", applyUtangFilter);
    if (utangSearchClear) {
      utangSearchClear.onclick = function () {
        if (utangSearchInput) {
          utangSearchInput.value = "";
          utangSearchInput.focus();
        }
        applyUtangFilter();
      };
    }

    // Delegated events so buttons still work after filtering/re-render
    const modalBodyEl = document.getElementById("modal-body");
    if (modalBodyEl) {
      if (modalBodyEl.__utangPiutangClickHandler) {
        modalBodyEl.removeEventListener("click", modalBodyEl.__utangPiutangClickHandler);
      }
      modalBodyEl.__utangPiutangClickHandler = async function (e) {
        const payBtn = e.target.closest(".pay-utang-btn");
        const viewBtn = e.target.closest(".view-invoice-btn");
        if (!payBtn && !viewBtn) return;

        const invoiceNumber = (payBtn || viewBtn).dataset.no;
        if (!invoiceNumber) return;

        if (payBtn) {
          const inv = await getInvoiceByNumber(invoiceNumber);
          if (!inv) return alert("Invoice tidak ditemukan!");

          let unpaid = normalizeNumber(inv.unpaidAmount);
          let paid = normalizeNumber(inv.paidAmount);
          let total = normalizeNumber(inv.totalPrice);
          let html = `
                  <h3>Pembayaran Nota: ${inv.invoiceNumber}</h3>
                  <div><b>Pelanggan:</b> ${inv.customerName || "-"}</div>
                  <div><b>Pesanan:</b> ${inv.orderName || "-"}</div>
                  <div><b>Total:</b> ${formatNumber(total)}</div>
                  <div><b>Terbayar:</b> ${formatNumber(paid)}</div>
                  <div><b>Belum Terbayar:</b> <span style="color:slategray;">${formatNumber(
                    unpaid
                  )}</span></div>
                  <form id="pay-utang-form" style="margin-top:10px;">
                      <label>Nominal Pembayaran:</label>
                      <input type="number" id="pay-utang-amount" min="1" max="${unpaid}" value="${unpaid}" required style="width:120px;">
                      <button type="submit" style="margin-left:8px;">Bayar</button>
                  </form>
              `;
          showModal("Pembayaran Piutang", html, true);

          document.getElementById("pay-utang-form").onsubmit = async function (
            ev
          ) {
            ev.preventDefault();
            let payAmount =
              Number(document.getElementById("pay-utang-amount").value) || 0;
            if (payAmount <= 0 || payAmount > unpaid) {
              alert("Nominal pembayaran tidak valid!");
              return;
            }

            const discount = Number(inv.discount) || 0;
            let newPaid = paid + payAmount;

            let newUnpaid = Math.max(total - discount - newPaid, 0);
            newUnpaid = Math.round(newUnpaid * 100) / 100;

            let newChange = Math.max(newPaid + discount - total, 0);

            let updated = {
              ...inv,
              paidAmount: newPaid,
              unpaidAmount: newUnpaid,
              changeAmount: newChange,
            };
            updated.originalInvoiceNumber = inv.invoiceNumber;
            await saveInvoiceToFirebase(updated, true, {
              redirectToBookkeeping: false,
              showBookkeepingLoading: false,
            });
            alert("Pembayaran berhasil dicatat.");
            closeModalFunc();
            utangPiutangBtn.onclick();
          };

          return;
        }

        if (viewBtn) {
          const inv = await getInvoiceByNumber(invoiceNumber);
          if (inv) {
            showModal("Lihat Invoice", renderInvoiceView(inv), true);
          }
        }
      };
      modalBodyEl.addEventListener("click", modalBodyEl.__utangPiutangClickHandler);
    }
  };
} else {
  console.error("Utang Piutang button not found!");
}

const searchBar = document.getElementById("search-bar");
const searchResults = document.getElementById("search-results");
const searchClear = document.getElementById("search-clear");

// Show/hide clear button
searchBar.addEventListener("input", function () {
  if (this.value.trim()) {
    searchClear.style.display = "flex";
  } else {
    searchClear.style.display = "none";
  }
});

// Clear search
if (searchClear) {
  searchClear.addEventListener("click", function () {
    searchBar.value = "";
    searchResults.style.display = "none";
    searchResults.innerHTML = "";
    searchClear.style.display = "none";
    searchBar.focus();
  });
}

function highlightKeyword(text, keyword) {
  if (!keyword) return text;
  const words = keyword.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return text;
  let result = text;
  words.forEach((word) => {
    if (!word) return;
    const re = new RegExp(
      `(${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    result = result.replace(
      re,
      "<mark style='background:#fef08a;padding:2px 4px;border-radius:3px;font-weight:600;'>$1</mark>"
    );
  });
  return result;
}

function allWordsIn(str, qWords) {
  str = (str || "").toLowerCase();
  return qWords.every((word) => str.includes(word));
}

function anyFieldAllWords(fields, qWords) {
  return fields.some((f) => allWordsIn(f, qWords));
}

// Additional matching function for flexible search
function flexibleMatch(fields, query) {
  const queryLower = query.toLowerCase();
  // Check if any field contains the entire query as substring
  return fields.some((field) => {
    const fieldLower = (field || "").toLowerCase();
    return fieldLower.includes(queryLower);
  });
}

// Instant search without debounce (original method)
searchBar.addEventListener("input", async function () {
  const q = this.value.trim();
  if (!q) {
    searchResults.style.display = "none";
    searchResults.innerHTML = "";
    return;
  }

  const qLower = q.toLowerCase();

  // Fetch ALL invoices and expenses from IndexedDB
  let invoices = await getAllInvoices();
  let expenses = await getAllExpenses();
  let invoiceResults = [];
  let expenseResults = [];

  console.log("🔍 Search initiated:", {
    query: q,
    queryLower: qLower,
    invoicesCount: invoices.length,
    expensesCount: expenses.length,
  });

  const qWords = qLower.split(/\s+/).filter(Boolean);
  console.log("🔍 Search words:", qWords);

  // INVOICE SEARCH
  invoices.forEach((inv, index) => {
    // Skip if invoice is null or undefined
    if (!inv || typeof inv !== "object") {
      console.warn(`⚠️ Invalid invoice at index ${index}:`, inv);
      return;
    }

    // Cek semua field yang relevan dengan penanganan yang lebih robust
    const fields = [
      String(inv.customerName || ""),
      String(inv.orderName || ""),
      String(inv.invoiceNumber || ""),
      String(inv.invoiceDate || ""),
      String(inv.dateline || ""),
      String(inv.orderCategory || ""),
      String(inv.paymentStatus || ""),
      String(inv.orderStatus || ""),
    ];

    // Convert fields to lowercase for searching
    const fieldsLower = fields.map((f) => String(f).toLowerCase());

    // Strategy 1: Word-by-word match (original)
    let foundInMain = anyFieldAllWords(fieldsLower, qWords);

    // Strategy 2: Flexible substring match (for invoice numbers with dashes)
    if (!foundInMain) {
      foundInMain = flexibleMatch(fieldsLower, qLower);
    }

    // Strategy 3: Direct invoice number match
    if (!foundInMain) {
      const invNumber = String(inv.invoiceNumber || "").toLowerCase();
      foundInMain = invNumber.includes(qLower);
    }

    // Cari item yang cocok dengan penanganan array yang lebih aman
    let matchedItems = [];
    if (inv.items && Array.isArray(inv.items)) {
      inv.items.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const itemFields = [
          String(item.name || ""),
          String(item.size || ""),
          String(item.unit || ""),
          String(item.qty || ""),
          String(item.price || ""),
          String(item.category || ""),
        ];
        const itemFieldsLower = itemFields.map((f) => f.toLowerCase());

        // Try word match first, then flexible match
        if (
          anyFieldAllWords(itemFieldsLower, qWords) ||
          flexibleMatch(itemFieldsLower, qLower)
        ) {
          matchedItems.push(item);
        }
      });
    }

    if (foundInMain || matchedItems.length > 0) {
      // Format tanggal untuk sorting yang akurat
      const dateForSort = inv.invoiceDate || "0000-00-00";
      const timestamp = new Date(dateForSort).getTime() || 0;

      console.log(
        `✅ Invoice match: ${inv.invoiceNumber} - ${inv.customerName} (${inv.invoiceDate})`
      );

      // Tampilkan info invoice utama dengan detail lebih lengkap
      let invInfo = `
        <div style="font-size:0.95em;line-height:1.5;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span style="background:#dbeafe;color:#1e40af;padding:4px 10px;border-radius:6px;font-weight:600;font-size:0.85em;">NOTA PEMASUKAN</span>
            <b style="color:#334155;">${highlightKeyword(
              inv.invoiceNumber || "-",
              q
            )}</b>
          </div>
          <div style="color:#64748b;font-size:0.9em;">
            <b>Pelanggan:</b> ${highlightKeyword(inv.customerName || "-", q)} | 
            <b>Kategori:</b> ${highlightKeyword(
              inv.orderCategory || "-",
              q
            )}<br>
            <b>Pesanan:</b> ${highlightKeyword(inv.orderName || "-", q)} | 
            <b>Tanggal:</b> ${highlightKeyword(inv.invoiceDate || "-", q)}
          </div>
        </div>
      `;
      invoiceResults.push({
        type: "invoice",
        label: invInfo,
        ref: inv.invoiceNumber,
        date: inv.invoiceDate || "",
        timestamp: timestamp,
      });
    }
  });

  // EXPENSE SEARCH
  expenses.forEach((exp, index) => {
    // Skip if expense is null or undefined
    if (!exp || typeof exp !== "object") {
      console.warn(`⚠️ Invalid expense at index ${index}:`, exp);
      return;
    }

    // Cek semua field yang relevan dengan penanganan yang lebih robust
    const fields = [
      String(exp.supplier || ""),
      String(exp.type || ""),
      String(exp.date || ""),
      String(exp.notes || ""),
    ];
    const fieldsLower = fields.map((f) => f.toLowerCase());

    // Try word match first, then flexible match
    let foundInMain = anyFieldAllWords(fieldsLower, qWords);
    if (!foundInMain) {
      foundInMain = flexibleMatch(fieldsLower, qLower);
    }

    // Cari item yang cocok dengan penanganan array yang lebih aman
    let matchedItems = [];
    if (exp.items && Array.isArray(exp.items)) {
      exp.items.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const itemFields = [
          String(item.name || ""),
          String(item.unit || ""),
          String(item.qty || ""),
          String(item.price || ""),
        ];
        const itemFieldsLower = itemFields.map((f) => f.toLowerCase());

        // Try word match first, then flexible match
        if (
          anyFieldAllWords(itemFieldsLower, qWords) ||
          flexibleMatch(itemFieldsLower, qLower)
        ) {
          matchedItems.push(item);
        }
      });
    }

    if (foundInMain || matchedItems.length > 0) {
      // Format tanggal untuk sorting yang akurat
      const dateForSort = exp.date || "0000-00-00";
      const timestamp = new Date(dateForSort).getTime() || 0;

      // Tampilkan info expense utama dengan detail lebih lengkap
      let expInfo = `
        <div style="font-size:0.95em;line-height:1.5;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span style="background:#fee2e2;color:#991b1b;padding:4px 10px;border-radius:6px;font-weight:600;font-size:0.85em;">NOTA PENGELUARAN</span>
            <b style="color:#334155;">${highlightKeyword(
              exp.date || "-",
              q
            )}</b>
          </div>
          <div style="color:#64748b;font-size:0.9em;">
            <b>Jenis:</b> ${highlightKeyword(exp.type || "-", q)} | 
            <b>Supplier:</b> ${highlightKeyword(exp.supplier || "-", q)}
          </div>
        </div>
      `;
      expenseResults.push({
        type: "expense",
        label: expInfo,
        ref: exp.date + "|" + exp.supplier + "|" + exp.type,
        date: exp.date || "",
        timestamp: timestamp,
      });
    }
  });

  // Urutkan setiap kategori: yang terbaru (tanggal lebih besar) di atas
  invoiceResults.sort((a, b) => {
    if (a.timestamp === b.timestamp) {
      return b.date.localeCompare(a.date);
    }
    return b.timestamp - a.timestamp;
  });

  expenseResults.sort((a, b) => {
    if (a.timestamp === b.timestamp) {
      return b.date.localeCompare(a.date);
    }
    return b.timestamp - a.timestamp;
  });

  // Cek apakah ada hasil
  const totalResults = invoiceResults.length + expenseResults.length;

  console.log(
    `📊 Search results: ${invoiceResults.length} invoices, ${expenseResults.length} expenses (Total: ${totalResults})`
  );

  if (totalResults === 0) {
    console.warn("⚠️ No results found for query:", q);
    searchResults.innerHTML =
      '<div style="padding:20px;text-align:center;color:#94a3b8;"><span style="font-size:2em;">🔍/span><br><span style="font-size:0.95em;">Tidak ada hasil ditemukan</span></div>';
    searchResults.style.display = "block";
    return;
  }

  // Tampilkan hasil dengan pemisahan kategori yang jelas
  let htmlOutput = "";

  // Bagian Invoice (Pemasukan)
  if (invoiceResults.length > 0) {
    htmlOutput += `
      <div style="background:#f8fafc;padding:10px 16px;border-bottom:2px solid #dbeafe;font-weight:600;color:#1e40af;font-size:0.9em;position:sticky;top:0;z-index:1;">
        📝 NOTA PEMASUKAN (${invoiceResults.length})
      </div>`;
    htmlOutput += invoiceResults
      .map(
        (r) =>
          `<div class="search-result-item" data-type="${r.type}" data-ref="${r.ref}" 
            style="padding:14px 16px;cursor:pointer;border-bottom:1px solid #f1f5f9;background:#fff;transition:background 0.2s ease;">
            ${r.label}
          </div>`
      )
      .join("");
  }

  // Bagian Expense (Pengeluaran)
  if (expenseResults.length > 0) {
    htmlOutput += `
      <div style="background:#f8fafc;padding:10px 16px;border-bottom:2px solid #fee2e2;font-weight:600;color:#991b1b;font-size:0.9em;margin-top:${
        invoiceResults.length > 0 ? "8px" : "0"
      };position:sticky;top:0;z-index:1;">
        💰 NOTA PENGELUARAN (${expenseResults.length})
      </div>`;
    htmlOutput += expenseResults
      .map(
        (r) =>
          `<div class="search-result-item" data-type="${r.type}" data-ref="${r.ref}" 
            style="padding:14px 16px;cursor:pointer;border-bottom:1px solid #f1f5f9;background:#fff;transition:background 0.2s ease;">
            ${r.label}
          </div>`
      )
      .join("");
  }

  searchResults.innerHTML = htmlOutput;
  searchResults.style.display = "block";

  // Scroll ke atas untuk memastikan hasil pertama terlihat
  searchResults.scrollTop = 0;
});

searchResults.addEventListener("click", async function (e) {
  const item = e.target.closest(".search-result-item");
  if (!item) return;
  const type = item.dataset.type;
  const ref = item.dataset.ref;
  searchResults.style.display = "none";
  searchBar.value = "";
  if (type === "invoice") {
    const inv = await getInvoiceByNumber(ref);
    if (inv) {
      // Navigate to nota page
      const homePage = document.getElementById("home-page");
      const searchBarContainer = document.getElementById(
        "search-bar-container"
      );
      const invoiceMainContent = document.querySelector(
        ".invoice-main-content"
      );
      const backHomeBtn = document.getElementById("back-home-btn");
      const productionContainer = document.getElementById(
        "production-container"
      );
      const shoppingListContainer = document.getElementById(
        "shopping-list-container"
      );

      // Hide home page and show invoice page
      if (homePage) homePage.style.display = "none";
      if (searchBarContainer) searchBarContainer.style.display = "flex";
      if (invoiceMainContent) invoiceMainContent.style.display = "block";
      if (backHomeBtn) backHomeBtn.style.display = "block";
      if (productionContainer) productionContainer.style.display = "none";
      if (shoppingListContainer) shoppingListContainer.style.display = "none";

      // Close any open modals
      const modal = document.getElementById("modal");
      if (modal && modal.style.display === "flex") {
        modal.style.display = "none";
      }

      // Wait a moment for the page to load, then fill and highlight
      setTimeout(() => {
        fillInvoiceData(inv);
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Highlight the invoice form to show it's been loaded
        const container = document.querySelector(".invoice-container");
        if (container) {
          container.style.boxShadow = "0 0 0 4px #667eea";
          container.style.transition = "box-shadow 0.3s ease";
          setTimeout(() => {
            container.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.1)";
          }, 1500);
        }

        // Show success message
        const customerNameEl = document.getElementById("customer-name");
        if (customerNameEl) {
          modernAlert(
            `Data nota ${inv.invoiceNumber} berhasil dimuat untuk diedit`,
            "Siap Edit",
            "success"
          );
        }
      }, 150);
    }
  } else if (type === "expense") {
    showExpenseForm();
    setTimeout(async () => {
      let expenses = await getAllExpenses();
      const [date, supplier, typeVal] = ref.split("|");
      const exp = expenses.find(
        (e) => e.date === date && e.supplier === supplier && e.type === typeVal
      );
      if (exp) {
        document.getElementById("expense-date").value = exp.date;
        document.getElementById("expense-supplier").value = exp.supplier;
        const expenseType = document.getElementById("expense-type");
        const expenseTypeManual = document.getElementById(
          "expense-type-manual"
        );
        let found = false;
        for (let i = 0; i < expenseType.options.length; i++) {
          if (expenseType.options[i].value === exp.type) {
            expenseType.selectedIndex = i;
            found = true;
            break;
          }
        }
        if (!found) {
          expenseType.value = "Lain-lain";
          expenseTypeManual.style.display = "inline-block";
          expenseTypeManual.value = exp.type;
        } else {
          expenseTypeManual.style.display = "none";
          expenseTypeManual.value = "";
        }
        const expenseItemsBody = document.getElementById("expense-items-body");
        expenseItemsBody.innerHTML = "";
        (exp.items || []).forEach((item) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
                  <td><input type="text" class="expense-item-name" value="${
                    item.name || ""
                  }" required></td>
                  <td><input type="number" class="expense-item-qty" value="${
                    item.qty || 1
                  }" min="0" step="any" required style="width:60px;"></td>
                  <td>
                    <select class="expense-item-unit" style="width:70px;">
                      ${satuanList
                        .map(
                          (s) =>
                            `<option value="${s}"${
                              item.unit === s ? " selected" : ""
                            }>${s}</option>`
                        )
                        .join("")}
                    </select>
                  </td>
                  <td><input type="number" class="expense-item-price" value="${
                    item.price || 0
                  }" min="0" step="any" required style="width:90px;"></td>
                  <td><input type="number" class="expense-item-discount" value="${
                    item.discount || 0
                  }" min="0" step="any" style="width:70px;" title="Diskon per barang"></td>
                  <td class="expense-item-total">0</td>
                  <td>
                    <button type="button" class="remove-expense-item" title="Hapus" style="background:none;border:none;cursor:pointer;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 20 20" fill="none">
                      <rect x="5" y="8" width="10" height="8" rx="2" fill="slategray"/>
                      <rect x="8" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
                      <rect x="10.5" y="10" width="1.5" height="5" rx="0.7" fill="#fff"/>
                      <rect x="3" y="6" width="14" height="2" rx="1" fill="slategray"/>
                      <rect x="7" y="3" width="6" height="2" rx="1" fill="slategray"/>
                    </svg>
                    </button>
                  </td>
                `;
          expenseItemsBody.appendChild(tr);
          tr.querySelectorAll("input, select").forEach((input) => {
            input.addEventListener("input", () => {
              let total = 0;
              expenseItemsBody.querySelectorAll("tr").forEach((tr2) => {
                const qty =
                  Number(tr2.querySelector(".expense-item-qty").value) || 0;
                const price =
                  Number(tr2.querySelector(".expense-item-price").value) || 0;
                const discount =
                  Number(tr2.querySelector(".expense-item-discount")?.value) ||
                  0;
                const subtotal = Math.max(qty * price - discount, 0);
                tr2.querySelector(".expense-item-total").textContent =
                  formatNumber(subtotal);
                total += subtotal;
              });
              document.getElementById("expense-amount").value = total;
            });
          });
          tr.querySelector(".remove-expense-item").onclick = () => {
            tr.remove();
            let total = 0;
            expenseItemsBody.querySelectorAll("tr").forEach((tr2) => {
              const qty =
                Number(tr2.querySelector(".expense-item-qty").value) || 0;
              const price =
                Number(tr2.querySelector(".expense-item-price").value) || 0;
              const discount =
                Number(tr2.querySelector(".expense-item-discount")?.value) || 0;
              const subtotal = Math.max(qty * price - discount, 0);
              tr2.querySelector(".expense-item-total").textContent =
                formatNumber(subtotal);
              total += subtotal;
            });
            document.getElementById("expense-amount").value = total;
          };
        });
        let total = 0;
        expenseItemsBody.querySelectorAll("tr").forEach((tr2) => {
          const qty = Number(tr2.querySelector(".expense-item-qty").value) || 0;
          const price =
            Number(tr2.querySelector(".expense-item-price").value) || 0;
          const discount =
            Number(tr2.querySelector(".expense-item-discount")?.value) || 0;
          const subtotal = Math.max(qty * price - discount, 0);
          tr2.querySelector(".expense-item-total").textContent =
            formatNumber(subtotal);
          total += subtotal;
        });
        document.getElementById("expense-amount").value = total;
        const modal = document.getElementById("modal");
        if (modal) {
          modal.querySelector(".modal-content").style.boxShadow =
            "0 0 0 4px slategray";
          setTimeout(() => {
            modal.querySelector(".modal-content").style.boxShadow = "";
          }, 1200);
        }
      }
    }, 200);
  }
});

document.addEventListener("click", function (e) {
  if (!searchResults.contains(e.target) && e.target !== searchBar) {
    searchResults.style.display = "none";
  }
});

// Modal functions
function showModal(title, html, showCloseBtn = false) {
  modalBody.innerHTML = `<h2>${title}</h2>` + html;
  modal.style.display = "flex";
  
  // Only show close button if explicitly requested
  const closeModalBtn = document.getElementById("close-modal");
  if (closeModalBtn) closeModalBtn.style.display = showCloseBtn ? "block" : "none";
}
function closeModalFunc() {
  modal.style.display = "none";
  
  // Check if invoice edit page is currently visible - if so, just close modal without going home
  const invoiceMainContent = document.querySelector(".invoice-main-content");
  if (invoiceMainContent && invoiceMainContent.style.display !== "none" && invoiceMainContent.offsetParent !== null) {
    // Invoice edit page is active, just close the modal (preview) and stay on edit page
    return;
  }
  
  // Return to home page when modal is closed (only if not in edit mode)
  const homePage = document.getElementById("home-page");
  const searchBarContainer = document.getElementById("search-bar-container");
  const backHomeBtn = document.getElementById("back-home-btn");

  if (homePage) homePage.style.display = "flex";
  if (searchBarContainer) searchBarContainer.style.display = "flex";
  if (invoiceMainContent) invoiceMainContent.style.display = "none";
  if (backHomeBtn) backHomeBtn.style.display = "block";

  // Show refresh button on home page
  const refreshBtn = document.getElementById("home-btn");
  if (refreshBtn) refreshBtn.style.display = "flex";
}
closeModal.onclick = closeModalFunc;
window.onclick = function (event) {
  if (event.target == modal) closeModalFunc();
};

// === Autocomplete Nama Barang ===
const ITEM_NAME_KEY = "item_names_history";

async function getItemNameHistory() {
  try {
    const snap = await db.ref("itemNamesHistory").once("value");
    const val = snap.val();
    return val ? Object.values(val) : [];
  } catch (e) {
    console.error("Error loading item names history:", e);
    return [];
  }
}

async function saveItemNameToHistory(name) {
  if (!name) return;
  try {
    const names = await getItemNameHistory();
    if (!names.includes(name)) {
      names.push(name);
      // Convert array to object for Firebase
      const namesObj = {};
      names.forEach((n, idx) => {
        namesObj[idx] = n;
      });
      await db.ref("itemNamesHistory").set(namesObj);
    }
  } catch (e) {
    console.error("Error saving item name to history:", e);
  }
}

function createAutocompleteDropdown(input, suggestions) {
  let old = input.parentElement.querySelector(".autocomplete-dropdown");
  if (old) old.remove();
  if (!suggestions.length) return;
  const dropdown = document.createElement("div");
  dropdown.className = "autocomplete-dropdown";
  input.parentElement.style.position = "relative";
  suggestions.forEach((name, idx) => {
    const item = document.createElement("div");
    item.textContent = name;
    item.tabIndex = 0;
    item.onmousedown = (e) => {
      e.preventDefault();
      input.value = name;
      input.dispatchEvent(new Event("input"));
      dropdown.remove();
    };
    dropdown.appendChild(item);
  });
  input.parentElement.appendChild(dropdown);

  let activeIdx = -1;
  input.onkeydown = function (e) {
    const items = dropdown.querySelectorAll("div");
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      activeIdx = (activeIdx + 1) % items.length;
      items.forEach((el, i) => el.classList.toggle("active", i === activeIdx));
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      activeIdx = (activeIdx - 1 + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle("active", i === activeIdx));
      e.preventDefault();
    } else if (e.key === "Enter") {
      if (activeIdx >= 0 && items[activeIdx]) {
        items[activeIdx].dispatchEvent(new MouseEvent("mousedown"));
        dropdown.remove();
        e.preventDefault();
      }
    }
  };
  input.onblur = function () {
    setTimeout(() => {
      if (dropdown) dropdown.remove();
    }, 120);
  };
}

function enableItemNameAutocomplete(tr) {
  const input = tr.querySelector(".item-name");
  if (!input) return;
  input.addEventListener("input", async function () {
    const val = input.value.trim().toLowerCase();
    if (!val) {
      createAutocompleteDropdown(input, []);
      return;
    }
    const names = (await getItemNameHistory()).filter((n) =>
      n.toLowerCase().includes(val)
    );
    if (names.length === 1 && names[0].toLowerCase() === val) {
      createAutocompleteDropdown(input, []);
      return;
    }
    createAutocompleteDropdown(input, names.slice(0, 15));
  });
  input.addEventListener("blur", function () {
    saveItemNameToHistory(input.value.trim());
  });
}

(function addAutocompleteStyle() {
  if (document.getElementById("autocomplete-style")) return;
  const style = document.createElement("style");
  style.id = "autocomplete-style";
  style.innerHTML = `
    .autocomplete-dropdown div:hover {
        background: #f3f3f3;
    }
    `;
  document.head.appendChild(style);
})();

// Otomatis sinkronisasi invoice dari Firebase saat halaman diload
document.addEventListener("DOMContentLoaded", function () {
  if (typeof syncInvoicesFromFirebase === "function") {
    syncInvoicesFromFirebase();
  }
});

// === PANEL REKAP ITEM & PENGELUARAN ===
const rekapBtn = document.getElementById("rekap-btn");

if (rekapBtn) {
  rekapBtn.onclick = async function () {
    // Ambil semua invoice & expense untuk filter bulan/tahun
    let invoices = (await getAllInvoices()).map(normalizeInvoice);
    let expenses = (await getAllExpenses()).map(normalizeExpense);

    // Ambil daftar bulan-tahun unik dari invoice & expense
    let allMonths = Array.from(
      new Set(
        [
          ...invoices.map((inv) => (inv.invoiceDate || "").slice(0, 7)),
          ...expenses.map((exp) => (exp.date || "").slice(0, 7)),
        ].filter(Boolean)
      )
    )
      .sort()
      .reverse();

    // Modal: tab Penjualan & Pengeluaran
    let html = `
      <div style="margin-bottom:16px;">
        <button id="rekap-tab-penjualan" class="rekap-tab-btn" style="padding:6px 18px;border-radius:0.2px 0.2pxpx 0 0;border:0.2px solid slategray;background:slategray;color:#fff;font-weight:bold;">Penjualan</button>
        <button id="rekap-tab-pengeluaran" class="rekap-tab-btn" style="padding:6px 18px;border-radius:0.2px 0.2pxpx 0 0;border:0.2px solid slategray;background:slategray;color:#fff;font-weight:bold;margin-left:2px;">Pengeluaran</button>
      </div>
      <div id="rekap-panel-penjualan">
        <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <label for="rekap-item-keyword"><b>Kata Kunci:</b></label>
          <input type="text" id="rekap-item-keyword" style="width:180px;" placeholder="Contoh: Kaos Hitam">
          <label for="rekap-item-type" style="margin-left:12px;"><b>Cari Berdasarkan:</b></label>
          <select id="rekap-item-type" style="width:140px;">
            <option value="item">Nama Item</option>
            <option value="customer">Nama Pelanggan</option>
            <option value="order">Nama Pesanan</option>
          </select>
          <label for="rekap-item-month" style="margin-left:12px;"><b>Bulan:</b></label>
          <select id="rekap-item-month" style="width:120px;">
            <option value="">Semua</option>
            ${allMonths
              .map(
                (m) =>
                  `<option value="${m}">${m.replace(
                    /(\d{4})-(\d{2})/,
                    "$2-$1"
                  )}</option>`
              )
              .join("")}
          </select>
          <button id="rekap-item-search" style="margin-left:8px;">Cari</button>
        </div>
        <div id="rekap-item-result" style="margin-top:18px;"></div>
      </div>
      <div id="rekap-panel-pengeluaran" style="display:none;">
        <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <label for="rekap-expense-keyword"><b>Kata Kunci:</b></label>
          <input type="text" id="rekap-expense-keyword" style="width:180px;" placeholder="Contoh: Kain Hitam">
          <label for="rekap-expense-type" style="margin-left:12px;"><b>Cari Berdasarkan:</b></label>
          <select id="rekap-expense-type" style="width:170px;">
            <option value="jenis">Jenis Pengeluaran</option>
            <option value="supplier">Nama Supplier</option>
            <option value="item">Nama Barang</option>
          </select>
          <label for="rekap-expense-month" style="margin-left:12px;"><b>Bulan:</b></label>
          <select id="rekap-expense-month" style="width:120px;">
            <option value="">Semua</option>
            ${allMonths
              .map(
                (m) =>
                  `<option value="${m}">${m.replace(
                    /(\d{4})-(\d{2})/,
                    "$2-$1"
                  )}</option>`
              )
              .join("")}
          </select>
          <button id="rekap-expense-search" style="margin-left:8px;">Cari</button>
        </div>
        <div id="rekap-expense-result" style="margin-top:18px;"></div>
      </div>
      <style>
        .rekap-tab-btn.active {
          background: #fff !important;
          color: slategray !important;
          border-bottom: 0.2px solid #fff !important;
        }
        .rekap-tab-btn {
          border-bottom: 0.2px solid #bbb !important;
        }
        #rekap-panel-penjualan, #rekap-panel-pengeluaran {
          background: #fff;
          border-radius: 0 0 0.2px 0.2px;
          border: 0.2pxpx solid #bbb;
          border-top: none;
          padding: 18px 12px 12px 12px;
        }
      </style>
    `;
    // Tambahkan judul dengan box dan rata tengah, huruf kapital semua
    const titleBox = `
      <div style="
      text-align:center;
      background:slategray;
      color:#fff;
      font-weight:bold;
      font-size:1.25em;
      letter-spacing:0.08em;
      padding:14px 0 12px 0;
      border-radius: 2px;
      margin-bottom:18px;
      text-transform:uppercase;
      box-shadow:0 2px 12px 0 rgba(0,0,0,0.07);
      ">
      REKAP PENJUALAN & PENGELUARAN
      </div>
    `;
    showModal("", titleBox + html);

    // Tab switching
    document.getElementById("rekap-tab-penjualan").onclick = function () {
      document.getElementById("rekap-panel-penjualan").style.display = "";
      document.getElementById("rekap-panel-pengeluaran").style.display = "none";
      this.classList.add("active");
      document
        .getElementById("rekap-tab-pengeluaran")
        .classList.remove("active");
    };
    document.getElementById("rekap-tab-pengeluaran").onclick = function () {
      document.getElementById("rekap-panel-penjualan").style.display = "none";
      document.getElementById("rekap-panel-pengeluaran").style.display = "";
      this.classList.add("active");
      document.getElementById("rekap-tab-penjualan").classList.remove("active");
    };

    // --- PENJUALAN ---
    document.getElementById("rekap-item-search").onclick = async function () {
      const keyword = document
        .getElementById("rekap-item-keyword")
        .value.trim()
        .toLowerCase();
      const month = document.getElementById("rekap-item-month").value;
      const type = document.getElementById("rekap-item-type").value;
      if (!keyword) {
        document.getElementById("rekap-item-result").innerHTML =
          "<i>Masukkan kata kunci.</i>";
        return;
      }

      // Filter invoice sesuai bulan
      let filteredInvoices = invoices;
      if (month) {
        filteredInvoices = invoices.filter(
          (inv) => (inv.invoiceDate || "").slice(0, 7) === month
        );
      }

      let matched = [];
      if (type === "item") {
        // Filter item yang mengandung keyword pada nama item
        filteredInvoices.forEach((inv) => {
          (inv.items || []).forEach((item) => {
            if ((item.name || "").toLowerCase().includes(keyword)) {
              matched.push({
                invoice: inv,
                item,
              });
            }
          });
        });
      } else if (type === "customer") {
        // Filter invoice berdasarkan nama pelanggan
        filteredInvoices.forEach((inv) => {
          if ((inv.customerName || "").toLowerCase().includes(keyword)) {
            (inv.items || []).forEach((item) => {
              matched.push({
                invoice: inv,
                item,
              });
            });
          }
        });
      } else if (type === "order") {
        // Filter invoice berdasarkan kategori kerja atau nama pesanan
        filteredInvoices.forEach((inv) => {
          if (
            (inv.orderCategory || "").toLowerCase().includes(keyword) ||
            (inv.orderName || "").toLowerCase().includes(keyword)
          ) {
            (inv.items || []).forEach((item) => {
              matched.push({
                invoice: inv,
                item,
              });
            });
          }
        });
      }

      if (!matched.length) {
        document.getElementById("rekap-item-result").innerHTML =
          "<i>Tidak ditemukan penjualan untuk pencarian tersebut.</i>";
        return;
      }

      // Hitung total qty, omset
      let totalQty = 0,
        totalOmset = 0;
      let invoiceNumbers = new Set();
      matched.forEach(({ invoice, item }) => {
        totalQty += Number(item.qty) || 0;
        totalOmset += (Number(item.qty) || 0) * (Number(item.price) || 0);
        invoiceNumbers.add(invoice.invoiceNumber);
      });

      // Tampilkan tabel detail
      let rows = matched
        .map(
          ({ invoice, item }) => `
        <tr>
          <td>${invoice.invoiceDate || "-"}</td>
          <td>${invoice.invoiceNumber || "-"}</td>
          <td>${invoice.customerName || "-"}</td>
          <td>${invoice.orderName || "-"}</td>
          <td>${item.name || "-"}</td>
          <td>${item.size || "-"}</td>
          <td style="text-align:right;">${formatNumber(item.qty)}</td>
          <td style="text-align:right;">${formatNumber(item.price)}</td>
          <td style="text-align:right;">${formatNumber(
            (item.qty || 0) * (item.price || 0)
          )}</td>
        </tr>
      `
        )
        .join("");

      document.getElementById("rekap-item-result").innerHTML = `
        <div style="margin-bottom:10px;">
          <b>Hasil untuk keyword:</b> <span style="color:slategray">${keyword}</span>
          <b style="margin-left:10px;">Berdasarkan:</b> <span style="color:slategray">${
            type === "item"
              ? "Nama Item"
              : type === "customer"
              ? "Nama Pelanggan"
              : "Nama Pesanan"
          }</span>
          ${
            month
              ? `&nbsp;|&nbsp;<b>Bulan:</b> <span style="color:slategray">${month.replace(
                  /(\d{4})-(\d{2})/,
                  "$2-$1"
                )}</span>`
              : ""
          }
        </div>
        <div style="margin-bottom:10px;">
          <b>Total Transaksi:</b> ${invoiceNumbers.size} &nbsp; | &nbsp;
          <b>Total Qty:</b> ${formatNumber(totalQty)} &nbsp; | &nbsp;
          <b>Omset:</b> Rp ${formatNumber(totalOmset)}
        </div>
        <div style="max-height:320px;overflow:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:1em;">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>No. Nota</th>
              <th>Pelanggan</th>
              <th>Pesanan</th>
              <th>Nama Barang</th>
              <th>Size</th>
              <th>Qty</th>
              <th>Harga</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
        </div>
      `;
    };

    // --- PENGELUARAN ---
    document.getElementById("rekap-expense-search").onclick =
      async function () {
        const keyword = document
          .getElementById("rekap-expense-keyword")
          .value.trim()
          .toLowerCase();
        const month = document.getElementById("rekap-expense-month").value;
        const type = document.getElementById("rekap-expense-type").value;
        if (!keyword) {
          document.getElementById("rekap-expense-result").innerHTML =
            "<i>Masukkan kata kunci.</i>";
          return;
        }

        // Filter expense sesuai bulan
        let filteredExpenses = expenses;
        if (month) {
          filteredExpenses = expenses.filter(
            (exp) => (exp.date || "").slice(0, 7) === month
          );
        }

        let matched = [];
        if (type === "jenis") {
          // Berdasarkan jenis pengeluaran
          filteredExpenses.forEach((exp) => {
            if ((exp.type || "").toLowerCase().includes(keyword)) {
              (exp.items || []).forEach((item) => {
                matched.push({
                  expense: exp,
                  item,
                });
              });
            }
          });
        } else if (type === "supplier") {
          // Berdasarkan nama supplier
          filteredExpenses.forEach((exp) => {
            if ((exp.supplier || "").toLowerCase().includes(keyword)) {
              (exp.items || []).forEach((item) => {
                matched.push({
                  expense: exp,
                  item,
                });
              });
            }
          });
        } else if (type === "item") {
          // Berdasarkan nama barang
          filteredExpenses.forEach((exp) => {
            (exp.items || []).forEach((item) => {
              if ((item.name || "").toLowerCase().includes(keyword)) {
                matched.push({
                  expense: exp,
                  item,
                });
              }
            });
          });
        }

        if (!matched.length) {
          document.getElementById("rekap-expense-result").innerHTML =
            "<i>Tidak ditemukan pengeluaran untuk pencarian tersebut.</i>";
          return;
        }

        // Hitung total qty, total pengeluaran
        let totalQty = 0,
          totalExpense = 0;
        let expenseDates = new Set();
        matched.forEach(({ expense, item }) => {
          totalQty += Number(item.qty) || 0;
          totalExpense += Math.max(
            (Number(item.qty) || 0) * (Number(item.price) || 0) -
              (Number(item.discount) || 0),
            0
          );
          expenseDates.add(
            expense.date + "|" + expense.supplier + "|" + expense.type
          );
        });

        // Tampilkan tabel detail
        let rows = matched
          .map(
            ({ expense, item }) => `
        <tr>
          <td>${expense.date || "-"}</td>
          <td>${expense.type || "-"}</td>
          <td>${expense.supplier || "-"}</td>
          <td>${item.name || "-"}</td>
          <td style="text-align:right;">${formatNumber(item.qty)}</td>
          <td>${item.unit || "-"}</td>
          <td style="text-align:right;">${formatNumber(item.price)}</td>
          <td style="text-align:right;">${formatNumber(item.discount || 0)}</td>
          <td style="text-align:right;">${formatNumber(
            Math.max(
              (item.qty || 0) * (item.price || 0) - (item.discount || 0),
              0
            )
          )}</td>
        </tr>
      `
          )
          .join("");

        document.getElementById("rekap-expense-result").innerHTML = `
        <div style="margin-bottom:10px;">
          <b>Hasil untuk keyword:</b> <span style="color:slategray">${keyword}</span>
          <b style="margin-left:10px;">Berdasarkan:</b> <span style="color:slategray">${
            type === "jenis"
              ? "Jenis Pengeluaran"
              : type === "supplier"
              ? "Nama Supplier"
              : "Nama Barang"
          }</span>
          ${
            month
              ? `&nbsp;|&nbsp;<b>Bulan:</b> <span style="color:slategray">${month.replace(
                  /(\d{4})-(\d{2})/,
                  "$2-$1"
                )}</span>`
              : ""
          }
        </div>
        <div style="margin-bottom:10px;">
          <b>Total Transaksi:</b> ${expenseDates.size} &nbsp; | &nbsp;
          <b>Total Qty:</b> ${formatNumber(totalQty)} &nbsp; | &nbsp;
          <b>Total Pengeluaran:</b> Rp ${formatNumber(totalExpense)}
        </div>
        <div style="max-height:320px;overflow:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:1em;">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Jenis</th>
              <th>Supplier</th>
              <th>Nama Barang</th>
              <th>Qty</th>
              <th>Satuan</th>
              <th>Harga</th>
              <th>Diskon</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
        </div>
      `;
      };
  };
}

// === EXPORT KE EXCEL ===
// Tombol Export Laporan
const exportBtn = document.getElementById("export-btn");

if (exportBtn) {
  exportBtn.onclick = async function () {
    // Ambil semua invoice & expense untuk filter bulan/tahun
    let invoices = (await getAllInvoices()).map(normalizeInvoice);
    let expenses = (await getAllExpenses()).map(normalizeExpense);

    // Ambil daftar bulan-tahun unik dari invoice & expense
    let allMonths = Array.from(
      new Set(
        [
          ...invoices.map((inv) => (inv.invoiceDate || "").slice(0, 7)),
          ...expenses.map((exp) => (exp.date || "").slice(0, 7)),
        ].filter(Boolean)
      )
    )
      .sort()
      .reverse();

    // Modal: Pilih bulan dengan opsi export semua
    let html = `
      <div style="margin-bottom:16px;">
        <label for="export-month" style="font-weight:bold;text-transform:uppercase;letter-spacing:0.05em;">PILIH BULAN:</label>
        <select id="export-month" style="width:160px;padding:8px 12px;border-radius:4px;border:1px solid #cbd5e1;font-weight:bold;text-transform:uppercase;">
          <option value="ALL">SEMUA BULAN</option>
          ${allMonths
            .map(
              (m) =>
                `<option value="${m}">${m.replace(
                  /(\d{4})-(\d{2})/,
                  "$2-$1"
                ).toUpperCase()}</option>`
            )
            .join("")}
        </select>
      </div>
      <div style="margin-bottom:20px;">
        <button id="export-excel-btn" style="background:#10b981;color:#fff;font-weight:bold;padding:12px 24px;border-radius:6px;border:none;cursor:pointer;text-transform:uppercase;letter-spacing:0.05em;font-size:1em;margin-right:10px;">
          📥 DOWNLOAD EXCEL
        </button>
      </div>
      <div style="font-size:0.9em;color:#64748b;background:#f8fafc;padding:12px;border-radius:6px;border-left:4px solid #10b981;">
        <b style="text-transform:uppercase;">KETERANGAN:</b><br>
        • FILE EXCEL BERISI TABEL PEMBUKUAN LENGKAP<br>
        • TERMASUK DETAIL BARANG DAN HARGA (PEMASUKAN & PENGELUARAN)<br>
        • FORMAT CURRENCY: ANGKA MURNI (TANPA FORMAT)<br>
        • SEMUA TEXT UPPERCASE
      </div>
    `;
    // Tambahkan judul dengan box dan rata tengah, huruf kapital semua
    const titleBox = `
      <div style="
      text-align:center;
      background:slategray;
      color:#fff;
      font-weight:bold;
      font-size:1.25em;
      letter-spacing:0.08em;
      padding:14px 0 12px 0;
      border-radius: 2px;
      margin-bottom:18px;
      text-transform:uppercase;
      box-shadow:0 2px 12px 0 rgba(0,0,0,0.07);
      ">
      EXPORT PEMBUKUAN KE EXCEL
      </div>
    `;
    showModal("", titleBox + html);

    document.getElementById("export-excel-btn").onclick = async function () {
      const monthValue = document.getElementById("export-month").value;
      const isExportAll = monthValue === "ALL";
      
      // Helper format currency - return raw number tanpa formatting (0 decimal)
      function formatCurrencyExcel(num) {
        if (!num && num !== 0) return "";
        return Math.round(Number(num));
      }
      
      // Filter invoice & expense sesuai bulan atau semua
      let filteredInvoices = isExportAll 
        ? invoices 
        : invoices.filter((inv) => (inv.invoiceDate || "").slice(0, 7) === monthValue);
      let filteredExpenses = isExportAll 
        ? expenses 
        : expenses.filter((exp) => (exp.date || "").slice(0, 7) === monthValue);

      // Hitung saldo awal dari bulan sebelumnya
      function getPreviousMonthSaldo(selectedMonth) {
        if (!selectedMonth || isExportAll) return 0;
        let prevInvoices = invoices.filter(
          (inv) => (inv.invoiceDate || "").slice(0, 7) < selectedMonth
        );
        let prevExpenses = expenses.filter(
          (exp) => (exp.date || "").slice(0, 7) < selectedMonth
        );
        let saldo = 0;
        prevInvoices.forEach((inv) => {
          saldo += Number(inv.paidAmount) || 0;
        });
        prevExpenses.forEach((exp) => {
          saldo -= Number(exp.amount) || 0;
        });
        return saldo;
      }
      
      // === SHEET 1: PEMBUKUAN RINGKASAN ===
      let sheetPembukuan = [
        ["TANGGAL", "SUBJEK", "KETERANGAN", "MASUK", "KELUAR", "SALDO"].map(h => h.toUpperCase())
      ];

      // Gabungkan transaksi
      let transactions = [];
      filteredInvoices.forEach((inv) => {
        transactions.push({
          date: inv.invoiceDate,
          type: "INVOICE",
          subjek: (inv.customerName || "-").toUpperCase(),
          keterangan: (inv.orderName || "-").toUpperCase(),
          income: inv.paidAmount || 0,
          expense: 0,
          raw: inv,
        });
      });
      filteredExpenses.forEach((exp) => {
        const expenseCategory = exp.expenseCategory || exp.type || "-";
        transactions.push({
          date: exp.date,
          type: "EXPENSE",
          subjek: (exp.supplier || "-").toUpperCase(),
          keterangan: expenseCategory.toUpperCase(),
          income: 0,
          expense: exp.amount || 0,
          raw: exp,
        });
      });
      
      // Sort transaksi berdasarkan tanggal dan tipe
      transactions = transactions
        .filter((t) => t.date)
        .sort((a, b) => {
          if (a.date < b.date) return -1;
          if (a.date > b.date) return 1;
          if (a.type === b.type) return 0;
          return a.type === "INVOICE" ? -1 : 1;
        });

      let saldoAwal = getPreviousMonthSaldo(monthValue);
      let saldo = saldoAwal;
      
      // Tambahkan saldo awal jika ada transaksi dan bukan export semua
      if (transactions.length && !isExportAll) {
        sheetPembukuan.push(["", "", "SALDO AWAL", "", "", formatCurrencyExcel(saldoAwal)]);
      }
      
      let totalIncome = 0;
      let totalExpense = 0;
      
      transactions.forEach((t) => {
        saldo += (Number(t.income) || 0) - (Number(t.expense) || 0);
        totalIncome += Number(t.income) || 0;
        totalExpense += Number(t.expense) || 0;
        sheetPembukuan.push([
          t.date,
          t.subjek,
          t.keterangan,
          t.income ? formatCurrencyExcel(t.income) : "",
          t.expense ? formatCurrencyExcel(t.expense) : "",
          formatCurrencyExcel(saldo),
        ]);
      });
      
      // Footer total
      sheetPembukuan.push([]);
      sheetPembukuan.push(["", "", "TOTAL", formatCurrencyExcel(totalIncome), formatCurrencyExcel(totalExpense), formatCurrencyExcel(saldo)]);
      sheetPembukuan.push(["", "", "OMSET", formatCurrencyExcel(totalIncome), "", ""]);
      sheetPembukuan.push(["", "", "PROFIT", formatCurrencyExcel(totalIncome - totalExpense), "", ""]);
      
      // === SHEET 2: DETAIL PEMASUKAN (INVOICE ITEMS) ===
      let sheetPemasukan = [
        ["TANGGAL", "NO. NOTA", "PELANGGAN", "PESANAN", "NAMA BARANG", "SIZE", "QTY", "SATUAN", "HARGA SATUAN", "SUBTOTAL", "TOTAL NOTA", "TERBAYAR", "SISA TAGIHAN"].map(h => h.toUpperCase())
      ];
      
      filteredInvoices.forEach((inv) => {
        const items = inv.items || [];
        const totalNota = Number(inv.totalPrice) - Number(inv.discount || 0);
        const terbayar = Number(inv.paidAmount) || 0;
        const sisaTagihan = Number(inv.unpaidAmount) || 0;
        
        if (items.length === 0) {
          // Invoice tanpa item detail
          sheetPemasukan.push([
            inv.invoiceDate,
            (inv.invoiceNumber || "-").toUpperCase(),
            (inv.customerName || "-").toUpperCase(),
            (inv.orderName || "-").toUpperCase(),
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            formatCurrencyExcel(totalNota),
            formatCurrencyExcel(terbayar),
            formatCurrencyExcel(sisaTagihan),
          ]);
        } else {
          items.forEach((item, idx) => {
            const subtotal = (Number(item.qty) || 0) * (Number(item.price) || 0);
            sheetPemasukan.push([
              idx === 0 ? inv.invoiceDate : "",
              idx === 0 ? (inv.invoiceNumber || "-").toUpperCase() : "",
              idx === 0 ? (inv.customerName || "-").toUpperCase() : "",
              idx === 0 ? (inv.orderName || "-").toUpperCase() : "",
              (item.name || item.productName || "-").toUpperCase(),
              (item.size || "-").toUpperCase(),
              item.qty || 0,
              (item.unit || "PCS").toUpperCase(),
              formatCurrencyExcel(item.price || 0),
              formatCurrencyExcel(subtotal),
              idx === 0 ? formatCurrencyExcel(totalNota) : "",
              idx === 0 ? formatCurrencyExcel(terbayar) : "",
              idx === 0 ? formatCurrencyExcel(sisaTagihan) : "",
            ]);
          });
        }
      });
      
      // Footer total pemasukan
      const totalPemasukan = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
      const totalTagihan = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.totalPrice) - Number(inv.discount || 0)), 0);
      const totalSisaTagihan = filteredInvoices.reduce((sum, inv) => sum + (Number(inv.unpaidAmount) || 0), 0);
      sheetPemasukan.push([]);
      sheetPemasukan.push(["", "", "", "", "", "", "", "", "", "TOTAL:", formatCurrencyExcel(totalTagihan), formatCurrencyExcel(totalPemasukan), formatCurrencyExcel(totalSisaTagihan)]);
      
      // === SHEET 3: DETAIL PENGELUARAN (EXPENSE ITEMS) ===
      let sheetPengeluaran = [
        ["TANGGAL", "JENIS", "SUPPLIER", "NAMA BARANG", "QTY", "SATUAN", "HARGA SATUAN", "DISKON", "SUBTOTAL", "TOTAL PENGELUARAN"].map(h => h.toUpperCase())
      ];
      
      filteredExpenses.forEach((exp) => {
        const items = exp.items || [];
        const totalExp = Number(exp.amount) || 0;
        
        if (items.length === 0) {
          // Expense tanpa item detail
          sheetPengeluaran.push([
            exp.date,
            (exp.type || "-").toUpperCase(),
            (exp.supplier || "-").toUpperCase(),
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            formatCurrencyExcel(totalExp),
          ]);
        } else {
          items.forEach((item, idx) => {
            const subtotal = Math.max((Number(item.qty) || 0) * (Number(item.price) || 0) - (Number(item.discount) || 0), 0);
            sheetPengeluaran.push([
              idx === 0 ? exp.date : "",
              idx === 0 ? (exp.type || "-").toUpperCase() : "",
              idx === 0 ? (exp.supplier || "-").toUpperCase() : "",
              (item.name || "-").toUpperCase(),
              item.qty || 0,
              (item.unit || "-").toUpperCase(),
              formatCurrencyExcel(item.price || 0),
              formatCurrencyExcel(item.discount || 0),
              formatCurrencyExcel(subtotal),
              idx === 0 ? formatCurrencyExcel(totalExp) : "",
            ]);
          });
        }
      });
      
      // Footer total pengeluaran
      const totalPengeluaranAll = filteredExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
      sheetPengeluaran.push([]);
      sheetPengeluaran.push(["", "", "", "", "", "", "", "", "TOTAL:", formatCurrencyExcel(totalPengeluaranAll)]);

      // Export ke Excel (pakai SheetJS/xlsx)
      if (typeof XLSX === "undefined") {
        alert(
          "Library XLSX (SheetJS) belum dimuat. Silakan tambahkan di project Anda."
        );
        return;
      }
      
      let wb = XLSX.utils.book_new();
      
      // Sheet 1: Pembukuan Ringkasan
      let ws1 = XLSX.utils.aoa_to_sheet(sheetPembukuan);
      // Set column widths
      ws1['!cols'] = [
        { wch: 12 }, // Tanggal
        { wch: 25 }, // Subjek
        { wch: 25 }, // Keterangan
        { wch: 18 }, // Masuk
        { wch: 18 }, // Keluar
        { wch: 18 }, // Saldo
      ];
      XLSX.utils.book_append_sheet(wb, ws1, "PEMBUKUAN");
      
      // Sheet 2: Detail Pemasukan
      let ws2 = XLSX.utils.aoa_to_sheet(sheetPemasukan);
      ws2['!cols'] = [
        { wch: 12 }, // Tanggal
        { wch: 15 }, // No Nota
        { wch: 20 }, // Pelanggan
        { wch: 25 }, // Pesanan
        { wch: 25 }, // Nama Barang
        { wch: 10 }, // Size
        { wch: 8 },  // Qty
        { wch: 10 }, // Satuan
        { wch: 18 }, // Harga Satuan
        { wch: 18 }, // Subtotal
        { wch: 18 }, // Total Nota
        { wch: 18 }, // Terbayar
        { wch: 18 }, // Sisa Tagihan
      ];
      XLSX.utils.book_append_sheet(wb, ws2, "DETAIL PEMASUKAN");
      
      // Sheet 3: Detail Pengeluaran
      let ws3 = XLSX.utils.aoa_to_sheet(sheetPengeluaran);
      ws3['!cols'] = [
        { wch: 12 }, // Tanggal
        { wch: 18 }, // Jenis
        { wch: 20 }, // Supplier
        { wch: 25 }, // Nama Barang
        { wch: 8 },  // Qty
        { wch: 10 }, // Satuan
        { wch: 18 }, // Harga Satuan
        { wch: 15 }, // Diskon
        { wch: 18 }, // Subtotal
        { wch: 18 }, // Total Pengeluaran
      ];
      XLSX.utils.book_append_sheet(wb, ws3, "DETAIL PENGELUARAN");
      
      const monthLabel = isExportAll ? "SEMUA" : monthValue.replace(/(\d{4})-(\d{2})/, "$2-$1");
      const fileName = `PEMBUKUAN_${monthLabel}.xlsx`;
      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const xlsxBlob = new Blob([wbout], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      downloadBlob(xlsxBlob, fileName);
      
      await modernAlert(
        `✅ FILE EXCEL BERHASIL DIDOWNLOAD!<br><br>
        <b>Nama File:</b> <code>${fileName}</code><br><br>
        <b>Isi File:</b><br>
        • Sheet 1: PEMBUKUAN (Ringkasan)<br>
        • Sheet 2: DETAIL PEMASUKAN (${filteredInvoices.length} Invoice)<br>
        • Sheet 3: DETAIL PENGELUARAN (${filteredExpenses.length} Transaksi)`,
        "EXPORT SUKSES",
        "success"
      );

      const wantDrive = await modernConfirm(
        `☁️ SIMPAN FILE EXCEL KE <strong>GOOGLE DRIVE</strong>?<br><br>
        File: <code>${fileName}</code>`,
        "SIMPAN KE DRIVE",
        "SIMPAN",
        "LEWATI"
      );

      if (wantDrive) {
        try {
          showLoading("MENGUPLOAD EXCEL KE GOOGLE DRIVE...");
          const uploaded = await driveUploadFile({
            fileName,
            mimeType:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            contentBlob: xlsxBlob,
          });
          hideLoading();
          await modernAlert(
            `✅ FILE EXCEL TERSIMPAN DI GOOGLE DRIVE!<br><br>
            NAMA FILE: <code>${fileName}</code><br>
            FILE ID: <code>${uploaded.id}</code>`,
            "DRIVE SUKSES",
            "success"
          );
        } catch (e) {
          hideLoading();
          await modernAlert(
            "❌ GAGAL UPLOAD EXCEL KE DRIVE: " + e.message,
            "DRIVE ERROR",
            "error"
          );
        }
      }

      const wantEmail = await modernConfirm(
        `📧 KIRIM FILE EXCEL VIA GMAIL?<br><br>
        FILE SUDAH TERUNDUH: <code>${fileName}</code><br>
        ANDA TINGGAL ATTACH FILE TERSEBUT DI GMAIL LALU KIRIM.`,
        "KIRIM VIA GMAIL",
        "BUKA GMAIL",
        "TUTUP"
      );

      if (wantEmail) {
        await maybeUpdateBackupEmailTo();
        const toEmail = await ensureBackupEmailTo();
        if (toEmail) {
          openGmailCompose({
            toEmail,
            subject: `LAPORAN PEMBUKUAN (EXCEL) - ${monthLabel}`,
            body:
              `HALO,\n\n` +
              `TERLAMPIR LAPORAN PEMBUKUAN EXCEL ${isExportAll ? 'SEMUA BULAN' : 'BULAN ' + monthLabel}.\n` +
              `SILAKAN ATTACH FILE YANG BARU SAJA TERUNDUH:\n- ${fileName}\n\n` +
              `TERIMA KASIH.`,
          });
        }
      }

      closeModalFunc();
    };
  };
}

// Tambahkan tombol Print Job Order di modal preview (sejajar dengan tombol share WhatsApp)
document.addEventListener("click", function (e) {
  // Pastikan modal preview invoice sedang tampil
  const controls = document.getElementById("invoice-preview-controls");
  if (
    controls &&
    !controls.querySelector("#print-joborder-btn") &&
    controls.querySelector("#share-wa")
  ) {
    // Buat tombol Print Job Order
    const printJobOrderBtn = document.createElement("button");
    printJobOrderBtn.id = "print-joborder-btn";
    printJobOrderBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24"><path fill="#fff" d="M6 2a2 2 0 0 0-2 2v4h16V4a2 2 0 0 0-2-2H6Zm12 6H6V4h12v4ZM4 10a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2h2a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H4Zm14 10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2h12v2Zm4-4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6Z"/></svg>
      <span>Print Job Order</span>
    `;
    printJobOrderBtn.style.background = "#6c63ff";
    printJobOrderBtn.style.color = "#fff";
    printJobOrderBtn.style.padding = "8px 18px";
    printJobOrderBtn.style.borderRadius = "6px";
    printJobOrderBtn.style.border = "none";
    printJobOrderBtn.style.cursor = "pointer";
    printJobOrderBtn.style.fontSize = "1.15em";
    printJobOrderBtn.style.fontWeight = "600";
    printJobOrderBtn.style.display = "flex";
    printJobOrderBtn.style.alignItems = "center";
    printJobOrderBtn.style.gap = "7px";
    printJobOrderBtn.style.boxShadow = "0 1px 6px 0 rgba(108,99,255,0.10)";
    printJobOrderBtn.style.transition = "background 0.2s, box-shadow 0.2s";
    printJobOrderBtn.onmouseover = function () {
      this.style.background = "#4834d4";
      this.style.boxShadow = "0 2px 12px 0 rgba(108,99,255,0.18)";
    };
    printJobOrderBtn.onmouseout = function () {
      this.style.background = "#6c63ff";
      this.style.boxShadow = "0 1px 6px 0 rgba(108,99,255,0.10)";
    };
    // Sisipkan sebelum tombol share WhatsApp
    controls.insertBefore(
      printJobOrderBtn,
      controls.querySelector("#share-wa")
    );
  }
});

// Handler tombol Print Job Order
document.addEventListener("click", function (e) {
  if (e.target.closest && e.target.closest("#print-joborder-btn")) {
    const data = collectInvoiceData();

    // Group items by name
    let grouped = {};
    (data.items || []).forEach((item) => {
      if (!item.name) return;
      if (!grouped[item.name]) grouped[item.name] = [];
      grouped[item.name].push(item);
    });

    let rows = "";
    let totalQty = 0;
    Object.keys(grouped).forEach((name) => {
      const items = grouped[name];
      items.forEach((item, idx) => {
        const qty = Number(item.qty) || 0;
        totalQty += qty;
        rows += `<tr>`;
        if (idx === 0) {
          rows += `<td rowspan="${items.length}" style="text-align:center;vertical-align:middle;font-weight:600;color:#222;background:#e0e7ff;border-right:2.5px solid #121212;">${name}</td>`;
        }
        rows += `
          <td style="text-align:center;font-weight:500;color:#121212;">${
            item.size || "-"
          }</td>
          <td style="text-align:center;font-weight:600;color:#121212;">${qty}</td>
        </tr>`;
      });
    });

    // Mockup image (if any)
    let mockupHtml = "";
    if (data.mockup) {
      mockupHtml = `
        <div class="joborder-mockup-col" style="flex:0 0 60%;max-width:60%;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px;box-shadow:0 2px 12px 0 rgba(99,102,241,0.08);padding:14px;">
          <img src="${data.mockup}" alt="Mockup" style="width:100%;max-width:100%;border-radius:10px;border:2.5px solid #121212;box-shadow:0 2px 12px 0 rgba(99,102,241,0.10);object-fit:contain;background:#fff;" />
        </div>
      `;
    }

    // Border hanya untuk tabel, tidak untuk area cetak
    let borderWidth = "2.5px";
    let baris = 0;
    Object.values(grouped).forEach((items) => (baris += items.length));
    if (baris > 15) borderWidth = "1.5px";
    else if (baris > 8) borderWidth = "2px";

    // Keterangan dateline
    let datelineHtml = "";
    if (data.dateline) {
      datelineHtml = `
        <div style="font-size:1.08em;line-height:1.5;margin-top:8px;">
          <b style="color:#121212;">DEADLINE:</b> <span style="color:slategray;">${data.dateline}</span>
        </div>
      `;
    }

    // HEADER LOGO (dari file lokal)
    const headerLogoHtml = `
      <div style="text-align:center;margin-bottom:18px;">
        <img src="assets/images/zq0hgyh - imgur.png" alt="Header" style="width:100%;max-width:890px;display:block;margin:0 auto 10px auto;" />
      </div>
    `;

    // Modal content: Job Order Table only (tanpa judul/tanpa "JOB ORDER")
    const jobOrderHtml = `
      <link href="https://fonts.googleapis.com/css?family=Exo:700,400&display=swap" rel="stylesheet">
      <div class="joborder-modal-content" style="max-width:900px;width:97vw;margin:24px auto 0 auto;font-family:'Exo','Segoe UI',Arial,sans-serif;text-transform:uppercase;border-radius:18px;padding:18px 10px 10px 10px;">
        ${headerLogoHtml}
        <div style="display:flex;justify-content:space-between;margin-bottom:18px;gap:18px;padding:10px;">
          <div style="font-size:1.08em;line-height:1.5;">
            <b style="color:#121212;">PELANGGAN:</b> <span style="color:#222;">${
              data.customerName || "-"
            }</span><br>
            <b style="color:#121212;">PESANAN:</b> <span style="color:#222;">${
              data.orderName || "-"
            }</span>
            ${datelineHtml}
          </div>
          <div style="font-size:1.08em;line-height:1.5;text-align:right;">
            <b style="color:#121212;">TANGGAL:</b> <span style="color:#222;">${
              data.invoiceDate || "-"
            }</span><br>
            <b style="color:#121212;">NO. NOTA:</b> <span style="color:#222;">${
              data.invoiceNumber || "-"
            }</span>
          </div>
        </div>
        <div class="joborder-flex-row" style="display:flex;gap:2px;align-items:flex-start;justify-content:space-between;">
          ${mockupHtml}
          <div class="joborder-table-col" style="flex:1;max-width:340px;background:#fff;border-radius:12px;box-shadow:0 2px 12px 0 rgba(99,102,241,0.07);padding:14px 8px;margin-bottom:24px;">
            <table style="width:100%;border-collapse:collapse;margin-bottom:12px;border:${borderWidth} solid #121212;border-radius:10px;overflow:hidden;box-shadow:0 1px 6px 0 rgba(99,102,241,0.10);background:#fff;">
              <thead>
                <tr>
                  <th style="width:40%;background:#121212;color:#fff;font-weight:700;font-size:1.07em;letter-spacing:0.04em;border-right:${borderWidth} solid #e0e7ff;text-align:center;">NAMA BARANG</th>
                  <th style="width:25%;background:#121212;color:#fff;font-weight:700;font-size:1.07em;letter-spacing:0.04em;text-align:center;">SIZE</th>
                  <th style="width:15%;background:#121212;color:#fff;font-weight:700;font-size:1.07em;letter-spacing:0.04em;text-align:center;">QTY</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" style="text-align:center;font-weight:700;color:#121212;background:#e0e7ff;">TOTAL QTY</td>
                  <td style="text-align:center;font-weight:700;color:#121212;background:#e0e7ff;">${formatNumber(
                    totalQty
                  )}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        <div class="joborder-print-btn-row" style="text-align:center;margin-top:22px;">
          <button id="joborder-print-btn" style="
            background:#121212;
            color:#fff;
            padding:12px 32px;
            border-radius:10px;
            border:none;
            cursor:pointer;
            font-size:1.18em;
            font-weight:700;
            display:inline-flex;
            align-items:center;
            gap:9px;
            box-shadow:0 2px 12px 0 rgba(99,102,241,0.13);
            transition:background 0.2s,box-shadow 0.2s;
            font-family:'Exo','Segoe UI',Arial,sans-serif;
            text-transform:uppercase;
            letter-spacing:0.04em;
          ">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24"><path fill="#fff" d="M6 2a2 2 0 0 0-2 2v4h16V4a2 2 0 0 0-2-2H6Zm12 6H6V4h12v4ZM4 10a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2h2a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H4Zm14 10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2h12v2Zm4-4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6Z"/></svg>
            PRINT
          </button>
        </div>
      </div>
      <style>
        @import url('https://fonts.googleapis.com/css?family=Exo:700,400&display=swap');
        .joborder-modal-content table, .joborder-modal-content th, .joborder-modal-content td {
          border: ${borderWidth} solid #121212;
        }
        .joborder-modal-content th, .joborder-modal-content td {
          padding: 10px 12px;
          font-size: 1.07em;
          font-family:'Exo','Segoe UI',Arial,sans-serif;
          text-transform:uppercase;
          text-align: center;
        }
        .joborder-modal-content th {
          background: #121212;
          color: #fff;
          font-weight: bold;
          font-family:'Exo','Segoe UI',Arial,sans-serif;
          text-transform:uppercase;
          text-align: center;
        }
        .joborder-modal-content td {
          background: #fff;
          text-align: center;
        }
        .joborder-modal-content tr:nth-child(even) td {
          background: #fff;
        }
        @media (max-width: 900px) {
          .joborder-modal-content { padding: 10px 2vw 10px 2vw !important; }
          .joborder-flex-row { flex-direction: column; gap: 18px; }
          .joborder-mockup-col, .joborder-table-col { max-width: 100% !important; width: 100% !important; }
        }
        @media (max-width: 600px) {
          .joborder-modal-content { padding: 2px 0 2px 0 !important; }
          .joborder-flex-row { gap: 7px; }
        }
      </style>
    `;

    showModal("Print Job Order", jobOrderHtml, true);

    // Print handler
    setTimeout(() => {
      const btn = document.getElementById("joborder-print-btn");
      if (btn) {
        btn.onclick = function () {
          // Hide print button in print preview
          const printContentDiv = document
            .querySelector(".joborder-modal-content")
            .cloneNode(true);
          const printBtnRow = printContentDiv.querySelector(
            ".joborder-print-btn-row"
          );
          if (printBtnRow) printBtnRow.style.display = "none";
          const printContent = printContentDiv.innerHTML;
          const win = window.open("", "", "width=900,height=1200");
          win.document.write(`
            <html>
              <head>
              <title>Print Job Order</title>
              <link href="https://fonts.googleapis.com/css?family=Exo:700,400&display=swap" rel="stylesheet">
              <style>
              @media print {
                @page { size: A4 portrait; margin: 0; }
                body { margin:0; background:#fff; }
                .joborder-print {
                  width:100vw;
                  max-width:100vw;
                  min-height:100vh;
                  box-sizing:border-box;
                  border-radius:0;
                  padding:18mm 12mm 18mm 12mm;
                }
                table, th, td { border:${borderWidth} solid #121212; border-collapse:collapse; }
                th, td { padding:10px 12px; font-size:1.07em; font-family:'Exo','Segoe UI',Arial,sans-serif; text-transform:uppercase; text-align:center; }
                th { background:#121212; color:#fff; font-weight:bold; text-align:center; }
                .joborder-print-btn-row { display:none !important; }
              }
              body { font-family:'Exo','Segoe UI',Arial,sans-serif; text-transform:uppercase; background:#fff; }
              .joborder-print {
                border-radius:18px;
                padding:18px 10px 10px 10px;
                box-sizing:border-box;
              }
              .joborder-flex-row { display:flex;gap:2px;align-items:flex-start;justify-content:space-between; }
              .joborder-mockup-col { flex:0 0 60%;max-width:60%;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px; }
              .joborder-table-col { flex:1;max-width:340px;background:#fff;border-radius:12px; }
              @media (max-width: 900px) {
                .joborder-flex-row { flex-direction: column; gap: 18px; }
                .joborder-mockup-col, .joborder-table-col { max-width: 100% !important; width: 100% !important; }
              }
              </style>
              </head>
              <body>
              <div class="joborder-print">
                ${printContent}
              </div>
              </body>
            </html>
          `);
          win.document.close();
          setTimeout(() => win.print(), 400);
        };
      }
    }, 100);
  }
});

/* === LOADING GIMMICK WITH PROGRESS === */
function showLoading(message = "Memuat...", percent = null) {
  // Cek jika sudah ada
  let overlay = document.getElementById("global-loading-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "global-loading-overlay";
    overlay.style = `
      position: fixed;
      z-index: 99999;
      left: 0; top: 0; width: 100vw; height: 100vh;
      background: rgba(255,255,255,0.85);
      display: flex; align-items: center; justify-content: center;
      transition: opacity 0.2s;
    `;
    overlay.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:18px;">
        <div class="loading-spinner" style="width:54px;height:54px;border:7px solid slategray;border-top:7px solid #e0e7ff;border-radius:50%;animation:spin 1s linear infinite;"></div>
        <div id="loading-message" style="font-size:1.18em;font-weight:600;color:slategray;letter-spacing:0.04em;">${message}</div>
        <div id="loading-progress-bar" style="width:220px;height:16px;background:#e0e7ff;border-radius: 2px;overflow:hidden;display:none;">
          <div id="loading-progress-inner" style="height:100%;width:0%;background:slategray;transition:width 0.2s;"></div>
        </div>
        <div id="loading-percent-text" style="font-size:1.05em;color:slategray;font-weight:500;display:none;">0%</div>
      </div>
      <style>
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .loading-spinner { box-shadow:0 2px 12px 0 rgba(0,123,255,0.13);}
      </style>
    `;
    document.body.appendChild(overlay);
  }
  // Update message
  const msg = overlay.querySelector("#loading-message");
  if (msg) msg.textContent = message;
  // Update progress bar
  const bar = overlay.querySelector("#loading-progress-bar");
  const inner = overlay.querySelector("#loading-progress-inner");
  const percentText = overlay.querySelector("#loading-percent-text");
  if (percent !== null && !isNaN(percent)) {
    bar.style.display = "block";
    percentText.style.display = "block";
    let pct = Math.max(0, Math.min(100, Math.round(percent)));
    inner.style.width = pct + "%";
    percentText.textContent = pct + "%";
  } else {
    bar.style.display = "none";
    percentText.style.display = "none";
  }
}

function enableRefreshGuard(message = "Sedang memproses. Mohon tunggu...") {
  try {
    window.__refreshGuardMessage = String(
      message || "Sedang memproses. Mohon tunggu..."
    );
    window.onbeforeunload = (e) => {
      const msg =
        window.__refreshGuardMessage || "Sedang memproses. Mohon tunggu...";
      e.preventDefault();
      e.returnValue = msg;
      return msg;
    };
  } catch (_) {
    // ignore
  }
}

function disableRefreshGuard() {
  try {
    window.__refreshGuardMessage = "";
    window.onbeforeunload = null;
  } catch (_) {
    // ignore
  }
}

function setLoadingProgress(percent, message = null) {
  const overlay = document.getElementById("global-loading-overlay");
  if (!overlay) return;
  const bar = overlay.querySelector("#loading-progress-bar");
  const inner = overlay.querySelector("#loading-progress-inner");
  const percentText = overlay.querySelector("#loading-percent-text");
  if (bar && inner && percentText) {
    bar.style.display = "block";
    percentText.style.display = "block";
    let pct = Math.max(0, Math.min(100, Math.round(percent)));
    inner.style.width = pct + "%";
    percentText.textContent = pct + "%";
  }
  if (message) {
    const msg = overlay.querySelector("#loading-message");
    if (msg) msg.textContent = message;
  }
}
function hideLoading() {
  const overlay = document.getElementById("global-loading-overlay");
  if (overlay) overlay.remove();
}

// --- PATCH: Show loading on heavy async operations ---
// Pembukuan
if (bookkeepingBtn) {
  const origBookkeeping = bookkeepingBtn.onclick;
  bookkeepingBtn.onclick = async function () {
    showLoading("Memuat pembukuan...");
    try {
      await origBookkeeping();
    } finally {
      hideLoading();
      disableRefreshGuard();
    }
  };
}

// Statistik
if (statisticBtn) {
  const origStatistic = statisticBtn.onclick;
  statisticBtn.onclick = async function () {
    showLoading("Memuat statistik...");
    try {
      await origStatistic();
    } finally {
      hideLoading();
    }
  };
}

// Utang Piutang
if (utangPiutangBtn) {
  const origUtang = utangPiutangBtn.onclick;
  utangPiutangBtn.onclick = async function () {
    showLoading("Memuat data piutang...");
    try {
      await origUtang();
    } finally {
      hideLoading();
    }
  };
}

// Rekap
if (typeof rekapBtn !== "undefined" && rekapBtn) {
  const origRekap = rekapBtn.onclick;
  rekapBtn.onclick = async function () {
    showLoading("Memuat rekap...");
    try {
      await origRekap();
    } finally {
      hideLoading();
    }
  };
}

// Export Excel
if (typeof exportBtn !== "undefined" && exportBtn) {
  const origExport = exportBtn.onclick;
  exportBtn.onclick = async function () {
    showLoading("Menyiapkan data export...");
    try {
      await origExport();
    } finally {
      hideLoading();
    }
  };
}

// Search bar (show loading while searching)
if (typeof searchBar !== "undefined" && searchBar) {
  const origSearchInput = searchBar.oninput;
  searchBar.addEventListener(
    "input",
    async function (e) {
      if (!this.value.trim()) return;
      showLoading("Mencari data...");
      try {
        // Call the original search logic (from code above)
        if (typeof origSearchInput === "function") {
          await origSearchInput.call(this, e);
        } else {
          // fallback: trigger the original event handler (from code above)
          // (the search logic is async, so we need to wait for it)
          // But since the code above uses addEventListener, we can't call it directly.
          // So, just wait a bit for the search to finish.
          await new Promise((r) => setTimeout(r, 600));
        }
      } finally {
        hideLoading();
      }
    },
    { capture: true }
  );
}

updateTotals();
setMockupPreview();

// Utility function to clean up invalid stok references in shopping lists
window.cleanupInvalidStokReferences = async function() {
  try {
    console.log("🧹 Starting cleanup of invalid stok references...");
    const productionQueue = await getAllProductionQueue();
    const allStok = await getAllStok();
    const validStokIds = new Set(Object.keys(allStok));
    
    let totalCleaned = 0;
    let affectedCards = 0;
    
    for (const queueItem of productionQueue) {
      if (!queueItem.shoppingLists) continue;
      
      let cardCleaned = false;
      
      for (const stageIndex in queueItem.shoppingLists) {
        const shoppingList = queueItem.shoppingLists[stageIndex];
        
        for (let i = 0; i < shoppingList.length; i++) {
          const shopItem = shoppingList[i];
          
          // Check if item has stok reference
          if (shopItem.stokId && shopItem.stokTaken) {
            // Verify if stok ID exists
            if (!validStokIds.has(shopItem.stokId)) {
              console.log(`  ❌ Found invalid stok ID: ${shopItem.stokId} in ${queueItem.invoiceNumber}`);
              
              // Reset stok flags
              shopItem.stokTaken = false;
              shopItem.stokQuantity = 0;
              delete shopItem.stokId;
              delete shopItem.stokDetails;
              
              // Restore original quantity if exists
              if (shopItem.originalQuantity !== undefined) {
                shopItem.quantity = shopItem.originalQuantity;
                delete shopItem.originalQuantity;
              }
              
              totalCleaned++;
              cardCleaned = true;
            }
          }
        }
      }
      
      if (cardCleaned) {
        affectedCards++;
        await updateProductionQueueItem(queueItem.key, {
          shoppingLists: queueItem.shoppingLists
        });
      }
    }
    
    console.log(`✅ Cleanup complete: ${totalCleaned} invalid stok references cleaned from ${affectedCards} cards`);
    
    await modernAlert(
      `✅ Berhasil membersihkan ${totalCleaned} referensi stok tidak valid dari ${affectedCards} card produksi.<br><br>` +
      `<small>Item yang menggunakan stok tidak valid telah direset.</small>`,
      "Cleanup Selesai",
      "success"
    );
    
    // Refresh display
    if (typeof renderProductionQueue === 'function') {
      await renderProductionQueue();
    }
    if (typeof renderAllShoppingLists === 'function') {
      await renderAllShoppingLists();
    }
    
    return { totalCleaned, affectedCards };
  } catch (error) {
    console.error("Error cleaning up stok references:", error);
    await modernAlert(
      `❌ Error saat cleanup: ${error.message}`,
      "Error",
      "error"
    );
    return { totalCleaned: 0, affectedCards: 0 };
  }
};

// Utility function to remove invoice items that were incorrectly added to shopping lists
// This function removes items that look like they came from invoice items (contain qty in parentheses)
window.cleanupShoppingListItems = async function () {
  try {
    const productionQueue = await getAllProductionQueue();
    let totalRemoved = 0;
    let affectedCards = 0;
    let detailLog = [];

    productionQueue.forEach((item) => {
      if (item.shoppingLists) {
        // Build a list of invoice item names for comparison
        const invoiceItemNames = new Set();
        if (item.items && item.items.length > 0) {
          item.items.forEach((invItem) => {
            // Create multiple possible formats
            const formats = [
              `${invItem.name} (${invItem.qty} ${invItem.unit || "Pcs"})`,
              `${invItem.name} (${invItem.qty} ${invItem.unit || "pcs"})`,
              `${invItem.name} (${invItem.qty} ${(
                invItem.unit || "Pcs"
              ).toLowerCase()})`,
              `${invItem.name} (${invItem.qty} ${(
                invItem.unit || "Pcs"
              ).toUpperCase()})`,
            ];
            formats.forEach((f) => invoiceItemNames.add(f));
          });
        }

        Object.keys(item.shoppingLists).forEach((stageIndex) => {
          const originalLength = item.shoppingLists[stageIndex].length;
          const beforeItems = [...item.shoppingLists[stageIndex]];

          // Filter out items that exactly match invoice items
          item.shoppingLists[stageIndex] = item.shoppingLists[
            stageIndex
          ].filter((shopItem) => {
            // Keep item ONLY if it's NOT in the invoice items list
            const isFromInvoice = invoiceItemNames.has(shopItem.name);
            return !isFromInvoice;
          });

          const removed =
            originalLength - item.shoppingLists[stageIndex].length;
          if (removed > 0) {
            totalRemoved += removed;
            affectedCards++;
            const removedItems = beforeItems.filter(
              (b) => !item.shoppingLists[stageIndex].includes(b)
            );
            removedItems.forEach((ri) => {
              detailLog.push(`  ✔ "${ri.name}" dari ${item.invoiceNumber}`);
            });
            console.log(
              `Removed ${removed} invoice items from ${item.invoiceNumber} - ${item.workflow[stageIndex]}`
            );
          }
        });
      }
    });

    // Save back to Firebase
    for (const item of productionQueue) {
      if (item.key) {
        await updateProductionQueueItem(item.key, item);
      }
    }

    console.log(
      `✅ Cleanup complete: ${totalRemoved} items removed from ${affectedCards} shopping lists`
    );
    console.log("Detail items yang dihapus:");
    detailLog.forEach((log) => console.log(log));

    // Refresh displays if on production or shopping list page
    if (typeof renderProductionQueue === "function") {
      await renderProductionQueue();
    }
    if (typeof renderAllShoppingLists === "function") {
      await renderAllShoppingLists();
    }

    if (totalRemoved > 0) {
      const detailText =
        detailLog.slice(0, 10).join("\n") +
        (detailLog.length > 10
          ? `\n... dan ${detailLog.length - 10} item lainnya`
          : "");
      await modernAlert(
        `✅ Berhasil menghapus ${totalRemoved} item invoice dari ${affectedCards} daftar belanja!\n\n${detailText}`,
        "Cleanup Selesai",
        "success"
      );
    } else {
      await modernAlert(
        "ℹ️ Tidak ada item invoice yang ditemukan di daftar belanja.\n\nSemua item di daftar belanja adalah item yang diinput manual.",
        "Sudah Bersih",
        "info"
      );
    }

    return { totalRemoved, affectedCards };
  } catch (error) {
    console.error("Error cleaning up shopping lists:", error);
    await modernAlert(
      "❌ Gagal membersihkan daftar belanja: " + error.message,
      "Error",
      "error"
    );
    throw error;
  }
};

// ============================================
// DEBUG HELPER FUNCTIONS - Available in Console
// ============================================

// Function to check if specific invoices exist in database
window.debugCheckInvoices = async function (invoiceNumbers) {
  console.log("🔍 DEBUG: Checking invoices...");
  const invoices = await getAllInvoices();
  console.log(`📊 Total invoices in DB: ${invoices.length}`);

  if (typeof invoiceNumbers === "string") {
    invoiceNumbers = [invoiceNumbers];
  }

  const results = [];
  invoiceNumbers.forEach((invNum) => {
    const found = invoices.find((inv) => inv.invoiceNumber === invNum);
    if (found) {
      console.log(`✅ ${invNum} - FOUND`);
      console.log(`   Customer: ${found.customerName}`);
      console.log(`   Date: ${found.invoiceDate}`);
      console.log(`   Items: ${found.items ? found.items.length : 0}`);
      results.push({ number: invNum, status: "FOUND", data: found });
    } else {
      console.log(`❌ ${invNum} - NOT FOUND`);
      results.push({ number: invNum, status: "NOT FOUND" });
    }
  });

  return results;
};

// Function to search invoices by partial match
window.debugSearchInvoices = async function (searchTerm) {
  console.log("🔍 DEBUG: Searching invoices for:", searchTerm);
  const invoices = await getAllInvoices();
  const matches = invoices.filter(
    (inv) =>
      inv.invoiceNumber &&
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );
  console.log(`📊 Found ${matches.length} matches:`);
  matches.forEach((inv, idx) => {
    console.log(
      `  ${idx + 1}. ${inv.invoiceNumber} - ${inv.customerName} (${
        inv.invoiceDate
      })`
    );
  });
  return matches;
};

// Function to list all invoices
window.debugListAllInvoices = async function () {
  console.log("📋 DEBUG: Listing all invoices...");
  const invoices = await getAllInvoices();
  console.log(`Total: ${invoices.length} invoices`);
  invoices.forEach((inv, idx) => {
    console.log(
      `${idx + 1}. ${inv.invoiceNumber} - ${inv.customerName} (${
        inv.invoiceDate
      })`
    );
  });
  return invoices;
};

// Auto-check on page load
console.log("🔧 Debug functions available:");
console.log("  - debugCheckInvoices(['INV-17122025-006', 'INV-18112025-004'])");
console.log("  - debugSearchInvoices('17122025')");
console.log("  - debugListAllInvoices()");

// Auto-save draft invoice every 1 minute
let lastAutoSaveData = null;

async function autoSaveDraft() {
  try {
    // Check if we're on the invoice page
    const invoiceDateEl = document.getElementById("invoice-date");
    const invoiceNumberEl = document.getElementById("invoice-number");
    const customerNameEl = document.getElementById("customer-name");

    if (!invoiceDateEl || !invoiceNumberEl || !customerNameEl) {
      // Not on invoice page, skip autosave
      return;
    }

    // Collect current form data
    const currentData = collectInvoiceData();

    // Skip if no invoice number (empty form)
    if (!currentData.invoiceNumber || !currentData.invoiceNumber.trim()) {
      return;
    }

    // Skip if data hasn't changed
    const currentDataStr = JSON.stringify(currentData);
    if (lastAutoSaveData === currentDataStr) {
      return;
    }

    // Save to localStorage as draft
    localStorage.setItem("invoice_draft_autosave", currentDataStr);
    localStorage.setItem(
      "invoice_draft_autosave_timestamp",
      new Date().toISOString()
    );
    lastAutoSaveData = currentDataStr;

    console.log(
      `💾 Auto-saved draft: ${
        currentData.invoiceNumber
      } at ${new Date().toLocaleTimeString()}`
    );
  } catch (error) {
    console.error("Auto-save error:", error);
  }
}

// Function to restore draft if available
async function restoreDraft() {
  try {
    const draftData = localStorage.getItem("invoice_draft_autosave");
    const draftTimestamp = localStorage.getItem(
      "invoice_draft_autosave_timestamp"
    );

    if (!draftData || !draftTimestamp) {
      return;
    }

    // Check if draft is less than 24 hours old
    const draftDate = new Date(draftTimestamp);
    const now = new Date();
    const hoursDiff = (now - draftDate) / (1000 * 60 * 60);

    if (hoursDiff > 24) {
      // Draft too old, clear it
      localStorage.removeItem("invoice_draft_autosave");
      localStorage.removeItem("invoice_draft_autosave_timestamp");
      return;
    }

    const confirmed = await modernConfirm(
      `💾 Ditemukan draft yang tersimpan otomatis dari:<br><br>
      <strong>${draftDate.toLocaleString("id-ID")}</strong><br><br>
      Apakah Anda ingin memulihkan draft ini?`,
      "Pulihkan Draft",
      "Ya, Pulihkan",
      "Tidak"
    );

    if (confirmed) {
      const data = JSON.parse(draftData);
      fillInvoiceData(data);
      await modernAlert("✅ Draft berhasil dipulihkan!", "Sukses", "success");
    } else {
      // User declined, clear the draft
      localStorage.removeItem("invoice_draft_autosave");
      localStorage.removeItem("invoice_draft_autosave_timestamp");
    }
  } catch (error) {
    console.error("Error restoring draft:", error);
  }
}

// NOTE: Auto-save draft has been removed.
// Export reminder has been disabled per user request.

// === CONNECTION STATUS & SYNC INDICATOR ===
// Menampilkan status koneksi dan pending sync di header

function updateConnectionStatus() {
  const statusEl = document.getElementById('connection-status');
  if (!statusEl) return;
  
  const isOnline = navigator.onLine;
  const iconEl = statusEl.querySelector('.status-icon');
  const textEl = statusEl.querySelector('.status-text');
  
  // Remove existing pending count
  const existingCount = statusEl.querySelector('.pending-count');
  if (existingCount) existingCount.remove();
  
  if (!isOnline) {
    statusEl.className = 'connection-status offline';
    if (iconEl) iconEl.textContent = '●';
    if (textEl) textEl.textContent = 'Offline';
    statusEl.title = 'Tidak ada koneksi internet. Data akan disimpan lokal dan di-sync saat online.';
  } else {
    // Check pending sync items
    if (typeof PendingSyncQueue !== 'undefined') {
      PendingSyncQueue.getPendingItems().then(pendingItems => {
        if (pendingItems.length > 0) {
          statusEl.className = 'connection-status pending';
          if (iconEl) iconEl.textContent = '↻';
          if (textEl) textEl.textContent = 'Syncing';
          
          const countEl = document.createElement('span');
          countEl.className = 'pending-count';
          countEl.textContent = pendingItems.length;
          statusEl.appendChild(countEl);
          
          statusEl.title = `${pendingItems.length} item menunggu sync ke Firebase. Klik untuk sync sekarang.`;
        } else {
          statusEl.className = 'connection-status online';
          if (iconEl) iconEl.textContent = '●';
          if (textEl) textEl.textContent = 'Online';
          statusEl.title = 'Semua data sudah tersinkronisasi';
        }
      });
    } else {
      statusEl.className = 'connection-status online';
      if (iconEl) iconEl.textContent = '●';
      if (textEl) textEl.textContent = 'Online';
      statusEl.title = 'Terhubung ke internet';
    }
  }
}

// Click handler for connection status
document.addEventListener('DOMContentLoaded', () => {
  const statusEl = document.getElementById('connection-status');
  if (statusEl) {
    statusEl.addEventListener('click', async () => {
      if (!navigator.onLine) {
        await modernAlert(
          '📴 <b>Mode Offline</b><br><br>' +
          'Tidak ada koneksi internet.<br>' +
          'Data akan disimpan ke IndexedDB lokal dan otomatis di-sync ke Firebase saat online kembali.',
          'Status Koneksi',
          'warning'
        );
        return;
      }
      
      if (typeof PendingSyncQueue !== 'undefined') {
        const stats = await PendingSyncQueue.getStats();
        
        if (stats.pending > 0) {
          const confirmed = await modernConfirm(
            `📊 <b>Status Sync</b><br><br>` +
            `• Pending: <b>${stats.pending}</b> item<br>` +
            `• Failed: <b>${stats.failed}</b> item<br>` +
            `• Completed: <b>${stats.completed}</b> item<br><br>` +
            `Sync semua data sekarang?`,
            'Sync Data',
            'Ya, Sync Sekarang',
            'Nanti Saja'
          );
          
          if (confirmed) {
            statusEl.className = 'connection-status syncing';
            const iconEl = statusEl.querySelector('.status-icon');
            const textEl = statusEl.querySelector('.status-text');
            if (iconEl) iconEl.textContent = '↻';
            if (textEl) textEl.textContent = 'Syncing...';
            
            const result = await PendingSyncQueue.forceSyncAll();
            
            if (result.success) {
              await modernAlert(
                `✅ <b>Sync Berhasil!</b><br><br>` +
                `• Synced: ${result.synced} item<br>` +
                `• Failed: ${result.failed} item`,
                'Sync Complete',
                result.failed > 0 ? 'warning' : 'success'
              );
            }
            
            updateConnectionStatus();
          }
        } else {
          await modernAlert(
            '✅ <b>Semua Data Tersinkronisasi</b><br><br>' +
            'Tidak ada data yang menunggu untuk di-sync ke Firebase.',
            'Status Sync',
            'success'
          );
        }
      }
    });
  }
  
  // Initial status update
  setTimeout(updateConnectionStatus, 1500);
});

// Listen for online/offline events
window.addEventListener('online', () => {
  console.log('🌐 Connection restored');
  updateConnectionStatus();
  
  // Auto-trigger sync after coming online
  if (typeof PendingSyncQueue !== 'undefined') {
    setTimeout(() => {
      PendingSyncQueue.processQueue();
      updateConnectionStatus();
    }, 2000);
  }
});

window.addEventListener('offline', () => {
  console.log('📴 Connection lost');
  updateConnectionStatus();
});

// Update status periodically
setInterval(updateConnectionStatus, 30000);

console.log('✅ Connection status indicator initialized');
