# Morrow Ritual — Dawn theme customization

A Dawn-based, no-app Shopify storefront concept for Morrow Ritual, a new botanical self-care brand. The overlay adds a branded homepage, header, footer, mobile menu, “Build Your Box” page, and a cart page that visually groups the three selected products under one box.

Source repository: https://github.com/ThePranav7/morrow-ritual-shopify

## Start with Dawn

This folder contains the custom theme files and Dawn integration notes. Shopify themes do not support child themes, so first create a Dawn theme checkout and then copy these files into it.

1. Create or open a Shopify Partner development store, then add the test products listed in CATALOG.md and a collection with the handle ritual-cabinet.
2. Install Shopify CLI and authenticate with the store:
   ~~~sh
   npm install -g @shopify/cli@latest
   shopify auth login
   ~~~
3. Clone Shopify’s Dawn source as the base:
   ~~~sh
   git clone https://github.com/Shopify/dawn.git dawn-morrow-ritual
   ~~~
4. Copy the files and folders from this project into the Dawn folder, keeping the same paths. Allow the supplied header/footer groups and templates to replace their Dawn counterparts.
5. In Dawn’s layout/theme.liquid, add the contents of patches/theme-head.liquid just before the head closing tag, and patches/theme-body-end.liquid just before the body closing tag. These load the brand stylesheet and interaction script.
6. Start a local preview using your store:
   ~~~sh
   cd dawn-morrow-ritual
   shopify theme dev --store your-store.myshopify.com
   ~~~
   The store domain, account login, products, product photos, and collection must come from your own development store.
7. In Shopify admin, create a page titled Build Your Box, set its handle to build-your-box, and assign the page.build-your-box template. In the theme customizer, set the Build Your Box and homepage featured sections to the Ritual Cabinet collection.
8. For a persistent unpublished preview theme, upload it with:
   ~~~sh
   shopify theme push --unpublished --theme "Morrow Ritual preview"
   ~~~
   Review the unpublished theme before publishing it in Shopify admin.

Shopify’s current CLI workflow and command reference: [Theme CLI](https://shopify.dev/docs/storefronts/themes/tools/cli), [theme dev](https://shopify.dev/docs/api/shopify-cli/theme/theme-dev), [theme push](https://shopify.dev/docs/api/shopify-cli/theme/theme-push), and [Dawn source](https://github.com/Shopify/dawn).

## What the box flow does

- A shopper can select each product once and no more than three products.
- The add button stays disabled until exactly three products are selected.
- Product variants can be selected on each card.
- A single Shopify Ajax Cart API request adds all three variants.
- Each cart line carries the same box identifier. The custom cart template uses that identifier to render the three products inside one shared box panel.
- There are no apps or paid dependencies.

Shopify still stores the three distinct products as three cart lines, which keeps their inventory, taxes, and fulfillment attached to the underlying products. The custom cart page groups those lines visually as one box. If the shopper removes or edits one item in the cart, Shopify allows the remaining lines to stay; the box builder itself enforces exactly three at the point of adding.

## Theme setup notes

- The custom homepage is templates/index.json.
- The custom cart is templates/cart.json.
- The page layout is templates/page.build-your-box.json.
- The header and footer groups replace Dawn’s default groups with brand-specific sections.
- Theme settings, logo, catalog, product photography, prices, shipping, taxes, payment settings, store password, and store link must be supplied or configured in Shopify admin.
- The theme is not uploaded or published yet. The project ZIP is source code for applying to a Dawn checkout.

No app integrations or third-party JavaScript libraries are used.

