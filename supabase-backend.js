"use strict";

(() => {
  const config = window.AWN_BACKEND_CONFIG || {};
  const supabaseUrl = String(config.supabaseUrl || "").trim();
  const publishableKey = String(config.supabasePublishableKey || "").trim();
  const configured = Boolean(supabaseUrl || publishableKey);

  if (!configured) return;

  let client;
  let backendReady = false;
  let managerSignedIn = false;
  let pendingOrder = false;
  let previewImageFile = null;
  let previewLogoFile = null;
  let productImageRead = 0;
  let logoImageRead = 0;

  const statusElement = byId("backend-status");
  const setStatus = (message) => {
    statusElement.textContent = message;
    statusElement.hidden = !message;
  };
  const reportFailure = (message, error) => {
    console.error(message, error);
    showToast(message);
  };
  const showError = (element, error) => {
    element.disabled = false;
    console.error("AWN backend request failed:", error);
    showToast(error.message || "The request could not be completed. Please try again.");
  };
  const cleanPhone = (value) => String(value || "").replace(/\D/g, "");
  const isManager = (user) => user?.app_metadata?.role === "manager";
  const openLocalProductEditor = openProductEditor;
  openProductEditor = (product = null) => {
    productImageRead += 1;
    previewImageFile = null;
    openLocalProductEditor(product);
  };

  function hasSavedLocalChanges() {
    try {
      return Boolean(localStorage.getItem(storage.catalog) || localStorage.getItem(storage.settings));
    } catch (error) {
      console.error("Unable to check for saved local catalogue changes:", error);
      return false;
    }
  }

  function showManagerControls() {
    byId("catalog-manage").hidden = !managerSignedIn;
    byId("add-book-open").hidden = true;
    byId("orders-open").hidden = !managerSignedIn;
    byId("admin-signout").hidden = !managerSignedIn;
    byId("reset-catalog").hidden = true;
    if (!managerSignedIn && isManageMode) setManageMode(false);
  }

  function rowToProduct(row) {
    return {
      id: row.id,
      title: row.title,
      category: row.category,
      level: row.level || "",
      subject: row.subject || "",
      description: row.description || "",
      price: row.price == null ? null : Number(row.price),
      stock: row.stock == null ? null : Number(row.stock),
      image: row.image_url || "",
      color: row.color || "#4169e1",
      sortOrder: row.sort_order
    };
  }

  function productToRow(product) {
    return {
      id: product.id,
      title: product.title,
      category: product.category,
      level: product.level || "",
      subject: product.subject || "",
      description: product.description || "",
      price: product.price,
      stock: product.stock,
      image_url: product.image || "",
      color: product.color || "#4169e1",
      sort_order: Number.isInteger(product.sortOrder) ? product.sortOrder : 0
    };
  }

  function renderAdminState() {
    showManagerControls();
    if (managerSignedIn && byId("manager-login-dialog").open) {
      byId("manager-login-dialog").close();
      byId("manager-login-form").reset();
      showToast("Manager signed in.");
    }
  }

  async function loadSharedData() {
    setStatus("Connecting to the shared bookshop…");
    byId("product-grid").hidden = true;
    byId("empty-state").hidden = true;
    byId("checkout-button").disabled = true;

    const [bookResult, settingsResult] = await Promise.all([
      client.from("books").select("*").order("sort_order").order("title"),
      client.from("store_settings").select("*").eq("id", "main").maybeSingle()
    ]);

    if (bookResult.error) throw bookResult.error;
    if (settingsResult.error) throw settingsResult.error;
    products = (bookResult.data || []).map(rowToProduct);
    if (settingsResult.data) {
      settings = {
        name: settingsResult.data.company_name,
        phone: settingsResult.data.whatsapp_phone || "",
        logo: settingsResult.data.logo_url || ""
      };
    }

    backendReady = true;
    byId("checkout-button").disabled = false;
    renderAll();
    setStatus("");
  }

  async function loadManagerSession(session) {
    managerSignedIn = isManager(session?.user);
    renderAdminState();
    if (session?.user && !managerSignedIn) {
      const { error } = await client.auth.signOut();
      if (error) console.error("Unable to end a non-manager session:", error);
      showToast("This account does not have AWN manager access.");
    }
  }

  async function uploadImage(dataUrl, folder) {
    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error("The selected image could not be prepared.");
    const file = await response.blob();
    const path = `${folder}/${crypto.randomUUID()}.jpg`;
    const { error } = await client.storage.from("awn-assets").upload(path, file, {
      cacheControl: "31536000",
      contentType: "image/jpeg",
      upsert: false
    });
    if (error) throw error;
    const { data } = client.storage.from("awn-assets").getPublicUrl(path);
    return { url: data.publicUrl, path };
  }

  async function removeStoredImage(publicUrl) {
    const prefix = `${supabaseUrl}/storage/v1/object/public/awn-assets/`;
    if (!publicUrl?.startsWith(prefix)) return;
    const path = decodeURIComponent(publicUrl.slice(prefix.length));
    const { error } = await client.storage.from("awn-assets").remove([path]);
    if (error) console.error("Unable to clean up an unused store image:", error);
  }

  async function saveBook(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!backendReady || !managerSignedIn) {
      showToast("Please sign in as an AWN manager before saving books.");
      return;
    }

    const saveButton = byId("product-form").querySelector('[type="submit"]');
    saveButton.disabled = true;
    let uploadedPath = "";
    try {
      const id = byId("product-id").value || normalizeProductId(byId("product-title").value);
      const existing = products.find((product) => product.id === id);
      const priceValue = byId("product-price").value;
      const stockValue = byId("product-stock").value;
      const stock = stockValue === "" ? null : Number(stockValue);
      if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
        throw new Error("Enter a whole number of zero or more for stock, or leave it blank.");
      }

      let image = previewImage;
      if (previewImageFile && image.startsWith("data:image/")) {
        const uploaded = await uploadImage(image, "book-covers");
        image = uploaded.url;
        uploadedPath = uploaded.path;
      }

      const product = {
        id,
        title: byId("product-title").value.trim(),
        category: byId("product-category").value,
        level: byId("product-level").value.trim(),
        subject: byId("product-subject").value.trim(),
        price: priceValue === "" ? null : Number(priceValue),
        stock,
        description: byId("product-description").value.trim(),
        image,
        color: existing?.color || ["#4169e1", "#a86d4e", "#526e80", "#927b47"][products.length % 4],
        sortOrder: existing?.sortOrder ?? (Math.min(0, ...products.map((item) => item.sortOrder || 0)) - 1)
      };
      if (!product.title || (product.price !== null && (!Number.isFinite(product.price) || product.price < 0))) {
        throw new Error("Enter a book title and a valid non-negative price, or leave the price blank.");
      }

      const { error } = await client.from("books").upsert(productToRow(product));
      if (error) throw error;
      products = existing
        ? products.map((item) => item.id === id ? product : item)
        : [product, ...products];
      if (existing?.image && existing.image !== product.image) await removeStoredImage(existing.image);
      renderAll();
      previewImageFile = null;
      byId("product-dialog").close();
      showToast(existing ? "Book details saved for all visitors." : "Book added to the shared catalogue.");
    } catch (error) {
      if (uploadedPath) {
        const { error: cleanupError } = await client.storage.from("awn-assets").remove([uploadedPath]);
        if (cleanupError) console.error("Unable to remove the unused uploaded cover:", cleanupError);
      }
      showError(saveButton, error);
    } finally {
      saveButton.disabled = false;
    }
  }

  async function deleteBook(product) {
    if (!managerSignedIn || !product) return;
    if (!window.confirm(`Delete "${product.title}" from the shared bookshop?`)) return;
    try {
      const { error } = await client.from("books").delete().eq("id", product.id);
      if (error) throw error;
      products = products.filter((item) => item.id !== product.id);
      cart = cart.filter((item) => item.id !== product.id);
      saveJSON(storage.cart, cart);
      await removeStoredImage(product.image);
      renderAll();
      showToast("Book removed from the shared catalogue.");
    } catch (error) {
      reportFailure("The book could not be deleted. Please try again.", error);
    }
  }

  async function saveStoreSettings(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!backendReady || !managerSignedIn) {
      showToast("Please sign in as an AWN manager before changing store settings.");
      return;
    }

    const submitButton = byId("settings-form").querySelector('[type="submit"]');
    submitButton.disabled = true;
    let uploadedPath = "";
    try {
      const phone = cleanPhone(byId("settings-phone").value);
      if (phone && (phone.length < 10 || phone.length > 15)) {
        throw new Error("Enter a valid WhatsApp number with its country code.");
      }
      let logo = previewLogo;
      if (previewLogoFile && logo.startsWith("data:image/")) {
        const uploaded = await uploadImage(logo, "store-logos");
        logo = uploaded.url;
        uploadedPath = uploaded.path;
      }
      const nextSettings = {
        name: byId("settings-name").value.trim() || "AWN Multitrade",
        phone,
        logo
      };
      const { error } = await client.from("store_settings").upsert({
        id: "main",
        company_name: nextSettings.name,
        whatsapp_phone: nextSettings.phone,
        logo_url: nextSettings.logo
      });
      if (error) throw error;
      if (settings.logo && settings.logo !== logo) await removeStoredImage(settings.logo);
      settings = nextSettings;
      renderBrand();
      previewLogoFile = null;
      byId("settings-dialog").close();
      showToast("Store settings saved for all visitors.");
    } catch (error) {
      if (uploadedPath) {
        const { error: cleanupError } = await client.storage.from("awn-assets").remove([uploadedPath]);
        if (cleanupError) console.error("Unable to remove the unused logo upload:", cleanupError);
      }
      showError(submitButton, error);
    } finally {
      submitButton.disabled = false;
    }
  }

  function formatOrderItems(items) {
    if (!Array.isArray(items)) return "Order item details are unavailable.";
    return items.map((item) => {
      const price = item.unit_price == null ? "price on request" : formatPrice(Number(item.unit_price));
      return `${item.title} × ${item.quantity} — ${price}`;
    }).join("\n");
  }

  async function showRecentOrders() {
    const list = byId("orders-list");
    list.replaceChildren();
    const loading = document.createElement("p");
    loading.className = "settings-note";
    loading.textContent = "Loading recent enquiries…";
    list.append(loading);
    byId("orders-dialog").showModal();

    try {
      const { data, error } = await client.from("order_enquiries")
        .select("id, created_at, customer_name, customer_phone, customer_note, items, subtotal, has_unpriced_books")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      list.replaceChildren();
      if (!data.length) {
        const empty = document.createElement("p");
        empty.className = "settings-note";
        empty.textContent = "There are no saved enquiries yet.";
        list.append(empty);
        return;
      }

      for (const order of data) {
        const card = document.createElement("article");
        card.className = "order-card";
        const heading = document.createElement("h3");
        heading.textContent = `${order.customer_name} · ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}`;
        const phone = document.createElement("a");
        phone.href = `tel:${cleanPhone(order.customer_phone)}`;
        phone.textContent = order.customer_phone;
        const contact = document.createElement("p");
        contact.append("Contact: ", phone);
        const books = document.createElement("p");
        books.textContent = formatOrderItems(order.items);
        const total = document.createElement("p");
        total.textContent = `Subtotal: ${formatPrice(Number(order.subtotal))}${order.has_unpriced_books ? " plus books priced on request" : ""}`;
        const remove = document.createElement("button");
        remove.className = "order-delete";
        remove.type = "button";
        remove.dataset.orderDelete = order.id;
        remove.textContent = "Delete enquiry";
        card.append(heading, contact, books, total);
        if (order.customer_note) {
          const note = document.createElement("p");
          note.textContent = `Customer note: ${order.customer_note}`;
          card.append(note);
        }
        card.append(remove);
        list.append(card);
      }
    } catch (error) {
      list.replaceChildren();
      const failure = document.createElement("p");
      failure.className = "settings-note";
      failure.textContent = "Recent enquiries could not be loaded. Please try again.";
      list.append(failure);
      console.error("Unable to load saved enquiries:", error);
    }
  }

  async function deleteOrderEnquiry(button) {
    if (!managerSignedIn || !button.dataset.orderDelete) return;
    if (!window.confirm("Permanently delete this customer enquiry and its contact details?")) return;
    button.disabled = true;
    try {
      const { error } = await client.from("order_enquiries").delete().eq("id", button.dataset.orderDelete);
      if (error) throw error;
      button.closest(".order-card").remove();
      if (!byId("orders-list").querySelector(".order-card")) {
        const empty = document.createElement("p");
        empty.className = "settings-note";
        empty.textContent = "There are no saved enquiries.";
        byId("orders-list").append(empty);
      }
      showToast("Customer enquiry deleted.");
    } catch (error) {
      button.disabled = false;
      reportFailure("The enquiry could not be deleted. Please try again.", error);
    }
  }

  async function importThisDeviceChanges() {
    if (!managerSignedIn || !backendReady) {
      showToast("Sign in as an AWN manager before importing local changes.");
      return;
    }
    if (!hasSavedLocalChanges()) {
      showToast("No saved catalogue or store changes were found in this browser.");
      return;
    }
    if (!window.confirm("Import changes saved in this browser into the shared store? Books with matching IDs and any saved store settings will replace those shared values. Saved customer enquiries will not be changed.")) return;

    const button = byId("import-local-data");
    button.disabled = true;
    const uploadedPaths = [];
    let catalogueSaved = false;
    try {
      const hasLocalCatalogue = localStorage.getItem(storage.catalog) !== null;
      const localProducts = hasLocalCatalogue ? loadCatalog() : null;
      const previousImages = new Map(products.map((product) => [product.id, product.image]));
      if (localProducts) {
        const importedProducts = [];
        for (const [index, product] of localProducts.entries()) {
          let image = product.image || "";
          if (image.startsWith("data:image/")) {
            const uploaded = await uploadImage(image, "book-covers");
            image = uploaded.url;
            uploadedPaths.push(uploaded.path);
          }
          importedProducts.push({ ...product, image, sortOrder: index });
        }
        const { error } = await client.from("books").upsert(importedProducts.map(productToRow));
        if (error) throw error;
        products = importedProducts;
        catalogueSaved = true;
        for (const product of importedProducts) {
          if (previousImages.has(product.id) && previousImages.get(product.id) !== product.image) {
            await removeStoredImage(previousImages.get(product.id));
          }
        }
      }

      const hasLocalSettings = localStorage.getItem(storage.settings) !== null;
      if (hasLocalSettings) {
        const localSettings = loadJSON(storage.settings, { name: "AWN Multitrade", phone: "", logo: "" });
        let logo = localSettings.logo || "";
        if (logo.startsWith("data:image/")) {
          const uploaded = await uploadImage(logo, "store-logos");
          logo = uploaded.url;
          uploadedPaths.push(uploaded.path);
        }
        const nextSettings = {
          name: String(localSettings.name || "AWN Multitrade").trim().slice(0, 50) || "AWN Multitrade",
          phone: cleanPhone(localSettings.phone).slice(0, 16),
          logo
        };
        const { error } = await client.from("store_settings").upsert({
          id: "main",
          company_name: nextSettings.name,
          whatsapp_phone: nextSettings.phone,
          logo_url: nextSettings.logo
        });
        if (error) throw error;
        if (settings.logo && settings.logo !== logo) await removeStoredImage(settings.logo);
        settings = nextSettings;
        renderBrand();
      }

      renderAll();
      byId("import-local-data").hidden = true;
      byId("local-import-note").hidden = true;
      showToast("This device’s saved changes were imported into the shared store.");
    } catch (error) {
      if (!catalogueSaved && uploadedPaths.length) {
        const { error: cleanupError } = await client.storage.from("awn-assets").remove(uploadedPaths);
        if (cleanupError) console.error("Unable to remove images from the failed catalogue import:", cleanupError);
      }
      reportFailure(
        catalogueSaved
          ? "The catalogue was imported, but some store settings could not be imported. Review settings and try again."
          : "The local changes could not be imported. The shared catalogue was not changed.",
        error
      );
    } finally {
      button.disabled = false;
    }
  }

  function makeOrderMessage(name, phone, note) {
    const lines = cart.map((entry) => {
      const product = products.find((item) => item.id === entry.id);
      return product
        ? `• ${product.title}${product.level ? ` (${product.level})` : ""} × ${entry.quantity} — ${formatPrice(product.price)}${product.price == null ? " each" : ""}`
        : "";
    }).filter(Boolean);
    const total = cart.reduce((sum, entry) => {
      const product = products.find((item) => item.id === entry.id);
      return sum + (Number(product?.price) || 0) * entry.quantity;
    }, 0);
    const hasUnpricedBooks = cart.some((entry) => products.find((item) => item.id === entry.id)?.price == null);
    const noteLine = note ? `\n\nNote: ${note}` : "";
    return {
      message: `Hello ${settings.name || "AWN Multitrade"}! I'd like to enquire about these books:\n\n${lines.join("\n")}\n\nName: ${name}\nMy WhatsApp: ${phone}\nSubtotal: ${formatPrice(total)}${hasUnpricedBooks ? " (plus books priced on request)" : ""}${noteLine}\n\nPlease confirm availability and delivery.`,
      total,
      hasUnpricedBooks
    };
  }

  async function submitOrder(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!backendReady || pendingOrder) {
      showToast("The shared bookshop is still connecting. Please try again shortly.");
      return;
    }
    if (!cart.length) {
      showToast("Add a book to your bag before sending an enquiry.");
      byId("order-dialog").close();
      return;
    }
    if (byId("order-website").value.trim()) return;

    const name = byId("order-customer-name").value.trim();
    const phone = byId("order-customer-phone").value.trim();
    const note = byId("order-customer-note").value.trim();
    if (!name || name.length > 100 || !/^[0-9+() .-]{7,24}$/.test(phone) || note.length > 500) {
      showToast("Enter your name, a valid contact number, and a note no longer than 500 characters.");
      return;
    }

    pendingOrder = true;
    const submitButton = byId("order-form").querySelector('[type="submit"]');
    submitButton.disabled = true;
    const whatsappWindow = window.open("about:blank", "_blank");
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      whatsappWindow.document.body.textContent = "Saving your enquiry…";
    }

    try {
      const order = makeOrderMessage(name, phone, note);
      const items = cart.map((entry) => ({
        id: entry.id,
        quantity: entry.quantity
      }));
      const { error } = await client.from("order_enquiries").insert({
        customer_name: name,
        customer_phone: phone,
        customer_note: note,
        items,
        subtotal: order.total,
        has_unpriced_books: order.hasUnpricedBooks
      });
      if (error) throw error;

      const whatsappUrl = makeWhatsAppUrl(order.message, settings.phone || defaultWhatsAppNumber);
      cart = [];
      saveJSON(storage.cart, cart);
      renderCart();
      byId("order-form").reset();
      byId("whatsapp-fallback-link").href = whatsappUrl;
      byId("whatsapp-fallback").hidden = Boolean(whatsappWindow);

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
        byId("order-dialog").close();
        closeCart();
        showToast("Enquiry saved. Send the prepared WhatsApp message to contact the shop.");
      } else {
        submitButton.textContent = "Enquiry saved";
        submitButton.disabled = true;
        showToast("Enquiry saved. Use the link in this form to open WhatsApp.");
      }
    } catch (error) {
      if (whatsappWindow) whatsappWindow.close();
      reportFailure("We could not save your enquiry, so it has not been sent. Please try again.", error);
    } finally {
      pendingOrder = false;
      if (!byId("whatsapp-fallback").hidden) {
        submitButton.disabled = true;
      } else {
        submitButton.disabled = false;
      }
    }
  }

  function intercept(event, handler) {
    event.preventDefault();
    event.stopImmediatePropagation();
    handler(event);
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest("#settings-open")) {
      intercept(event, () => {
        if (!backendReady) {
          showToast("The shared store is not connected yet. Check the Supabase setup.");
          return;
        }
        if (managerSignedIn) {
          byId("settings-name").value = settings.name || "AWN Multitrade";
          byId("settings-phone").value = settings.phone || "";
          previewLogo = settings.logo || "";
          previewLogoFile = null;
          byId("logo-image").value = "";
          showLogoPreview();
          const hasLocalChanges = hasSavedLocalChanges();
          byId("import-local-data").hidden = !hasLocalChanges;
          byId("local-import-note").hidden = !hasLocalChanges;
          byId("settings-dialog").showModal();
        } else {
          byId("manager-login-dialog").showModal();
          byId("manager-email").focus();
        }
      });
      return;
    }

    if (event.target.closest("#catalog-manage")) {
      intercept(event, () => {
        if (!managerSignedIn) return showToast("Sign in as a manager to edit the catalogue.");
        setManageMode(!isManageMode);
      });
      return;
    }

    if (event.target.closest("#checkout-button")) {
      intercept(event, () => {
        if (!backendReady) return showToast("The shared bookshop is still connecting. Please try again shortly.");
        byId("whatsapp-fallback").hidden = true;
        byId("order-form").reset();
        byId("order-form").querySelector('[type="submit"]').disabled = false;
        byId("order-form").querySelector('[type="submit"]').textContent = "Continue to WhatsApp ↗";
        byId("order-dialog").showModal();
        byId("order-customer-name").focus();
      });
      return;
    }

    if (event.target.closest("#orders-open")) {
      intercept(event, showRecentOrders);
      return;
    }

    const orderDeleteButton = event.target.closest("#orders-list [data-order-delete]");
    if (orderDeleteButton) {
      intercept(event, () => { void deleteOrderEnquiry(orderDeleteButton); });
      return;
    }

    if (event.target.closest("#import-local-data")) {
      intercept(event, () => { void importThisDeviceChanges(); });
      return;
    }

    if (event.target.closest("#admin-signout")) {
      intercept(event, async () => {
        const { error } = await client.auth.signOut();
        if (error) return reportFailure("Sign out could not be completed.", error);
        managerSignedIn = false;
        setManageMode(false);
        renderAdminState();
        byId("settings-dialog").close();
        showToast("You have signed out of store management.");
      });
      return;
    }

    const deleteButton = event.target.closest("#product-grid [data-delete]");
    if (deleteButton) {
      intercept(event, () => {
        void deleteBook(products.find((product) => product.id === deleteButton.dataset.delete));
      });
      return;
    }

    const editButton = event.target.closest("#product-grid [data-edit]");
    if (editButton) {
      intercept(event, () => {
        if (!managerSignedIn) return showToast("Sign in as a manager to edit the catalogue.");
        const product = products.find((item) => item.id === editButton.dataset.edit);
        if (product) openProductEditor(product);
      });
      return;
    }

    if (event.target.closest("#add-book-open")) {
      intercept(event, () => {
        if (!managerSignedIn) return showToast("Sign in as a manager to add books.");
        openProductEditor(activeCategory === "All books" ? null : { category: activeCategory });
      });
    }
  }, true);

  byId("product-image").addEventListener("change", async (event) => {
    event.stopImmediatePropagation();
    const token = ++productImageRead;
    const file = event.target.files?.[0] || null;
    if (!file) return;
    const submitButton = byId("product-form").querySelector('[type="submit"]');
    const previousImage = previewImage;
    submitButton.disabled = true;
    try {
      const image = await readImage(file);
      if (token === productImageRead) {
        previewImage = image;
        previewImageFile = file;
        showImagePreview();
      }
    } catch (error) {
      if (token === productImageRead) {
        previewImage = previousImage;
        byId("product-image").value = "";
        showImagePreview();
        announceImageError(error);
      }
    } finally {
      if (token === productImageRead) submitButton.disabled = false;
    }
  }, true);
  byId("remove-image").addEventListener("click", (event) => {
    event.stopImmediatePropagation();
    productImageRead += 1;
    previewImageFile = null;
    previewImage = "";
    byId("product-image").value = "";
    showImagePreview();
  }, true);
  byId("logo-image").addEventListener("change", async (event) => {
    event.stopImmediatePropagation();
    const token = ++logoImageRead;
    const file = event.target.files?.[0] || null;
    if (!file) return;
    const submitButton = byId("settings-form").querySelector('[type="submit"]');
    const previousLogo = previewLogo;
    submitButton.disabled = true;
    try {
      const logo = await readImage(file);
      if (token === logoImageRead) {
        previewLogo = logo;
        previewLogoFile = file;
        showLogoPreview();
      }
    } catch (error) {
      if (token === logoImageRead) {
        previewLogo = previousLogo;
        byId("logo-image").value = "";
        showLogoPreview();
        announceImageError(error);
      }
    } finally {
      if (token === logoImageRead) submitButton.disabled = false;
    }
  }, true);
  byId("remove-logo").addEventListener("click", (event) => {
    event.stopImmediatePropagation();
    logoImageRead += 1;
    previewLogoFile = null;
    previewLogo = "";
    byId("logo-image").value = "";
    showLogoPreview();
  }, true);
  byId("product-form").addEventListener("submit", saveBook, true);
  byId("settings-form").addEventListener("submit", saveStoreSettings, true);
  byId("order-form").addEventListener("submit", submitOrder, true);
  byId("manager-login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const button = byId("manager-login-submit");
    button.disabled = true;
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: byId("manager-email").value.trim(),
        password: byId("manager-password").value
      });
      if (error) throw error;
      if (!isManager(data.user)) {
        await client.auth.signOut();
        throw new Error("This account does not have AWN manager access.");
      }
      await loadManagerSession(data.session);
    } catch (error) {
      console.error("Manager sign-in failed:", error);
      showToast(error.message || "Sign-in failed. Check your details and try again.");
    } finally {
      button.disabled = false;
    }
  }, true);

  if (!supabaseUrl || !publishableKey || !/^https:\/\//i.test(supabaseUrl)) {
    setStatus("The shared backend is not configured. Add a valid Supabase HTTPS URL and publishable key to backend-config.js.");
    byId("product-grid").hidden = true;
    byId("empty-state").hidden = true;
    console.error("AWN Supabase configuration is incomplete or invalid.");
    return;
  }
  if (!window.supabase?.createClient) {
    setStatus("The Supabase client could not be loaded. Check your internet connection and reload the page.");
    byId("product-grid").hidden = true;
    byId("empty-state").hidden = true;
    console.error("Supabase JS client is unavailable; the configured backend cannot start.");
    return;
  }

  try {
    client = window.supabase.createClient(supabaseUrl, publishableKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
  } catch (error) {
    setStatus("The Supabase connection settings are invalid. Please check the project URL and publishable key.");
    byId("product-grid").hidden = true;
    byId("empty-state").hidden = true;
    console.error("Unable to initialize the Supabase client:", error);
    return;
  }

  client.auth.onAuthStateChange((_event, session) => {
    queueMicrotask(() => { void loadManagerSession(session); });
  });

  void (async () => {
    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      await loadManagerSession(data.session);
      await loadSharedData();
    } catch (error) {
      setStatus("The shared bookshop could not connect. Check the Supabase project, SQL setup, and network, then reload.");
      byId("product-grid").hidden = true;
      byId("empty-state").hidden = true;
      byId("checkout-button").disabled = true;
      console.error("Unable to load the shared AWN bookshop:", error);
    }
  })();
})();
