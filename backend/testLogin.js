const http = require('http');

const data = JSON.stringify({
  registerNumber: "23UCS173", // Notice it is uppercase
  dob: "2005-11-04" // The actual date in DB
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/student-login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let resData = '';
  res.on('data', chunk => resData += chunk);
  res.on('end', () => console.log('Login Response:', res.statusCode, resData));
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
