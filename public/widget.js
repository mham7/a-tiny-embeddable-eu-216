(function () {
  // Helper: escape HTML by using textContent
  function setText(el, txt) {
    el.textContent = txt;
  }

  // Validate symbols: allow letters, numbers, dot, comma, spaces
  function sanitizeSymbols(str) {
    const cleaned = str.replace(/[^A-Za-z0-9.,]/g, '');
    // remove duplicate commas/spaces
    return cleaned.replace(/,+/g, ',').replace(/^,|,$/g, '');
  }

  // Main function
  function initWidget(container) {
    const rawSymbols = container.dataset.symbols || '';
    const symbols = sanitizeSymbols(rawSymbols);
    if (!symbols) {
      setText(container, 'No symbols configured.');
      return;
    }

    const theme = container.dataset.theme === 'dark' ? 'dark' : 'light';
    container.classList.add(`theme-${theme}`);

    // Create rows container
    const rows = document.createElement('div');
    container.appendChild(rows);

    function render(data) {
      rows.innerHTML = '';
      data.forEach(item => {
        const row = document.createElement('div');
        row.className = 'stock-row';
        const name = document.createElement('span');
        const price = document.createElement('span');
        setText(name, item.symbol);
        setText(price, item.price !== undefined ? `$${item.price}` : 'N/A');
        row.appendChild(name);
        row.appendChild(price);
        rows.appendChild(row);
      });
    }

    async function fetchData() {
      try {
        const resp = await fetch(`/worker?symbols=${encodeURIComponent(symbols)}`);
        if (!resp.ok) throw new Error('Network error');
        const json = await resp.json();
        render(json);
      } catch (e) {
        setText(container, 'Failed to load data.');
      }
    }

    fetchData();
    // refresh every minute
    setInterval(fetchData, 60_000);
  }

  // Find all widget containers
  document.addEventListener('DOMContentLoaded', () => {
    const widgets = document.querySelectorAll('#eu-stock-widget');
    widgets.forEach(initWidget);
  });
})();
