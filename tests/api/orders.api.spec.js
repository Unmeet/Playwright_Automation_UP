const { test, expect } = require('@playwright/test');
const { getToken, authHeader, createNewUser, addToCart, placeOrder } = require('../../utils/api/apiHelpers');
const testData = require('../../test-data/apiTestData.json');

test.describe('Orders API', () => {

    test('@api Place an order', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.toothbrush, 2);

        const response = await request.post('/api/orders', {
            headers: authHeader(newUser.token),
            data: { shippingAddress: testData.shippingAddress, payment: testData.payment }
        });

        expect(response.status()).toBe(201);
        const order = await response.json();
        expect(order.id).toBeTruthy();
        expect(order.status).toBe('placed');
        expect(order.items[0].quantity).toBe(2);
        expect(order.payment.last4).toBe('1111'); // only the last 4 digits are stored
        expect(order.shippingAddress.city).toBe('Austin');
    });

    test('@api After placing an order the cart is empty', async ({ request }) => {
        const newUser = await createNewUser(request);
        await placeOrder(request, newUser.token);

        const response = await request.get('/api/cart', { headers: authHeader(newUser.token) });

        const cart = await response.json();
        expect(cart.items.length).toBe(0);
    });

    test('@api Get one order by id', async ({ request }) => {
        const newUser = await createNewUser(request);
        const order = await placeOrder(request, newUser.token);

        const response = await request.get('/api/orders/' + order.id, { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.id).toBe(order.id);
        expect(body.total).toBe(order.total);
    });

    test('@api List my orders', async ({ request }) => {
        const newUser = await createNewUser(request);
        const firstOrder = await placeOrder(request, newUser.token);
        const secondOrder = await placeOrder(request, newUser.token);

        const response = await request.get('/api/orders', { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.data.length).toBe(2);
        expect(body.data[0].id).toBe(secondOrder.id); // newest order first
        expect(body.data[1].id).toBe(firstOrder.id);
    });

    test('@api Ordering with an empty cart returns 400', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.post('/api/orders', {
            headers: authHeader(newUser.token),
            data: { shippingAddress: testData.shippingAddress, payment: testData.payment }
        });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('CART_EMPTY');
    });

    test('@api Ordering with an invalid address returns 400', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.toothbrush, 1);

        const badAddress = { ...testData.shippingAddress, country: 'USA' }; // must be 2 letters

        const response = await request.post('/api/orders', {
            headers: authHeader(newUser.token),
            data: { shippingAddress: badAddress, payment: testData.payment }
        });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('VALIDATION_ERROR');
        expect(body.error.details[0].field).toBe('shippingAddress.country');
    });

    test('@api A declined card returns 402', async ({ request }) => {
        const newUser = await createNewUser(request);
        await addToCart(request, newUser.token, testData.products.toothbrush, 1);

        const declinedPayment = { ...testData.payment, cardNumber: testData.declinedCardNumber };

        const response = await request.post('/api/orders', {
            headers: authHeader(newUser.token),
            data: { shippingAddress: testData.shippingAddress, payment: declinedPayment }
        });

        expect(response.status()).toBe(402);
        const body = await response.json();
        expect(body.error.code).toBe('PAYMENT_DECLINED');
    });

    test('@api error_user always gets 500 when placing an order', async ({ request }) => {
        const token = await getToken(request, testData.users.error);
        await request.delete('/api/cart', { headers: authHeader(token) });
        await addToCart(request, token, testData.products.toothbrush, 1);

        const response = await request.post('/api/orders', {
            headers: authHeader(token),
            data: { shippingAddress: testData.shippingAddress, payment: testData.payment }
        });

        expect(response.status()).toBe(500);
        const body = await response.json();
        expect(body.error.code).toBe('PAYMENT_SERVICE_UNAVAILABLE');
    });

    test('@api A user cannot see another user\'s order (403)', async ({ request }) => {
        const owner = await createNewUser(request);
        const otherUser = await createNewUser(request);
        const order = await placeOrder(request, owner.token);

        const response = await request.get('/api/orders/' + order.id, { headers: authHeader(otherUser.token) });

        expect(response.status()).toBe(403);
    });

    test('@api An order that does not exist returns 404', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.get('/api/orders/9999999', { headers: authHeader(newUser.token) });

        expect(response.status()).toBe(404);
        const body = await response.json();
        expect(body.error.code).toBe('ORDER_NOT_FOUND');
    });

    test('@api Cancel an order, then cancelling again returns 409', async ({ request }) => {
        const newUser = await createNewUser(request);
        const order = await placeOrder(request, newUser.token);

        const cancelResponse = await request.post('/api/orders/' + order.id + '/cancel', {
            headers: authHeader(newUser.token)
        });
        expect(cancelResponse.status()).toBe(200);
        const cancelledOrder = await cancelResponse.json();
        expect(cancelledOrder.status).toBe('cancelled');

        const secondCancel = await request.post('/api/orders/' + order.id + '/cancel', {
            headers: authHeader(newUser.token)
        });
        expect(secondCancel.status()).toBe(409);
    });
});
