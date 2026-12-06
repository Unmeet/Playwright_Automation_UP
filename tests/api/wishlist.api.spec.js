const { test, expect } = require('@playwright/test');
const { authHeader, createNewUser } = require('../../utils/api/apiHelpers');
const testData = require('../../test-data/apiTestData.json');

test.describe('Wishlist API', () => {

    test('@api Add a product to the wishlist', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.post('/api/wishlist', {
            headers: authHeader(newUser.token),
            data: { productId: testData.products.tee }
        });

        expect(response.status()).toBe(201);
        const body = await response.json();
        expect(body.data.length).toBe(1);
        expect(body.data[0].name).toBe('Everyday Cotton Tee');
    });

    test('@api Get the wishlist', async ({ request }) => {
        const newUser = await createNewUser(request);
        await request.post('/api/wishlist', {
            headers: authHeader(newUser.token),
            data: { productId: testData.products.tee }
        });

        const response = await request.get('/api/wishlist', { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(1);
    });

    test('@api Adding the same product twice returns 409', async ({ request }) => {
        const newUser = await createNewUser(request);
        const item = { productId: testData.products.tee };

        await request.post('/api/wishlist', { headers: authHeader(newUser.token), data: item });
        const response = await request.post('/api/wishlist', { headers: authHeader(newUser.token), data: item });

        expect(response.status()).toBe(409);
        const body = await response.json();
        expect(body.error.code).toBe('ALREADY_IN_WISHLIST');
    });

    test('@api Remove a product from the wishlist (204)', async ({ request }) => {
        const newUser = await createNewUser(request);
        await request.post('/api/wishlist', {
            headers: authHeader(newUser.token),
            data: { productId: testData.products.tee }
        });

        const response = await request.delete('/api/wishlist/' + testData.products.tee, {
            headers: authHeader(newUser.token)
        });

        expect(response.status()).toBe(204); // 204 = success with no body
    });

    test('@api Adding a product that does not exist returns 404', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.post('/api/wishlist', {
            headers: authHeader(newUser.token),
            data: { productId: testData.products.notExisting }
        });

        expect(response.status()).toBe(404);
    });
});
