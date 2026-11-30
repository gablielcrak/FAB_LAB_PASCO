/* ==========================================================================
   CONFIGURACIÓN DE SUPABASE Y PAGOS (Reemplaza con tus credenciales reales)
   ========================================================================== */
const SUPABASE_URL = "https://qwlgeohyjjgzkaserznk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_8h0MU4A7j7_yA8Xl7GXebQ_n-qATjUI";

const supabaseClient =
  window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("TU-PROYECTO")
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const WHATSAPP_NUMBER = "51938500836";
const YAPE_PHONE_DISPLAY = "938 500 836";
const YAPE_QR_IMAGE = "assets/qr-yape.png";

// Pega aquí el texto exacto que leíste de tu propio QR de Yape (comienza con 000201...):
const YAPE_BASE_PAYLOAD = "0002010102113932011eb4ea658c527786441dce963ca88a5204561153036045802PE5906YAPERO6004Lima6304E94D";

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initThemeToggle();
  initSessionUI();
  initCart();
  initYapeCheckout();
  initStoreFilters();
  initPasswordToggles();
  initRegisterForm();
  initLoginForm();
  initContactForm();
  initAdminPanel();
});

/* ==========================================================================
   1. MENÚ RESPONSIVO MÓVIL (☰)
   ========================================================================== */
function initMobileMenu() {
  const menuToggle = document.querySelector(".menu-toggle");
  const siteHeader = document.querySelector(".site-header");

  if (!menuToggle || !siteHeader) return;

  menuToggle.addEventListener("click", () => {
    siteHeader.classList.toggle("open");
  });

  siteHeader.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => {
      siteHeader.classList.remove("open");
    });
  });
}

/* ==========================================================================
   2. CAMBIO DE TEMA (MODO OSCURO / MODO CLARO)
   ========================================================================== */
function initThemeToggle() {
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("fablab_theme");

  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    if (themeToggle) themeToggle.textContent = "☀️";
  }

  if (!themeToggle) return;

  themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light-mode");
    localStorage.setItem("fablab_theme", isLight ? "light" : "dark");
    themeToggle.textContent = isLight ? "☀️" : "🌙";
  });
}

/* ==========================================================================
   3. GESTIÓN DE SESIÓN DE USUARIO EN EL HEADER
   ========================================================================== */
function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("fablab_user"));
  } catch {
    return null;
  }
}

function initSessionUI() {
  const user = getCurrentUser();
  const adminNavLink = document.getElementById("adminNavLink");
  const authContainer = document.querySelector(".auth");

  if (user && user.es_admin && adminNavLink) {
    adminNavLink.style.display = "inline-block";
  }

  if (user && authContainer) {
    const loginLink = authContainer.querySelector('a[href="login.html"]');
    const registerLink = authContainer.querySelector('a[href="registro.html"]');

    if (loginLink) loginLink.remove();
    if (registerLink) registerLink.remove();

    const userChip = document.createElement("span");
    userChip.className = "user-chip";
    userChip.textContent = `Hola, ${user.nombre.split(" ")[0]}`;

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.className = "btn btn-ghost";
    logoutBtn.textContent = "Salir";
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("fablab_user");
      window.location.href = "index.html";
    });

    authContainer.appendChild(userChip);
    authContainer.appendChild(logoutBtn);
  }
}

/* ==========================================================================
   4. CARRITO DE COMPRAS LATERAL (DRAWER) Y PEDIDO POR WHATSAPP
   ========================================================================== */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("fablab_cart")) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("fablab_cart", JSON.stringify(cart));
  renderCart();
}

