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
  document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));
  const target = document.getElementById(id);
  if (target) target.classList.remove('hidden');

  chartPageVisible = id === 'chartMain';
  if (chartPageVisible && chartDataReady) {
    if (apexChartInstance) {
      apexChartInstance.destroy();
      apexChartInstance = null;
    }
    renderChart();
    updateSummaryBoxes();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById('toggleSidebar');
  toggleBtn?.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    sidebar?.classList.toggle('sidebar-visible');
    toggleBtn.classList.toggle('active');
  });

  document.getElementById('parameterSelectorGroup')?.addEventListener('change', () => {
    if (chartPageVisible && chartDataReady) {
      if (apexChartInstance) {
        apexChartInstance.destroy();
        apexChartInstance = null;
      }
      renderChart();
    }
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
    <entry><time>06:00</time><date>2025-10-27</date><temperature>24.5</temperature><ph>6.2</ph><light>1500</light><moisture>55</moisture></entry>
    <entry><time>07:00</time><date>2025-10-27</date><temperature>23.8</temperature><ph>6.0</ph><light>1200</light><moisture>52</moisture></entry>
    <entry><time>08:00</time><date>2025-10-27</date><temperature>25.2</temperature><ph>6.3</ph><light>1650</light><moisture>58</moisture></entry>
    <entry><time>09:00</time><date>2025-10-27</date><temperature>24.0</temperature><ph>6.1</ph><light>1800</light><moisture>60</moisture></entry>
    <entry><time>10:00</time><date>2025-10-27</date><temperature>25.0</temperature><ph>6.4</ph><light>1900</light><moisture>50</moisture></entry>
    <entry><time>11:00</time><date>2025-10-27</date><temperature>22.5</temperature><ph>6.0</ph><light>1350</light><moisture>48</moisture></entry>
    <entry><time>12:00</time><date>2025-10-27</date><temperature>23.0</temperature><ph>5.9</ph><light>1400</light><moisture>53</moisture></entry>
    <entry><time>13:00</time><date>2025-10-27</date><temperature>24.2</temperature><ph>6.2</ph><light>1600</light><moisture>57</moisture></entry>
    <entry><time>14:00</time><date>2025-10-27</date><temperature>25.8</temperature><ph>6.3</ph><light>1700</light><moisture>49</moisture></entry>
    <entry><time>15:00</time><date>2025-10-27</date><temperature>24.6</temperature><ph>6.1</ph><light>1550</light><moisture>51</moisture></entry>
    <entry><time>16:00</time><date>2025-10-27</date><temperature>23.5</temperature><ph>6.0</ph><light>1450</light><moisture>54</moisture></entry>
    <entry><time>17:00</time><date>2025-10-27</date><temperature>22.8</temperature><ph>5.8</ph><light>1300</light><moisture>56</moisture></entry>
    <entry><time>18:00</time><date>2025-10-27</date><temperature>21.5</temperature><ph>6.2</ph><light>1100</light><moisture>60</moisture></entry>
    <entry><time>19:00</time><date>2025-10-27</date><temperature>20.2</temperature><ph>6.0</ph><light>1050</light><moisture>59</moisture></entry>
    <entry><time>20:00</time><date>2025-10-27</date><temperature>19.8</temperature><ph>5.9</ph><light>1000</light><moisture>61</moisture></entry>
    <entry><time>21:00</time><date>2025-10-27</date><temperature>19.0</temperature><ph>6.1</ph><light>1020</light><moisture>62</moisture></entry>
    <entry><time>22:00</time><date>2025-10-27</date><temperature>18.5</temperature><ph>6.3</ph><light>1080</light><moisture>60</moisture></entry>
    <entry><time>23:00</time><date>2025-10-27</date><temperature>18.2</temperature><ph>6.0</ph><light>1150</light><moisture>58</moisture></entry>
    <entry><time>00:00</time><date>2025-10-28</date><temperature>18.0</temperature><ph>5.7</ph><light>1120</light><moisture>55</moisture></entry>
    <entry><time>01:00</time><date>2025-10-28</date><temperature>18.3</temperature><ph>6.2</ph><light>1180</light><moisture>53</moisture></entry>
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
  updateSummaryBoxes();
}

function renderChart() {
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

  const chartContainer = document.querySelector('#cropChart');
  if (!chartContainer) return;

  if (apexChartInstance) {
    apexChartInstance.destroy();
    apexChartInstance = null;
  }

  apexChartInstance = new ApexCharts(chartContainer, options);
  apexChartInstance.render();
}

function checkRange(value, min, max) {
  return value >= min && value <= max;
}

function updateSummaryBoxes() {
  const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;

  const avgTemp = avg(chartData.temperatures).toFixed(1);
  const avgMoist = avg(chartData.moisture).toFixed(1);
  const avgPH = avg(chartData.ph).toFixed(2);
  const avgLight = avg(chartData.light).toFixed(0);

  const tempBox = document.getElementById('avgTemperature');
  const moistBox = document.getElementById('avgMoisture');
  const phLightBox = document.getElementById('avgPHLight');

  tempBox.innerHTML = `
    <h3>Average Temperature</h3>
    <p>${avgTemp}°C</p>
    <p>${checkRange(avgTemp, 18, 26) ? 'Within optimal range' : 'Outside optimal range'}</p>
  `;
  tempBox.className = `summary-box ${checkRange(avgTemp, 18, 26) ? 'pass' : 'fail'}`;

  moistBox.innerHTML = `
    <h3>Average Moisture</h3>
    <p>${avgMoist}%</p>
    <p>${checkRange(avgMoist, 45, 65) ? 'Within optimal range' : 'Outside optimal range'}</p>
  `;
  moistBox.className = `summary-box ${checkRange(avgMoist, 45, 65) ? 'pass' : 'fail'}`;

  phLightBox.innerHTML = `
    <h3>Average pH Level & Light Intensity</h3>
    <p>pH: ${avgPH} | Light: ${avgLight} lux</p>
    <p>
      ${checkRange(avgPH, 5.5, 6.5) ? 'pH OK' : 'pH Off'}<br>
      ${checkRange(avgLight, 1000, 2000) ? 'Light OK' : 'Light Off'}
    </p>
  `;
  phLightBox.className = `summary-box ${
    checkRange(avgPH, 5.5, 6.5) && checkRange(avgLight, 1000, 2000) ? 'pass' : 'fail'
  }`;
}
