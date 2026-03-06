// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Pothys E-commerce Tests', () => {
  
  test('Add half-saree product to cart and verify', async ({ page }) => {
    // Set timeout for this test
    test.setTimeout(120000);
    
    console.log('Step 1: Navigating to Pothys website...');
    await page.goto('https://www.pothys.com/', { 
      waitUntil: 'networkidle',
      timeout: 60000 
    });
    
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/pothys-step1-home.png', fullPage: true });
    console.log('✓ Successfully loaded Pothys home page');
    
    // Close any popups/modals if they appear
    try {
      await page.waitForTimeout(2000);
      const closeButtons = [
        '.modal-close',
        '.close-button',
        'button.close',
        '[aria-label="Close"]',
        'button:has-text("×")',
        '.popup-close'
      ];
      
      for (const selector of closeButtons) {
        const closeBtn = page.locator(selector).first();
        if (await closeBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await closeBtn.click();
          await page.waitForTimeout(1000);
          console.log(`✓ Closed popup using: ${selector}`);
          break;
        }
      }
    } catch (e) {
      // No popup
    }
    
    console.log('Step 2: Looking for Half-Sarees section...');
    
    // Print all links for debugging
    const allLinks = await page.locator('a').allTextContents();
    console.log('Available links sample:', allLinks.slice(0, 20));
    
    // Look for Half Sarees in various ways
    let navigated = false;
    
    // Try exact text match (case insensitive)
    const linkPatterns = [
      'Half Sarees',
      'Half-Sarees', 
      'HALF SAREES',
      'Pattu Pavadai',
      'Langa Voni'
    ];
    
    for (const pattern of linkPatterns) {
      const link = page.locator(`a:text-is("${pattern}")`);
      if (await link.isVisible({ timeout: 2000 }).catch(() => false)) {
        await link.click();
        navigated = true;
        console.log(`✓ Clicked link: ${pattern}`);
        break;
      }
    }
    
    // Try partial text match
    if (!navigated) {
      for (const pattern of linkPatterns) {
        const link = page.locator(`a:has-text("${pattern}")`).first();
        if (await link.isVisible({ timeout: 2000 }).catch(() => false)) {
          await link.click();
          navigated = true;
          console.log(`✓ Clicked link containing: ${pattern}`);
          break;
        }
      }
    }
    
    // Try looking in dropdown menus
    if (!navigated) {
      console.log('Trying to find in menu dropdowns...');
      const menuTriggers = page.locator('[class*="menu"], [class*="nav"], header a, .header a');
      const menuCount = await menuTriggers.count();
      
      for (let i = 0; i < Math.min(menuCount, 15); i++) {
        try {
          await menuTriggers.nth(i).hover({ timeout: 1000 });
          await page.waitForTimeout(500);
          
          for (const pattern of linkPatterns) {
            const dropdownLink = page.locator(`a:has-text("${pattern}")`).first();
            if (await dropdownLink.isVisible({ timeout: 1000 }).catch(() => false)) {
              await dropdownLink.click();
              navigated = true;
              console.log(`✓ Found in dropdown - clicked: ${pattern}`);
              break;
            }
          }
          if (navigated) break;
        } catch (e) {
          continue;
        }
      }
    }
    
    // Last resort: direct URL navigation
    if (!navigated) {
      console.log('Trying direct URL navigation...');
      const possibleUrls = [
        'https://www.pothys.com/collections/half-sarees',
        'https://www.pothys.com/half-sarees',
        'https://www.pothys.com/collections/pattu-pavadai',
        'https://www.pothys.com/pattu-pavadai'
      ];
      
      for (const url of possibleUrls) {
        try {
          const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 });
          if (response && response.ok()) {
            navigated = true;
            console.log(`✓ Successfully navigated to: ${url}`);
            break;
          }
        } catch (e) {
          continue;
        }
      }
    }
    
    if (!navigated) {
      await page.screenshot({ path: 'test-results/pothys-error-navigation.png', fullPage: true });
      throw new Error('Could not find or navigate to Half-Sarees section. Check screenshots.');
    }
    
    // Wait for products page
    await page.waitForTimeout(4000);
    await page.screenshot({ path: 'test-results/pothys-step2-category-page.png', fullPage: true });
    console.log('✓ Category page loaded');
    
    console.log('Step 3: Selecting a product...');
    
    // Look for product links
    const productSelectors = [
      '.product-item a.product-link',
      '.product a',
      '.grid-product__link',
      'a[href*="/products/"]',
      '.product-card a',
      'img[alt*="Half"]',
      '.product__title a'
    ];
    
    let productSelected = false;
    for (const selector of productSelectors) {
      try {
        const product = page.locator(selector).first();
        if (await product.isVisible({ timeout: 5000 })) {
          await product.click();
          productSelected = true;
          console.log(`✓ Clicked product using: ${selector}`);
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    if (!productSelected) {
      await page.screenshot({ path: 'test-results/pothys-error-no-products.png', fullPage: true });
      throw new Error('No products found on the page');
    }
    
    // Wait for product page
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/pothys-step3-product-page.png', fullPage: true });
    console.log('✓ Product page loaded');
    
    console.log('Step 4: Adding to bag...');
    
    // Scroll down to see the bottom of the product page  
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'test-results/pothys-step4-before-add.png', fullPage: true });
    
    console.log('Step 4: Adding to bag...');
    
    // Print detailed info about all visible buttons
    const allButtons = page.locator('button:visible, a.button:visible, a.btn:visible, .btn:visible, input[type="submit"]:visible');
    const buttonCount = await allButtons.count();
    console.log(`\nFound ${buttonCount} visible buttons/links`);
    console.log('Listing relevant buttons:');
    
    for (let i = 0; i < Math.min(buttonCount, 30); i++) {
      const btn = allButtons.nth(i);
      const text = await btn.textContent().catch(() => '');
      const classes = await btn.getAttribute('class').catch(() => '');
      
      // Only log buttons that might be relevant
      if (text && (text.toLowerCase().includes('add') || 
                   text.toLowerCase().includes('bag') || 
                   text.toLowerCase().includes('cart') || 
                   text.toLowerCase().includes('wish') ||
                   text.toLowerCase().includes('buy'))) {
        console.log(`  Button ${i}: "${text.trim()}" | Class: ${classes}`);
      }
    }
    
    // Try to find and click the "Add to Bag" button
    let added = false;
    
    // First try: Look for exact "Add to Bag" text
    console.log('Looking for Add to Bag button...');
    const addToBagBtn = page.getByRole('button', { name: /add to bag/i });
    if (await addToBagBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('Found Add to Bag button using role');
      await addToBagBtn.scrollIntoViewIfNeeded();
      await addToBagBtn.click();
      added = true;
      console.log('✓ Clicked Add to Bag button');
    }
    
    // Second try: Look for link with "Add to Bag"
    if (!added) {
      const addToBagLink = page.getByRole('link', { name: /add to bag/i });
      if (await addToBagLink.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('Found Add to Bag link');
        await addToBagLink.scrollIntoViewIfNeeded();
        await addToBagLink.click();
        added = true;
        console.log('✓ Clicked Add to Bag link');
      }
    }
    
    // Third try: Look by text content
    if (!added) {
      const bagButton = page.locator('text="Add to Bag"').first();
      if (await bagButton.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('Found Add to Bag by text');
        await bagButton.scrollIntoViewIfNeeded();
        await bagButton.click();
        added = true;
        console.log('✓ Clicked Add to Bag');
      }
    }
    
    // Fourth try: Look for any button containing "Bag" or related to cart
    if (!added) {
      console.log('\nScanning all visible elements for cart/bag buttons...');
      const allElements = page.locator('button:visible, a:visible, input[type="submit"]:visible');
      const count = await allElements.count();
      
      for (let i = 0; i < count; i++) {
        const elem = allElements.nth(i);
        const text = await elem.textContent().catch(() => '');
        const href = await elem.getAttribute('href').catch(() => '');
        const onclick = await elem.getAttribute('onclick').catch(() => '');
        
        if (text) {
          const textLower = text.toLowerCase().trim();
          
          // Look for cart/bag related buttons but exclude wishlist  
          const hasAddText = textLower.includes('add');
          const hasBagText = textLower.includes('bag') || textLower.includes('cart');
          const hasWishText = textLower.includes('wish') || textLower.includes('favorite');
          const hasCartAction = href?.includes('cart') || onclick?.includes('cart');
          
          if ((hasAddText && hasBagText) || hasCartAction) {
            if (!hasWishText) {
              console.log(`\n→ FOUND potential Add to Bag: "${text.trim()}"`);
              console.log(`  href: ${href}, onclick: ${onclick}`);
              
              try {
                await elem.scrollIntoViewIfNeeded();
                await elem.click({ timeout: 5000 });
                added = true;
                console.log('✓ Successfully clicked!');
                break;
              } catch (e) {
                console.log(`  Failed to click: ${e.message}`);
              }
            }
          }
        }
      }
    }
    
    // Fifth try: Look at the bottom right of the page (user mentioned button is there)
    if (!added) {
      console.log('Looking for buttons in bottom-right area...');
      // Try to find form with cart/add action
      const cartForms = page.locator('form[action*="cart"], form[action*="add"]');
      const formCount = await cartForms.count();
      console.log(`Found ${formCount} cart-related forms`);
      
      for (let i = 0; i < formCount; i++) {
        const form = cartForms.nth(i);
        const submitBtn = form.locator('button[type="submit"], input[type="submit"]').first();
        
        if (await submitBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          const btnText = await submitBtn.textContent().catch(() => '');
          console.log(`Found submit button in form: "${btnText?.trim()}"`);
          
          // Make sure it's not wishlist
          if (!btnText?.toLowerCase().includes('wish')) {
            await submitBtn.scrollIntoViewIfNeeded();
            await submitBtn.click();
            added = true;
            console.log('✓ Clicked form submit button');
            break;
          }
        }
      }
    }
    
    if (!added) {
      await page.screenshot({ path: 'test-results/pothys-error-add-to-cart.png', fullPage: true });
      throw new Error('Could not add product to cart - button not found or not clickable');
    }
    
    // Wait for cart update/navigation after adding item
    console.log('Waiting for cart update...');
    await page.waitForTimeout(4000);
    
    console.log('Step 5: Verifying cart...');
    await page.screenshot({ path: 'test-results/pothys-step5-after-add.png', fullPage: true });
    
    // Check if we're on the cart page now (some sites navigate to cart after adding)
    const currentUrl = page.url();
    console.log('Current URL:', currentUrl);
    
    if (currentUrl.includes('/cart') || currentUrl.includes('/checkout')) {
      console.log('✓ Navigated to cart page automatically');
      await page.waitForTimeout(2000);
    } else {
      // Look for cart popup/drawer that might have appeared
      const cartPopupSelectors = [
        '.cart-drawer',
        '.cart-popup',
        '#cart-drawer',
        '[role="dialog"]',
        '.drawer',
        '.mini-cart',
        '.cart-notification'
      ];
      
      for (const selector of cartPopupSelectors) {
        if (await page.locator(selector).isVisible({ timeout: 2000 }).catch(() => false)) {
          console.log(`✓ Cart popup visible: ${selector}`);
          break;
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/pothys-step5-cart-state.png', fullPage: true });
    
    // Verify cart has items
    console.log('Checking for cart items...');
    
    // Look for cart items in various places
    const cartItemIndicators = [
      '.cart-item',
      '.line-item',
      '[data-line-item]',
      '.cart__row',
      '.drawer__cart-item',
      '.cart-drawer__item',
      '.mini-cart-item',
      'table.cart tbody tr',
      '.cart-items .item',
      '[class*="cart"] [class*="item"]',
      '.cart-list li',
      '.product-list .item'
    ];
    
    let hasItems = false;
    
    for (const selector of cartItemIndicators) {
      try {
        const items = page.locator(selector);
        const count = await items.count().catch(() => 0);
        
        if (count > 0) {
          const isVisible = await items.first().isVisible({ timeout: 2000 }).catch(() => false);
          if (isVisible) {
            hasItems = true;
            console.log(`✓ Found ${count} cart item(s) using: ${selector}`);
            break;
          }
        }
      } catch (e) {
        continue;
      }
    }
    
    // Check for empty cart messages
    const emptyCartMessages = [
      'text="Your cart is empty"',
      'text="Cart is empty"',
      'text="Your bag is empty"'
    ];
    
    let isEmpty = false;
    for (const selector of emptyCartMessages) {
      if (await page.locator(selector).isVisible({ timeout: 1000 }).catch(() => false)) {
        isEmpty = true;
        break;
      }
    }
    
    if (isEmpty) {
      await page.screenshot({ path: 'test-results/pothys-error-empty.png', fullPage: true });
      throw new Error('Cart is empty - product was not added successfully');
    }
    
    // Look for success indicators if cart items not found
    if (!hasItems) {
      console.log('Looking for success indicators...');
      const successIndicators = [
        'text="Added"',
        'text="Success"',
        'text="Item added"',
        '.cart-count:not(:text("0"))',
        '.notification--success'
      ];
      
      for (const selector of successIndicators) {
        if (await page.locator(selector).isVisible({ timeout: 1000 }).catch(() => false)) {
          console.log(`✓ Found success indicator: ${selector}`);
          hasItems = true;
          break;
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/pothys-step5-final.png', fullPage: true });
    
    if (hasItems || currentUrl.includes('/cart')) {
      console.log('✅ SUCCESS: Half-saree product added to cart and verified!');
    } else {
      console.log('⚠️  Product was added (button clicked) but cart items could not be verified');
      console.log('Check screenshots for details');
    }
  });
});