function initCart() {
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartDrawer = document.getElementById("cartDrawer");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const openDrawer = () => {
    if (cartDrawer) cartDrawer.classList.add("active");
    if (cartOverlay) cartOverlay.classList.add("active");
  };

  const closeDrawer = () => {
    if (cartDrawer) cartDrawer.classList.remove("active");
    if (cartOverlay) cartOverlay.classList.remove("active");
  };

  if (openCartBtn) openCartBtn.addEventListener("click", openDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener("click", closeDrawer);
  if (cartOverlay) cartOverlay.addEventListener("click", closeDrawer);

  document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const title = btn.dataset.title || btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      const img = btn.dataset.img || "assets/logo.svg";

      const cart = getCart();
      const existing = cart.find((item) => item.id === id);

      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id, title, price, img, qty: 1 });
      }

      saveCart(cart);
      openDrawer();
    });
  });

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      saveCart([]);
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length === 0) {
        alert("Tu carrito está vacío.");
        return;
      }

      let total = 0;
      let message = "Hola *Fab Lab Pasco*, quisiera realizar el siguiente pedido:%0A%0A";

      cart.forEach((item) => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        message += `• ${item.qty}x ${item.title} — S/ ${subtotal.toFixed(2)}%0A`;
      });

      message += `%0A*Total estimado:* S/ ${total.toFixed(2)}`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
    });
  }

  renderCart();
}

function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  const countEl = document.getElementById("cartCount");
  const totalEl = document.getElementById("cartTotal");
  const cart = getCart();

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  if (countEl) countEl.textContent = totalItems;
  if (totalEl) totalEl.textContent = `S/ ${totalAmount.toFixed(2)}`;
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío.</p>';
    return;
  }

  container.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.title}">
        <div class="cart-item-details">
          <h4>${item.title}</h4>
          <span class="price">S/ ${(item.price * item.qty).toFixed(2)}</span>
          <div class="cart-item-qty">
            <button class="qty-btn" type="button" data-action="dec" data-index="${index}">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" type="button" data-action="inc" data-index="${index}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" type="button" data-action="rem" data-index="${index}" title="Eliminar">&times;</button>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.index, 10);
      const action = btn.dataset.action;
      const updatedCart = getCart();

      if (action === "inc") updatedCart[idx].qty += 1;
      if (action === "dec") {
        updatedCart[idx].qty -= 1;
        if (updatedCart[idx].qty <= 0) updatedCart.splice(idx, 1);
      }
      if (action === "rem") updatedCart.splice(idx, 1);

      saveCart(updatedCart);
    });
  });
}

/* ==========================================================================
   4B. PAGO DINÁMICO CON QR DE YAPE (CARGA AUTOMÁTICA DEL MONTO DEL CARRITO)
   ========================================================================== */
function buildDynamicYapeQR(basePayload, amount) {
  if (!basePayload || basePayload.includes("PEGA_AQUI")) return "";

  const formattedAmount = Number(amount).toFixed(2);
  const amountTag = `54${String(formattedAmount.length).padStart(2, "0")}${formattedAmount}`;

  // Quitar CRC anterior (6304XXXX) y cambiar QR estático (010211) a dinámico (010212)
  let raw = basePayload.replace(/6304[0-9A-Fa-f]{4}$/, "").replace("010211", "010212");

  // Reemplazar o insertar el tag 54 (monto) justo después de la moneda en Soles (5303604)
  raw = raw.replace(/54\d{2}\d+(\.\d+)?/, "");
  if (raw.includes("5303604")) {
    raw = raw.replace("5303604", `5303604${amountTag}`);
  } else {
    raw += amountTag;
  }

  // Recalcular firma de seguridad CRC-16/CCITT-FALSE requerida por Yape
  const payloadWithCrcHeader = raw + "6304";
  const crc = computeCRC16(payloadWithCrcHeader);
  return payloadWithCrcHeader + crc;
}

