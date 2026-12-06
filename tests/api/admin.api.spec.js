const { test, expect } = require('@playwright/test');
const { getToken, authHeader, createNewUser } = require('../../utils/api/apiHelpers');
const testData = require('../../test-data/apiTestData.json');

// Admin tests only change products they create themselves,
// so other tests running at the same time are not affected.
test.describe('Admin API', () => {

    test('@api Admin can create, update and delete a product', async ({ request }) => {
        const adminToken = await getToken(request, testData.users.admin);

        // 1. Create
        const createResponse = await request.post('/api/products', {
            headers: authHeader(adminToken),
            data: { name: 'Test Product', category: 'electronics', price: 9.99, stock: 10 }
        });
        expect(createResponse.status()).toBe(201);
        const product = await createResponse.json();
        expect(product.name).toBe('Test Product');

        // 2. Update the price
        const updateResponse = await request.patch('/api/products/' + product.id, {
            headers: authHeader(adminToken),
            data: { price: 15 }
        });
        expect(updateResponse.status()).toBe(200);
        const updatedProduct = await updateResponse.json();
        expect(updatedProduct.price).toBe(15);

        // 3. Delete
        const deleteResponse = await request.delete('/api/products/' + product.id, {
            headers: authHeader(adminToken)
        });
        expect(deleteResponse.status()).toBe(204);

        // 4. The product is gone
        const getResponse = await request.get('/api/products/' + product.id);
        expect(getResponse.status()).toBe(404);
    });

    test('@api Creating a product with invalid data returns 400', async ({ request }) => {
        const adminToken = await getToken(request, testData.users.admin);

        const response = await request.post('/api/products', {
            headers: authHeader(adminToken),
            data: { name: 'X', category: 'toys', price: -1, stock: 10 }
        });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('@api A customer cannot create a product (403)', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.post('/api/products', {
            headers: authHeader(newUser.token),
            data: { name: 'Not Allowed', category: 'electronics', price: 9.99, stock: 10 }
        });

        expect(response.status()).toBe(403);
        const body = await response.json();
        expect(body.error.code).toBe('FORBIDDEN');
    });

    test('@api Admin can list all users', async ({ request }) => {
        const adminToken = await getToken(request, testData.users.admin);

        const response = await request.get('/api/users', { headers: authHeader(adminToken) });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBeGreaterThanOrEqual(5);
        expect(body.data[0].password).toBeUndefined();
    });

    test('@api Admin can get one user by id', async ({ request }) => {
        const adminToken = await getToken(request, testData.users.admin);

        const response = await request.get('/api/users/1', { headers: authHeader(adminToken) });

        expect(response.status()).toBe(200);
        const user = await response.json();
        expect(user.username).toBe('standard_user');
    });

    test('@api A customer cannot list users (403)', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.get('/api/users', { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(403);
    });
});
