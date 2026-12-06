// Helper for hybrid tests: create an order through the API, then check it in the UI.
// The apiContext must point to the local ShopLab server, for example:
//   const apiContext = await request.newContext({ baseURL: 'http://localhost:3000' });

class APiUtils {
    constructor(apiContext, loginPayLoad) {
        this.apiContext = apiContext;
        this.loginPayLoad = loginPayLoad; // { username, password }
    }

    // Logs in and returns the token.
    async fetchToken() {
        const loginResponse = await this.apiContext.post('/api/auth/login', { data: this.loginPayLoad });
        const loginResponseJson = await loginResponse.json();
        return loginResponseJson.token;
    }

    // Logs in, adds one product to the cart and places an order.
    // Returns { token, orderId }.
    async createOrder(orderPayLoad) {
        const token = await this.fetchToken();
        const headers = { Authorization: 'Bearer ' + token };

        // Start with an empty cart, then add one toothbrush (product 22).
        await this.apiContext.delete('/api/cart', { headers: headers });
        await this.apiContext.post('/api/cart/items', {
            headers: headers,
            data: { productId: 22, quantity: 1 }
        });

        const orderResponse = await this.apiContext.post('/api/orders', {
            headers: headers,
            data: orderPayLoad
        });
        const orderResponseJson = await orderResponse.json();

        return { token: token, orderId: orderResponseJson.id };
    }
}

module.exports = { APiUtils };