function computeCRC16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function initYapeCheckout() {
  const cartFooter = document.querySelector(".cart-footer");
  if (!cartFooter) return;

  if (!document.getElementById("payYapeBtn")) {
    const yapeBtnWrap = document.createElement("div");
    yapeBtnWrap.style.marginTop = "10px";
    yapeBtnWrap.innerHTML = `
      <button class="btn btn-solid" id="payYapeBtn" type="button"
        style="width:100%; background:#742284; border-color:#742284; color:#ffffff; font-weight:700;">
        📱 Pagar con Yape
      </button>
    `;
    cartFooter.appendChild(yapeBtnWrap);
  }

  if (!document.getElementById("yapeModal")) {
    const modalHTML = `
      <div class="cart-overlay" id="yapeOverlay" style="z-index:1000;"></div>
      <div id="yapeModal" style="display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); background:#141414; border:1px solid rgba(255,255,255,0.16); border-radius:20px; padding:24px 20px; max-width:360px; width:92%; z-index:1001; text-align:center; color:#ffffff; box-shadow:0 24px 48px rgba(0,0,0,0.65);">
        <span style="display:inline-block; background:#742284; color:#fff; font-size:11px; font-weight:700; letter-spacing:1px; padding:4px 12px; border-radius:999px; margin-bottom:10px;">PAGO RÁPIDO YAPE</span>
        <h3 style="font-family:var(--serif); font-size:22px; margin-bottom:6px;">Escanea con Yape</h3>
        <p style="font-size:13px; color:#cbd5e0; margin-bottom:14px;">El monto exacto de tu carrito aparecerá listo para confirmar en tu app:</p>

        <div style="background:#ffffff; padding:12px; border-radius:16px; display:inline-block; margin-bottom:12px;">
          <img id="yapeQrImg" src="${YAPE_QR_IMAGE}" alt="QR Yape Fab Lab Pasco"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            style="width:200px; height:200px; object-fit:contain; border-radius:8px;">
          <div style="display:none; width:200px; height:200px; align-items:center; justify-content:center; flex-direction:column; color:#111; font-size:12px; padding:10px;">
            <strong style="font-size:15px; color:#742284; margin-bottom:6px;">YAPE DIRECTO</strong>
            <span>Yapea al número:</span>
            <strong style="font-size:16px; margin-top:4px;">${YAPE_PHONE_DISPLAY}</strong>
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:center; gap:8px; margin-bottom:8px;">
          <span style="font-size:17px; font-weight:700; letter-spacing:0.5px;">${YAPE_PHONE_DISPLAY}</span>
          <button type="button" id="copyYapeNumBtn" class="btn btn-ghost btn-sm" style="height:26px; padding:0 10px;">Copiar</button>
        </div>

        <p style="font-size:14px; color:#a0aec0; margin-bottom:18px;">
          Monto a transferir: <strong id="yapeAmount" style="color:#48bb78; font-size:18px;">S/ 0.00</strong>
        </p>

        <div style="display:flex; gap:8px;">
          <button class="btn btn-ghost" id="closeYapeBtn" type="button" style="flex:1;">Cerrar</button>
          <button class="btn btn-solid" id="confirmYapeWaBtn" type="button" style="flex:1.4; background:#25D366; border-color:#25D366; color:#111;">
            Enviar Captura
          </button>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", modalHTML);
  }

  const payYapeBtn = document.getElementById("payYapeBtn");
  const yapeModal = document.getElementById("yapeModal");
  const yapeOverlay = document.getElementById("yapeOverlay");
  const closeYapeBtn = document.getElementById("closeYapeBtn");
  const copyYapeNumBtn = document.getElementById("copyYapeNumBtn");
  const confirmYapeWaBtn = document.getElementById("confirmYapeWaBtn");
  const yapeAmount = document.getElementById("yapeAmount");
  const yapeQrImg = document.getElementById("yapeQrImg");

  const closeYapeModal = () => {
    yapeModal.style.display = "none";
    yapeOverlay.classList.remove("active");
  };

  payYapeBtn.addEventListener("click", () => {
    const cart = getCart();
    if (cart.length === 0) {
      alert("Agrega al menos un producto al carrito antes de pagar con Yape.");
      return;
    }

    const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    yapeAmount.textContent = `S/ ${totalAmount.toFixed(2)}`;

    // Generar QR dinámico con el monto exacto si YAPE_BASE_PAYLOAD está configurado
    const dynamicPayload = buildDynamicYapeQR(YAPE_BASE_PAYLOAD, totalAmount);
    yapeQrImg.style.display = "block";
    if (yapeQrImg.nextElementSibling) {
      yapeQrImg.nextElementSibling.style.display = "none";
    }

    if (dynamicPayload) {
      yapeQrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(dynamicPayload)}`;
    } else {
      yapeQrImg.src = YAPE_QR_IMAGE;
    }

    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");
    if (cartDrawer) cartDrawer.classList.remove("active");
    if (cartOverlay) cartOverlay.classList.remove("active");

    yapeModal.style.display = "block";
    yapeOverlay.classList.add("active");
  });

  closeYapeBtn.addEventListener("click", closeYapeModal);
  yapeOverlay.addEventListener("click", closeYapeModal);

  copyYapeNumBtn.addEventListener("click", () => {
    navigator.clipboard.writeText("938500836").then(() => {
      copyYapeNumBtn.textContent = "¡Copiado!";
      setTimeout(() => {
        copyYapeNumBtn.textContent = "Copiar";
      }, 1500);
    });
  });

  confirmYapeWaBtn.addEventListener("click", () => {
    const cart = getCart();
    let total = 0;
    let message = "Hola *Fab Lab Pasco*, ya realicé el pago por *Yape* 📱💜.%0A%0A*Detalle de mi pedido:*%0A";

    cart.forEach((item) => {
      const subtotal = item.price * item.qty;
      total += subtotal;
      message += `• ${item.qty}x ${item.title} — S/ ${subtotal.toFixed(2)}%0A`;
    });

    message += `%0A*Monto yapeado:* S/ ${total.toFixed(2)}%0A_(Adjunto captura de mi comprobante Yape)_`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
    closeYapeModal();
  });
}

