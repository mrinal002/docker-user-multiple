// const fetch = require('node-fetch'); // Using built-in fetch


async function run() {
    const baseUrl = 'http://localhost:3000'; // Using 3001 as 3000 is busy


    // 1. Login
    console.log('Logging in...');
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'test@gmail.com',
            password: '12345678mM#'
        })
    });

    if (!loginRes.ok) {
        console.error('Login failed:', await loginRes.text());
        return;
    }

    const cookie = loginRes.headers.get('set-cookie');
    console.log('Login successful, cookie:', cookie);

    // 2. Get Register Options
    console.log('Getting register options...');
    const optionsRes = await fetch(`${baseUrl}/api/auth/passkeys/register/options`, {
        method: 'POST',
        headers: {
            'Cookie': cookie
        }
    });

    const text = await optionsRes.text();
    console.log('Status:', optionsRes.status);
    console.log('Response:', text);
}

run().catch(console.error);
