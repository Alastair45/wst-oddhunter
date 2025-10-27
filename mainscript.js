let chartDataReady = false;
let chartPageVisible = false;
let apexChartInstance = null;

const chartData = {
  times: [],
  temperatures: [],
  moisture: [],
  ph: [],
  light: []
};

function showPage(id) {
  console.log(`Switching to: ${id}`);

  document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));
  const target = document.getElementById(id);
  if (target) target.classList.remove('hidden');

  chartPageVisible = id === 'chartMain';
  if (chartPageVisible && chartDataReady) renderChart();
}

document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ Script loaded and DOM ready");

  document.getElementById('toggleSidebar')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('hidden');
  });

  document.getElementById('btnArticle')?.addEventListener('click', () => showPage('articleMain'));
  document.getElementById('btnTable')?.addEventListener('click', () => showPage('tableMain'));
  document.getElementById('btnChart')?.addEventListener('click', () => showPage('chartMain'));

  loadEmbeddedXMLData();
  showPage('articleMain');
});

function loadEmbeddedXMLData() {
  const xmlString = `
    <crop name="pechay">
      <entry><time>06:00</time><date>2025-10-27</date><temperature>27.3</temperature><ph>6.9</ph><light>1923</light><moisture>59</moisture></entry>
      <entry><time>07:00</time><date>2025-10-27</date><temperature>26.9</temperature><ph>6.7</ph><light>1305</light><moisture>47</moisture></entry>
      <entry><time>08:00</time><date>2025-10-27</date><temperature>27.4</temperature><ph>6.8</ph><light>1199</light><moisture>49</moisture></entry>
      <entry><time>09:00</time><date>2025-10-27</date><temperature>27.0</temperature><ph>6.5</ph><light>1811</light><moisture>55</moisture></entry>
      <entry><time>10:00</time><date>2025-10-27</date><temperature>27.5</temperature><ph>6.5</ph><light>1051</light><moisture>58</moisture></entry>
      <entry><time>11:00</time><date>2025-10-27</date><temperature>26.4</temperature><ph>6.8</ph><light>1309</light><moisture>42</moisture></entry>
      <entry><time>12:00</time><date>2025-10-27</date><temperature>27.2</temperature><ph>6.8</ph><light>1142</light><moisture>52</moisture></entry>
      <entry><time>13:00</time><date>2025-10-27</date><temperature>27.5</temperature><ph>6.9</ph><light>1462</light><moisture>54</moisture></entry>
      <entry><time>14:00</time><date>2025-10-27</date><temperature>24.8</temperature><ph>6.5</ph><light>1149</light><moisture>49</moisture></entry>
      <entry><time>15:00</time><date>2025-10-27</date><temperature>25.5</temperature><ph>7.0</ph><light>1758</light><moisture>47</moisture></entry>
    </crop>
  `;

  const data = new window.DOMParser().parseFromString(xmlString, 'text/xml');
  const entries = data.querySelectorAll('entry');
  const tbody = document.querySelector('#cropTable tbody');
  if (!tbody || !entries.length) return;

  tbody.innerHTML = '';
  chartData.times = [];
  chartData.temperatures = [];
  chartData.moisture = [];
  chartData.ph = [];
  chartData.light = [];

  entries.forEach(entry => {
    const time = entry.querySelector('time')?.textContent || '';
    const date = entry.querySelector('date')?.textContent || '';
    const temp = parseFloat(entry.querySelector('temperature')?.textContent || 0);
    const phVal = parseFloat(entry.querySelector('ph')?.textContent || 0);
    const lightVal = parseFloat(entry.querySelector('light')?.textContent || 0);
    const moist = parseFloat(entry.querySelector('moisture')?.textContent || 0);

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${time}</td>
      <td>${date}</td>
      <td>${temp.toFixed(1)}</td>
      <td>${phVal.toFixed(2)}</td>
      <td>${lightVal.toFixed(0)}</td>
      <td>${moist.toFixed(1)}</td>
    `;
    tbody.appendChild(row);

    chartData.times.push(`${date} ${time}`);
    chartData.temperatures.push(temp);
    chartData.moisture.push(moist);
    chartData.ph.push(phVal);
    chartData.light.push(lightVal);
  });

  chartDataReady = true;
  if (chartPageVisible) renderChart();
}

function renderChart() {
  console.log("📊 Rendering ApexChart...");

  const selected = document.querySelector('input[name="parameter"]:checked')?.value || 'all';
  const labels = chartData.times.slice(-50);
  const series = [];

  const paramMap = {
    temperature: {
      name: 'Temperature (°C)',
      data: chartData.temperatures.slice(-50),
      color: '#007f5f'
    },
    moisture: {
      name: 'Soil Moisture (%)',
      data: chartData.moisture.slice(-50),
      color: '#2e8b57'
    },
    ph: {
      name: 'pH Level',
      data: chartData.ph.slice(-50),
      color: '#4682b4'
    },
    light: {
      name: 'Light Intensity (lux)',
      data: chartData.light.slice(-50),
      color: '#20b2aa'
    }
  };

  if (selected === 'all') {
    Object.values(paramMap).forEach(param => {
      series.push({ name: param.name, data: param.data });
    });
  } else {
    const param = paramMap[selected];
    series.push({ name: param.name, data: param.data });
  }

  const options = {
    chart: {
      type: 'line',
      height: 400,
      animations: { enabled: true, easing: 'easeinout', speed: 800 }
    },
    series: series,
    xaxis: { categories: labels },
    colors: selected === 'all'
      ? Object.values(paramMap).map(p => p.color)
      : [paramMap[selected].color],
    stroke: { curve: 'smooth' },
    title: { text: 'Hydrophonics Crop Conditions Over Time', align: 'left' },
    legend: { position: 'top' }
  };

  if (apexChartInstance) {
    apexChartInstance.destroy();
    apexChartInstance = null;
  }

  const chartContainer = document.querySelector('#cropChart');
  if (!chartContainer) {
    console.error("❌ Chart container not found!");
    return;
  }

  apexChartInstance = new ApexCharts(chartContainer, options);
  apexChartInstance.render();
}

let chartRenderTimeout;
document.getElementById('parameterSelectorGroup')?.addEventListener('change', () => {
  if (chartPageVisible && chartDataReady) {
    clearTimeout(chartRenderTimeout);
    chartRenderTimeout = setTimeout(renderChart, 200);
  }
});