/* ==========================================================================
   5. FILTROS DE CATÁLOGO EN TIENDA (COMPRAS.HTML)
   ========================================================================== */
function initStoreFilters() {
  const filterBtns = document.querySelectorAll(".filter-tabs .filter-btn");
  const productCards = document.querySelectorAll("#productsGrid .product-card");

  if (filterBtns.length === 0 || productCards.length === 0) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const category = btn.dataset.filter;
      productCards.forEach((card) => {
        if (category === "all" || card.dataset.category === category) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

/* ==========================================================================
   6. MOSTRAR / OCULTAR CONTRASEÑA (LOGIN Y REGISTRO)
   ========================================================================== */
function initPasswordToggles() {
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrap = btn.closest(".password-wrap");
      const input = wrap ? wrap.querySelector("input") : null;
      if (!input) return;

      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.style.opacity = isPassword ? "1" : "0.7";
    });
  });
}

/* ==========================================================================
   7. REGISTRO DE USUARIOS (SUPABASE: TABLA "usuarios")
   ========================================================================== */
function initRegisterForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  const msgEl = document.getElementById("formMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = document.getElementById("regNombre").value.trim();
    const correo = document.getElementById("regCorreo").value.trim().toLowerCase();
    const clave = document.getElementById("regClave").value.trim();

    if (!supabaseClient) {
      showMsg(msgEl, "Configura SUPABASE_URL y SUPABASE_ANON_KEY en js/main.js", "err");
      return;
    }

    showMsg(msgEl, "Registrando cuenta...", "");

    const { data: existing } = await supabaseClient
      .from("usuarios")
      .select("id")
      .eq("correo", correo)
      .maybeSingle();

    if (existing) {
      showMsg(msgEl, "Este correo ya se encuentra registrado.", "err");
      return;
    }

    const { error } = await supabaseClient.from("usuarios").insert([
      { nombre, correo, clave, es_admin: false }
    ]);

    if (error) {
      showMsg(msgEl, "Error al registrar: " + error.message, "err");
      return;
    }

    showMsg(msgEl, "Cuenta creada correctamente. Redirigiendo...", "ok");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);
  });
}

/* ==========================================================================
   8. INICIO DE SESIÓN (SUPABASE: TABLA "usuarios")
   ========================================================================== */
function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const msgEl = document.getElementById("formMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const correo = document.getElementById("loginCorreo").value.trim().toLowerCase();
    const clave = document.getElementById("loginClave").value.trim();

    if (!supabaseClient) {
      showMsg(msgEl, "Configura SUPABASE_URL y SUPABASE_ANON_KEY en js/main.js", "err");
      return;
    }

    showMsg(msgEl, "Verificando credenciales...", "");

    const { data, error } = await supabaseClient
      .from("usuarios")
      .select("id, nombre, correo, es_admin")
      .eq("correo", correo)
      .eq("clave", clave)
      .maybeSingle();

    if (error) {
      showMsg(msgEl, "Error de conexión: " + error.message, "err");
      return;
    }

    if (!data) {
      showMsg(msgEl, "Correo o contraseña incorrectos.", "err");
      return;
    }

    localStorage.setItem("fablab_user", JSON.stringify(data));
    showMsg(msgEl, `Bienvenido, ${data.nombre}. Redirigiendo...`, "ok");

    setTimeout(() => {
      window.location.href = data.es_admin ? "admin.html" : "index.html";
    }, 900);
  });
}

