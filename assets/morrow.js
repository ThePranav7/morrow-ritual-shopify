(() => {
  const menuToggle = document.querySelector("[data-morrow-menu-toggle]");
  const menu = document.querySelector("[data-morrow-menu]");
  if (menuToggle && menu) {
    const closeMenu = () => { menu.classList.remove("is-open"); menuToggle.setAttribute("aria-expanded", "false"); };
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
    });
    menu.addEventListener("click", (event) => { if (event.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
  }

  document.querySelectorAll("[data-morrow-box]").forEach((builder) => {
    const cards = [...builder.querySelectorAll("[data-morrow-card]")];
    const countLabel = builder.querySelector("[data-morrow-count]");
    const selectionLabel = builder.querySelector("[data-morrow-selection]");
    const totalLabel = builder.querySelector("[data-morrow-total]");
    const submit = builder.querySelector("[data-morrow-submit]");
    const message = builder.querySelector("[data-morrow-message]");
    const selected = new Map();

    const formatMoney = (amount) => {
      const currency = builder.dataset.currency || "USD";
      return new Intl.NumberFormat(undefined, {style:"currency",currency}).format(Number(amount || 0) / 100);
    };
    const setMessage = (text, error) => {
      if (!message) return;
      message.textContent = text;
      message.classList.toggle("is-error", Boolean(error));
    };
    const update = () => {
      const items = [...selected.values()];
      if (countLabel) countLabel.textContent = String(items.length);
      if (selectionLabel) selectionLabel.textContent = items.length ? items.map((item) => item.title).join(" · ") : "Choose any three rituals";
      if (totalLabel) totalLabel.textContent = formatMoney(items.reduce((sum,item) => sum + Number(item.price || 0), 0));
      if (submit) submit.disabled = items.length !== 3;
      cards.forEach((card) => {
        const item = selected.get(card.dataset.productId);
        card.classList.toggle("is-selected", Boolean(item));
        const button = card.querySelector("[data-morrow-select]");
        if (button) {
          button.setAttribute("aria-pressed", String(Boolean(item)));
          button.textContent = item ? "Remove" : "Add to box";
          button.disabled = !item && items.length === 3;
        }
      });
    };

    cards.forEach((card) => {
      const button = card.querySelector("[data-morrow-select]");
      const variantSelect = card.querySelector("[data-morrow-variant]");
      const readVariant = () => {
        const option = variantSelect ? variantSelect.selectedOptions[0] : null;
        const variantId = option ? option.value : card.dataset.variantId;
        const price = option ? option.dataset.price : card.dataset.price;
        const available = option ? option.dataset.available !== "false" : card.dataset.available === "true";
        return {variantId,price:Number(price || 0),available};
      };
      if (variantSelect) variantSelect.addEventListener("change", () => {
        const current = selected.get(card.dataset.productId);
        if (current) { const variant = readVariant(); selected.set(card.dataset.productId,{...current,...variant}); update(); }
        const priceLabel = card.querySelector("[data-morrow-card-price]");
        if (priceLabel) priceLabel.textContent = formatMoney(readVariant().price);
      });
      if (button) button.addEventListener("click", () => {
        const id = card.dataset.productId;
        if (selected.has(id)) { selected.delete(id); setMessage("",false); update(); return; }
        if (selected.size >= 3) { setMessage("Remove one ritual before choosing another.",true); return; }
        const variant = readVariant();
        if (!variant.available) { setMessage("That variant is sold out. Choose another available option.",true); return; }
        selected.set(id,{productId:id,variantId:variant.variantId,price:variant.price,title:card.dataset.productTitle});
        setMessage("",false);
        update();
      });
    });

    if (submit) submit.addEventListener("click", async () => {
      const items = [...selected.values()];
      if (items.length !== 3) return;
      submit.disabled = true;
      submit.textContent = "Adding your box…";
      setMessage("Packing your three rituals together.",false);
      const boxId = "MR-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2,7).toUpperCase();
      const payload = {items:items.map((item) => ({
        id:Number(item.variantId),quantity:1,
        properties:{"Ritual box":"Morrow Ritual · " + boxId,"_morrow_box_id":boxId,"_morrow_box_name":"Build Your Box"}
      }))};
      try {
        const root = builder.dataset.root || ((window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || "/");
        const response = await fetch(root + "cart/add.js",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
        if (!response.ok) {
          let detail = "Shopify could not add these products. Check that all three variants are available.";
          try { const data = await response.json(); if (data.description) detail = data.description; } catch (_) {}
          throw new Error(detail);
        }
        window.location.assign(root + "cart");
      } catch (error) {
        submit.textContent = "Add 3 products to cart";
        update();
        setMessage(error.message || "Something went wrong. Please try again.",true);
      }
    });
    cards.forEach((card) => {
      const variantSelect = card.querySelector("[data-morrow-variant]");
      const label = card.querySelector("[data-morrow-card-price]");
      if (variantSelect && label) {
        const option = variantSelect.selectedOptions[0];
        if (option) label.textContent = formatMoney(option.dataset.price);
      }
    });
    update();
  });
})();
