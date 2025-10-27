const fs = require('fs');

let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<crop name="pechay">\n';

for (let i = 0; i < 100; i++) {
  const hour = String(6 + (i % 12)).padStart(2, '0') + ':00';
  const date = `2025-10-${27 + Math.floor(i / 12)}`;
  const temp = (24 + Math.random() * 4).toFixed(1);
  const ph = (6.5 + Math.random() * 0.5).toFixed(1);
  const light = Math.floor(1000 + Math.random() * 1000);
  const moisture = Math.floor(40 + Math.random() * 20);

  xml += `  <entry>\n`;
  xml += `    <time>${hour}</time>\n`;
  xml += `    <date>${date}</date>\n`;
  xml += `    <temperature>${temp}</temperature>\n`;
  xml += `    <ph>${ph}</ph>\n`;
  xml += `    <light>${light}</light>\n`;
  xml += `    <moisture>${moisture}</moisture>\n`;
  xml += `  </entry>\n`;
}

xml += '</crop>';

fs.writeFileSync('database/cropdata.xml', xml);
console.log('✅ cropdata.xml with 100 entries generated.');