/* ==========================================================================
   9. FORMULARIO DE CONTACTO (SUPABASE: TABLA "contacto_mensajes")
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const msgEl = document.getElementById("formMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();

    if (!supabaseClient) {
      showMsg(msgEl, "Configura SUPABASE_URL y SUPABASE_ANON_KEY en js/main.js", "err");
      return;
    }

    showMsg(msgEl, "Enviando mensaje...", "");

    const { error } = await supabaseClient
      .from("contacto_mensajes")
      .insert([{ nombre, correo, mensaje }]);

    if (error) {
      showMsg(msgEl, "No se pudo enviar el mensaje: " + error.message, "err");
      return;
    }

    showMsg(msgEl, "¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.", "ok");
    form.reset();
  });
}

/* ==========================================================================
   10. PANEL DE ADMINISTRACIÓN (USUARIOS Y MENSAJES DE CONTACTO)
   ========================================================================== */
function initAdminPanel() {
  const usersTableBody = document.getElementById("usuariosTableBody");
  const contactsTableBody = document.getElementById("contactosTableBody");

  if (!usersTableBody && !contactsTableBody) return;

  const currentUser = getCurrentUser();
  if (!currentUser || !currentUser.es_admin) {
    if (usersTableBody) {
      usersTableBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center; color:#ff8b8b;">Acceso denegado. Inicia sesión como administrador.</td></tr>';
    }
    if (contactsTableBody) {
      contactsTableBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center; color:#ff8b8b;">Acceso denegado. Inicia sesión como administrador.</td></tr>';
    }
    return;
  }

  const editCard = document.getElementById("editUserCard");
  const editForm = document.getElementById("editUserForm");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const editFormMsg = document.getElementById("editFormMsg");
  const refreshUsersBtn = document.getElementById("refreshUsersBtn");
  const refreshContactsBtn = document.getElementById("refreshContactsBtn");

  async function loadUsuarios() {
    if (!usersTableBody) return;
    if (!supabaseClient) {
      usersTableBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;">Configura tus credenciales de Supabase en js/main.js</td></tr>';
      return;
    }

    usersTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Cargando usuarios...</td></tr>';

    const { data, error } = await supabaseClient
      .from("usuarios")
      .select("id, nombre, correo, es_admin")
      .order("id", { ascending: true });

    if (error) {
      usersTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#ff8b8b;">Error: ${error.message}</td></tr>`;
      return;
    }

    if (!data || data.length === 0) {
      usersTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No hay usuarios registrados.</td></tr>';
      return;
    }

    usersTableBody.innerHTML = data
      .map(
        (u) => `
        <tr>
          <td>${u.id}</td>
          <td>${escapeHTML(u.nombre)}</td>
          <td>${escapeHTML(u.correo)}</td>
          <td>
            <span class="badge-role ${u.es_admin ? "admin" : "user"}">
              ${u.es_admin ? "Admin" : "Usuario"}
            </span>
          </td>
          <td style="display:flex; gap:8px;">
            <button class="btn btn-ghost btn-sm edit-user-btn" type="button"
              data-id="${u.id}"
              data-nombre="${escapeHTML(u.nombre)}"
              data-correo="${escapeHTML(u.correo)}"
              data-admin="${u.es_admin}">
              Editar
            </button>
            <button class="btn btn-ghost btn-sm delete-user-btn" type="button"
              style="border-color:#ff6b6b; color:#ff6b6b;"
              data-id="${u.id}">
              Eliminar
            </button>
          </td>
        </tr>
      `
      )
      .join("");

    usersTableBody.querySelectorAll(".edit-user-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("editUserId").value = btn.dataset.id;
        document.getElementById("editNombre").value = btn.dataset.nombre;
        document.getElementById("editCorreo").value = btn.dataset.correo;
        document.getElementById("editClave").value = "";
        document.getElementById("editEsAdmin").checked = btn.dataset.admin === "true";
        editFormMsg.textContent = "";
        editCard.style.display = "block";
        editCard.scrollIntoView({ behavior: "smooth" });
      });
    });

    usersTableBody.querySelectorAll(".delete-user-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        if (String(id) === String(currentUser.id)) {
          alert("No puedes eliminar tu propio usuario administrador activo.");
          return;
        }
        if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;

        const { error: delError } = await supabaseClient.from("usuarios").delete().eq("id", id);
        if (delError) {
          alert("Error al eliminar: " + delError.message);
        } else {
          loadUsuarios();
        }
      });
    });
  }

  async function loadContactos() {
    if (!contactsTableBody) return;
    if (!supabaseClient) {
      contactsTableBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;">Configura tus credenciales de Supabase en js/main.js</td></tr>';
      return;
    }

    contactsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Cargando mensajes...</td></tr>';

    const { data, error } = await supabaseClient
      .from("contacto_mensajes")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      contactsTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#ff8b8b;">Error: ${error.message}</td></tr>`;
      return;
    }

    if (!data || data.length === 0) {
      contactsTableBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;">No hay mensajes de contacto recibidos todavía.</td></tr>';
      return;
    }

    contactsTableBody.innerHTML = data
      .map((m) => {
        const fecha = m.created_at
          ? new Date(m.created_at).toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })
          : `#${m.id}`;

        const subject = encodeURIComponent("Respuesta Fab Lab Pasco - Consulta de Proyecto");
        const body = encodeURIComponent(`Hola ${m.nombre},\n\nGracias por escribir a Fab Lab Pasco respecto a tu consulta:\n"${m.mensaje}"\n\n`);

        return `
          <tr>
            <td style="white-space:nowrap;">${fecha}</td>
            <td><strong>${escapeHTML(m.nombre)}</strong></td>
            <td><a href="mailto:${escapeHTML(m.correo)}?subject=${subject}&body=${body}" style="text-decoration:underline;">${escapeHTML(m.correo)}</a></td>
            <td style="max-width:340px; line-height:1.5;">${escapeHTML(m.mensaje)}</td>
            <td style="display:flex; gap:8px; flex-wrap:wrap;">
              <a class="btn btn-solid btn-sm" href="mailto:${escapeHTML(m.correo)}?subject=${subject}&body=${body}">
                Responder
              </a>
              <button class="btn btn-ghost btn-sm delete-contact-btn" type="button"
                style="border-color:#ff6b6b; color:#ff6b6b;"
                data-id="${m.id}">
                Eliminar
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    contactsTableBody.querySelectorAll(".delete-contact-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        if (!confirm("¿Eliminar este mensaje de contacto?")) return;

        const { error: delError } = await supabaseClient
          .from("contacto_mensajes")
          .delete()
          .eq("id", id);

        if (delError) {
          alert("Error al eliminar mensaje: " + delError.message);
        } else {
          loadContactos();
        }
      });
    });
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", () => {
      editCard.style.display = "none";
    });
  }

  if (editForm) {
    editForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("editUserId").value;
      const nombre = document.getElementById("editNombre").value.trim();
      const correo = document.getElementById("editCorreo").value.trim().toLowerCase();
      const nuevaClave = document.getElementById("editClave").value.trim();
      const es_admin = document.getElementById("editEsAdmin").checked;

      const updates = { nombre, correo, es_admin };
      if (nuevaClave) updates.clave = nuevaClave;

      const { error } = await supabaseClient.from("usuarios").update(updates).eq("id", id);

      if (error) {
        showMsg(editFormMsg, "Error al actualizar: " + error.message, "err");
        return;
      }

      showMsg(editFormMsg, "Usuario actualizado correctamente.", "ok");
      setTimeout(() => {
        editCard.style.display = "none";
        loadUsuarios();
      }, 800);
    });
  }

  if (refreshUsersBtn) refreshUsersBtn.addEventListener("click", loadUsuarios);
  if (refreshContactsBtn) refreshContactsBtn.addEventListener("click", loadContactos);

  loadUsuarios();
  loadContactos();
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showMsg(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = "msg" + (type ? " " + type : "");
}