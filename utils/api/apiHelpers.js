// Small helper functions shared by the API tests.
// Every function takes Playwright's `request` object. The base URL (http://localhost:3000)
// comes from the "api" project in playwright.config.js, so paths start with /api/...

const testData = require('../../test-data/apiTestData.json');

// Logs in and returns the token.
async function getToken(request, username) {
    const response = await request.post('/api/auth/login', {
        data: { username: username, password: testData.password }
    });
    const body = await response.json();
    return body.token;
}

// Returns the header that protected endpoints need.
function authHeader(token) {
    return { Authorization: 'Bearer ' + token };
}

// Registers a brand-new user and returns { token, user }.
// Tests that change data (cart, orders, wishlist) use their own new user,
// so tests running at the same time never change each other's data.
async function createNewUser(request) {
    const uniqueId = Date.now().toString().slice(-8) + Math.floor(Math.random() * 1000);
    const username = 'user_' + uniqueId;

    const response = await request.post('/api/auth/register', {
        data: {
            username: username,
            email: username + '@shoplab.test',
            password: testData.password,
            firstName: 'Api',
            lastName: 'Tester'
        }
    });
    const body = await response.json();
    return { token: body.token, user: body.user };
}

// Adds a product to the cart of the user who owns the token.
async function addToCart(request, token, productId, quantity) {
    return request.post('/api/cart/items', {
        headers: authHeader(token),
        data: { productId: productId, quantity: quantity }
    });
}

// Puts one toothbrush in the cart and places an order. Returns the order.
async function placeOrder(request, token) {
    await addToCart(request, token, testData.products.toothbrush, 1);
    const response = await request.post('/api/orders', {
        headers: authHeader(token),
        data: { shippingAddress: testData.shippingAddress, payment: testData.payment }
    });
    return response.json();
}

module.exports = { getToken, authHeader, createNewUser, addToCart, placeOrder };
