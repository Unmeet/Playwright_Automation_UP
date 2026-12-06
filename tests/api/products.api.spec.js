const { test, expect } = require('@playwright/test');
const { authHeader, createNewUser } = require('../../utils/api/apiHelpers');
const testData = require('../../test-data/apiTestData.json');

test.describe('Products API', () => {

    test('@api Get products returns the first page of 12 products', async ({ request }) => {
        const response = await request.get('/api/products');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(12);
        expect(body.meta.page).toBe(1);
        expect(body.data[0].name).toBe('Aurora Wireless Headphones');
    });

    test('@api Get products with limit and page', async ({ request }) => {
        const response = await request.get('/api/products?limit=5&page=2');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(5);
        expect(body.data[0].id).toBe(6); // page 2 starts at the 6th product
    });

    test('@api Filter products by category', async ({ request }) => {
        const response = await request.get('/api/products?category=books');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(4);
        for (const product of body.data) {
            expect(product.category).toBe('books');
        }
    });

    test('@api Sort products by price, lowest first', async ({ request }) => {
        const response = await request.get('/api/products?sort=price_asc&limit=50');

        expect(response.status()).toBe(200);
        const body = await response.json();
        for (let i = 1; i < body.data.length; i++) {
            expect(body.data[i].price).toBeGreaterThanOrEqual(body.data[i - 1].price);
        }
    });

    test('@api Search products by name', async ({ request }) => {
        const response = await request.get('/api/products?search=webcam');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(1);
        expect(body.data[0].name).toBe('Lumen 4K Webcam');
    });

    test('@api inStock=true hides sold-out products', async ({ request }) => {
        const response = await request.get('/api/products?inStock=true&limit=50');

        expect(response.status()).toBe(200);
        const body = await response.json();
        for (const product of body.data) {
            expect(product.stock).toBeGreaterThan(0);
        }
    });

    test('@api An invalid query parameter returns 400', async ({ request }) => {
        const response = await request.get('/api/products?limit=100'); // the maximum is 50

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('INVALID_QUERY');
    });

    test('@api Get one product by id', async ({ request }) => {
        const response = await request.get('/api/products/' + testData.products.tee);

        expect(response.status()).toBe(200);
        const product = await response.json();
        expect(product.name).toBe('Everyday Cotton Tee');
        expect(product.price).toBe(19.99);
        expect(product.category).toBe('fashion');
    });

    test('@api A product that does not exist returns 404', async ({ request }) => {
        const response = await request.get('/api/products/' + testData.products.notExisting);

        expect(response.status()).toBe(404);
        const body = await response.json();
        expect(body.error.code).toBe('PRODUCT_NOT_FOUND');
    });

    test('@api A product id that is not a number returns 400', async ({ request }) => {
        const response = await request.get('/api/products/abc');

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('INVALID_ID');
    });

    test('@api Get all 6 categories', async ({ request }) => {
        const response = await request.get('/api/categories');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(6);
        expect(body.data[0].id).toBe('electronics');
    });

    test('@api Get the reviews of a product', async ({ request }) => {
        const response = await request.get('/api/products/1/reviews');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBeGreaterThan(0);
    });

    test('@api A user can review a product only once', async ({ request }) => {
        const newUser = await createNewUser(request);
        const review = { rating: 5, comment: 'Very useful book.' };

        const firstResponse = await request.post('/api/products/13/reviews', {
            headers: authHeader(newUser.token),
            data: review
        });
        expect(firstResponse.status()).toBe(201);

        const secondResponse = await request.post('/api/products/13/reviews', {
            headers: authHeader(newUser.token),
            data: review
        });
        expect(secondResponse.status()).toBe(409);
        const body = await secondResponse.json();
        expect(body.error.code).toBe('ALREADY_REVIEWED');
    });
});
