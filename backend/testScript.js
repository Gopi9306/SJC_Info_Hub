const http = require('http');

const data = JSON.stringify({
  name: "Testing Student",
  role: "Student",
  registerNumber: "12341235",
  dob: "2000-01-01",
  department: "661414166246146114141414", // dummy hex
  classroom: "661414166246146114141414"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/users',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let resData = '';
  res.on('data', chunk => resData += chunk);
  res.on('end', () => console.log('Response:', res.statusCode, resData));
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
