const { test, expect } = require('@playwright/test');

test.describe('Utility API', () => {

    test('@api Health check returns ok', async ({ request }) => {
        const response = await request.get('/api/health');

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.status).toBe('ok');
    });

    test('@api An unknown path returns 404', async ({ request }) => {
        const response = await request.get('/api/does-not-exist');

        expect(response.status()).toBe(404);
        const body = await response.json();
        expect(body.error.code).toBe('ROUTE_NOT_FOUND');
    });

    test('@api A wrong HTTP method returns 405', async ({ request }) => {
        const response = await request.delete('/api/health');

        expect(response.status()).toBe(405);
        const body = await response.json();
        expect(body.error.code).toBe('METHOD_NOT_ALLOWED');
    });

    test('@api Echo returns what we send', async ({ request }) => {
        const response = await request.post('/api/echo', {
            data: { hello: 'world' }
        });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.method).toBe('POST');
        expect(body.body.hello).toBe('world');
    });

    test('@api Ask for any status code, for example 418', async ({ request }) => {
        const response = await request.get('/api/status/418');

        expect(response.status()).toBe(418);
    });

    test('@api Delay endpoint answers after 1 second', async ({ request }) => {
        const startTime = Date.now();
        const response = await request.get('/api/delay/1');
        const timeTaken = Date.now() - startTime;

        expect(response.status()).toBe(200);
        expect(timeTaken).toBeGreaterThan(900);
    });

    test('@api Flaky endpoint succeeds if we retry', async ({ request }) => {
        // /api/flaky fails with 503 about half the time, so try up to 10 times.
        let status = 0;
        for (let attempt = 1; attempt <= 10; attempt++) {
            const response = await request.get('/api/flaky');
            status = response.status();
            if (status === 200) {
                break;
            }
        }
        expect(status).toBe(200);
    });

    test('@api Rate limit: the 6th call in a minute returns 429', async ({ request }) => {
        // The limit is counted per client, so send a unique client id.
        const headers = { 'X-Client-Id': 'client-' + Date.now() + '-' + Math.random() };

        for (let call = 1; call <= 5; call++) {
            const response = await request.get('/api/limited', { headers: headers });
            expect(response.status()).toBe(200);
        }

        const sixthResponse = await request.get('/api/limited', { headers: headers });
        expect(sixthResponse.status()).toBe(429);
        expect(sixthResponse.headers()['retry-after']).toBeTruthy();
    });

    test('@api Download the products CSV file', async ({ request }) => {
        const response = await request.get('/api/files/sample.csv');

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('text/csv');

        const text = await response.text();
        const firstLine = text.split('\n')[0];
        expect(firstLine).toBe('id,name,category,price,stock');
    });
});
