const http = require('http');

function test(path, cookies = '') {
    return new Promise((resolve) => {
        http.get('http://localhost:3000' + path, { headers: { Cookie: cookies } }, (res) => {
            console.log(`GET ${path} with cookies "${cookies}" -> Status: ${res.statusCode}, Location: ${res.headers.location}`);
            resolve({ status: res.statusCode, location: res.headers.location, setCookie: res.headers['set-cookie'] });
        }).on('error', (e) => {
            console.error(e);
            resolve({ error: e });
        });
    });
}

async function run() {
    await test('/');
    await test('/auth/login');
    await test('/reseller/dashboard');

    // Try with some dummy i18next cookie
    await test('/', 'i18next=en');

    // Try change language
    await test('/change-language/en');
}

run();
