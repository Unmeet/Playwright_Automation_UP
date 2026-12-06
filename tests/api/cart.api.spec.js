const { test, expect } = require('@playwright/test');
const { authHeader, createNewUser, addToCart } = require('../../utils/api/apiHelpers');
const testData = require('../../test-data/apiTestData.json');

// Every test uses its own new user, so each test starts with an empty cart.
test.describe('Cart API', () => {

    test('@api A new user has an empty cart', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.get('/api/cart', { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.items.length).toBe(0);
        expect(cart.total).toBe(0);
    });

    test('@api Add an item and check the cart totals', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await addToCart(request, newUser.token, testData.products.tee, 2);

        expect(response.status()).toBe(201);
        const cart = await response.json();
        expect(cart.items[0].name).toBe('Everyday Cotton Tee');
        expect(cart.items[0].quantity).toBe(2);
        expect(cart.subtotal).toBe(39.98); // 2 x 19.99
        expect(cart.shipping).toBe(5.99);  // standard shipping
        expect(cart.tax).toBe(3.2);        // 8% of 39.98
        expect(cart.total).toBe(49.17);    // 39.98 + 5.99 + 3.20
    });

    test('@api Adding a sold-out product returns 409', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await addToCart(request, newUser.token, testData.products.outOfStock, 1);

        expect(response.status()).toBe(409);
        const body = await response.json();
        expect(body.error.code).toBe('OUT_OF_STOCK');
    });

    test('@api Adding more than 10 of one item returns 400', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await addToCart(request, newUser.token, testData.products.tee, 11);

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('@api Change the quantity of an item', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 1);

        const response = await request.patch('/api/cart/items/' + testData.products.tee, {
            headers: authHeader(newUser.token),
            data: { quantity: 3 }
        });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.items[0].quantity).toBe(3);
    });

    test('@api Remove an item from the cart', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 1);

        const response = await request.delete('/api/cart/items/' + testData.products.tee, {
            headers: authHeader(newUser.token)
        });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.items.length).toBe(0);
    });

    test('@api Empty the whole cart', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 1);
        await addToCart(request, newUser.token, testData.products.toothbrush, 1);

        const response = await request.delete('/api/cart', { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.items.length).toBe(0);
    });

    test('@api Coupon SAVE10 gives 10% off', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 2); // subtotal 39.98

        const response = await request.post('/api/cart/coupon', {
            headers: authHeader(newUser.token),
            data: { code: 'SAVE10' }
        });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.coupon.code).toBe('SAVE10');
        expect(cart.discount).toBe(4); // 10% of 39.98, rounded
    });

    test('@api Coupon FLAT20 needs a subtotal of $100 or more', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 2); // subtotal 39.98

        const response = await request.post('/api/cart/coupon', {
            headers: authHeader(newUser.token),
            data: { code: 'FLAT20' }
        });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('COUPON_MIN_NOT_MET');
    });

    test('@api Expired coupon returns 400', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 1);

        const response = await request.post('/api/cart/coupon', {
            headers: authHeader(newUser.token),
            data: { code: 'EXPIRED5' }
        });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('COUPON_EXPIRED');
    });

    test('@api Coupon FREESHIP makes shipping free', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 1);

        const response = await request.post('/api/cart/coupon', {
            headers: authHeader(newUser.token),
            data: { code: 'FREESHIP' }
        });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.shipping).toBe(0);
    });

    test('@api Choose express shipping', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.tee, 1);

        const response = await request.put('/api/cart/shipping', {
            headers: authHeader(newUser.token),
            data: { method: 'express' }
        });

        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.shippingMethod).toBe('express');
        expect(cart.shipping).toBe(14.99);
    });

    test('@api Cart without a token returns 401', async ({ request }) => {
        const response = await request.get('/api/cart');

        expect(response.status()).toBe(401);
    });
});
