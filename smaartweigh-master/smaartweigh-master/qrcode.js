const QRCode = require('qrcode');

// 🔥 Replace with YOUR IP (important if using phone)
const url = 'http://10.145.228.91:3000/scan/WX-001';

QRCode.toFile('qr.png', url, function (err) {
  if (err) throw err;
  console.log('QR saved as qr.png');
});