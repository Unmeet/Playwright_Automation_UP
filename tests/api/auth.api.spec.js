const { test, expect } = require('@playwright/test');
const { getToken, authHeader, createNewUser } = require('../../utils/api/apiHelpers');
const testData = require('../../test-data/apiTestData.json');

test.describe('Auth API', () => {

    test('@api Login with a valid user returns a token', async ({ request }) => {
        const response = await request.post('/api/auth/login', {
            data: { username: testData.users.standard, password: testData.password }
        });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.token).toBeTruthy();
        expect(body.user.username).toBe('standard_user');
        expect(body.user.password).toBeUndefined(); // the password must never be returned
    });

    test('@api Login with a wrong password returns 401', async ({ request }) => {
        const response = await request.post('/api/auth/login', {
            data: { username: testData.users.standard, password: 'Wrong@123' }
        });

        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error.code).toBe('INVALID_CREDENTIALS');
    });

    test('@api Login without username and password returns 400', async ({ request }) => {
        const response = await request.post('/api/auth/login', { data: {} });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('VALIDATION_ERROR');
    });

    test('@api Locked user cannot log in (423)', async ({ request }) => {
        const response = await request.post('/api/auth/login', {
            data: { username: testData.users.locked, password: testData.password }
        });

        expect(response.status()).toBe(423);
        const body = await response.json();
        expect(body.error.code).toBe('ACCOUNT_LOCKED');
    });

    test('@api Slow user logs in after about 3 seconds', async ({ request }) => {
        const startTime = Date.now();
        const response = await request.post('/api/auth/login', {
            data: { username: testData.users.slow, password: testData.password }
        });
        const timeTaken = Date.now() - startTime;

        expect(response.status()).toBe(200);
        expect(timeTaken).toBeGreaterThan(2900);
    });

    test('@api GET /auth/me returns the logged-in user', async ({ request }) => {
        const token = await getToken(request, testData.users.standard);

        const response = await request.get('/api/auth/me', { headers: authHeader(token) });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.user.username).toBe('standard_user');
    });

    test('@api Calling a protected endpoint without a token returns 401', async ({ request }) => {
        const response = await request.get('/api/auth/me');

        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error.code).toBe('AUTH_REQUIRED');
    });

    test('@api Calling a protected endpoint with a fake token returns 401', async ({ request }) => {
        const response = await request.get('/api/auth/me', { headers: authHeader('fake_token') });

        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error.code).toBe('INVALID_TOKEN');
    });

    test('@api After logout the token no longer works', async ({ request }) => {
        const newUser = await createNewUser(request);

        const logoutResponse = await request.post('/api/auth/logout', { headers: authHeader(newUser.token) });
        expect(logoutResponse.status()).toBe(200);

        const meResponse = await request.get('/api/auth/me', { headers: authHeader(newUser.token) });
        expect(meResponse.status()).toBe(401);
    });

    test('@api Register a new user returns 201 and a token', async ({ request }) => {
        const username = 'new_' + Date.now().toString().slice(-8);

        const response = await request.post('/api/auth/register', {
            data: {
                username: username,
                email: username + '@shoplab.test',
                password: testData.password,
                firstName: 'New',
                lastName: 'User'
            }
        });

        expect(response.status()).toBe(201);
        const body = await response.json();
        expect(body.token).toBeTruthy();
        expect(body.user.username).toBe(username);
        expect(body.user.role).toBe('customer');
    });

    test('@api Register with an existing username returns 409', async ({ request }) => {
        const response = await request.post('/api/auth/register', {
            data: {
                username: testData.users.standard, // already exists
                email: 'someone_new@shoplab.test',
                password: testData.password,
                firstName: 'Copy',
                lastName: 'User'
            }
        });

        expect(response.status()).toBe(409);
        const body = await response.json();
        expect(body.error.code).toBe('USERNAME_TAKEN');
    });

    test('@api Register with a weak password returns 400', async ({ request }) => {
        const response = await request.post('/api/auth/register', {
            data: {
                username: 'weak_' + Date.now().toString().slice(-8),
                email: 'weak_' + Date.now() + '@shoplab.test',
                password: 'weak', // too short, no capital, no number, no symbol
                firstName: 'Weak',
                lastName: 'Password'
            }
        });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.error.code).toBe('VALIDATION_ERROR');
        expect(body.error.details[0].field).toBe('password');
    });

    test('@api Update the profile with PATCH /auth/me', async ({ request }) => {
        const newUser = await createNewUser(request);

        const response = await request.patch('/api/auth/me', {
            headers: authHeader(newUser.token),
            data: { firstName: 'Updated' }
        });

        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.user.firstName).toBe('Updated');
    });
});
