const http = require('http');

const postData = JSON.stringify({
    email: 'tpo@example.com',
    password: 'tpo123'
});

const loginOptions = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const loginReq = http.request(loginOptions, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        try {
            const loginResult = JSON.parse(data);
            console.log('Login response:', loginResult);
            
            if (loginResult.token) {
                // Now test get companies
                const token = loginResult.token;
                const getCompaniesOptions = {
                    hostname: 'localhost',
                    port: 5000,
                    path: '/api/master-companies',
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };
                
                const companiesReq = http.request(getCompaniesOptions, (companiesRes) => {
                    let companiesData = '';
                    
                    companiesRes.on('data', (chunk) => {
                        companiesData += chunk;
                    });
                    
                    companiesRes.on('end', () => {
                        console.log('\nCompanies response:', companiesData);
                    });
                });
                
                companiesReq.end();
            }
        } catch (e) {
            console.error('Error parsing JSON:', e);
        }
    });
});

loginReq.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

loginReq.write(postData);
loginReq.end();

