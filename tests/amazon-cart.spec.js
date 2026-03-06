// @ts-check
const { test, expect } = require('@playwright/test');

// Configure test to use incognito context and avoid bot detection
test.use({
  launchOptions: {
    args: ['--disable-blink-features=AutomationControlled']
  }
});

test.describe('Amazon Cart Tests', () => {
  
  test('Add Samsung Galaxy S26 Ultra 5G to cart and verify', async  ({ page, context }) => {
    // Set longer timeout for this test
    test.setTimeout(120000);
    
    // Add additional context settings to avoid detection
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined
      });
    });
    
    console.log('Step 1: Navigating to Amazon India...');
    await page.goto('https://www.amazon.in/', { 
      waitUntil: 'load',
      timeout: 30000 
    });
    
    await page.waitForTimeout(2000);
    
    // Check if CAPTCHA page is shown
    const captchaCheck = await page.locator('text=Enter the characters you see').isVisible().catch(() => false);
    if (captchaCheck) {
      console.error('❌ CAPTCHA detected - Amazon blocked automated access');
      await page.screenshot({ path: 'test-results/captcha-blocked.png', fullPage: true });
      throw new Error('CAPTCHA detected. Amazon is blocking automation. Try running with --headed flag or manually solving CAPTCHA.');
    }
    
    // Take screenshot of home page
    await page.screenshot({ path: 'test-results/step1-amazon-home.png' });
    console.log('✓ Successfully loaded Amazon home page');
    
    // Close any popups
    try {
      const closeBtn = await page.locator('[data-action="a-popover-close"]').first();
      if (await closeBtn.isVisible({ timeout: 2000 })) {
        await closeBtn.click();
        await page.waitForTimeout(500);
      }
    } catch (e) {
      // No popup
    }
    
    console.log('Step 2: Searching for product...');
    // Find search box
    const searchBox = page.locator('#twotabsearchtextbox');
    
    // Wait for search box with better error handling
    try {
      await expect(searchBox).toBeVisible({ timeout: 10000 });
    } catch (e) {
      console.error('❌ Search box not found. Page might have loaded incorrectly.');
      await page.screenshot({ path: 'test-results/error-no-searchbox.png', fullPage: true });
      throw new Error('Search box not found on Amazon home page. See screenshot for details.');
    }
    
    // Type search query slowly to mimic human behavior
    await searchBox.click();
    await page.waitForTimeout(500);
    await searchBox.fill('Samsung Galaxy S26 Ultra 5G', { timeout: 10000 });
    await page.waitForTimeout(1000);
    
    // Click search button
    await page.click('#nav-search-submit-button');
    console.log('✓ Search submitted');
    
    // Wait for results page
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/step2-search-results.png' });
    
    console.log('Step 3: Clicking on first product...');
    // Wait for search results
    const searchResults = page.locator('div[data-component-type="s-search-result"]').first();
    await expect(searchResults).toBeVisible({ timeout: 15000 });
    
    // Click first product link
    const firstProductLink = searchResults.locator('h2 a').first();
    await firstProductLink.click();
    console.log('✓ Clicked on product');
    
    // Wait for product page to load
    await page.waitForLoadState('load');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'test-results/step3-product-page.png' });
    
    console.log('Step 4: Adding product to cart...');
    // Find Add to Cart button
    const addToCartBtn = page.locator('#add-to-cart-button').first();
    
    if (await addToCartBtn.isVisible({ timeout: 5000 })) {
      await addToCartBtn.click();
      console.log('✓ Clicked Add to Cart');
      await page.waitForTimeout(2000);
    } else {
      console.log('⚠️  Standard Add to Cart not found, trying alternative...');
      // Try alternative selector
      const altBtn = page.locator('input[name="submit.add-to-cart"]').first();
      if (await altBtn.isVisible({ timeout: 3000 })) {
        await altBtn.click();
        console.log('✓ Clicked Add to Cart (alternative button)');
        await page.waitForTimeout(2000);
      } else {
        await page.screenshot({ path: 'test-results/error-no-add-to-cart.png', fullPage: true });
        throw new Error('Add to Cart button not found on product page');
      }
    }
    
    await page.screenshot({ path: 'test-results/step4-after-add-to-cart.png' });
    
    console.log('Step 5: Verifying product in cart...');
    // Go to cart
    await page.goto('https://www.amazon.in/gp/cart/view.html');
    await page.waitForLoadState('load');
    await page.waitForTimeout(2000);
    
    await page.screenshot({ path: 'test-results/step5-cart-page.png', fullPage: true });
    
    // Check if cart is empty
    const emptyMessage = page.locator('text="Your Amazon Cart is empty"').first();
    const isempty = await emptyMessage.isVisible({ timeout: 3000 }).catch(() => false);
    
    if (isempty) {
      console.error('❌ Cart is empty');
      throw new Error('Cart is empty - product was not added');
    }
    
    // Verify cart has items
    const cartItem = page.locator('.sc-list-item-content, div[data-name="Active Items"]').first();
    await expect(cartItem).toBeVisible({ timeout: 5000 });
    
    console.log('✅ SUCCESS: Product was successfully added to cart!');
  });
});
