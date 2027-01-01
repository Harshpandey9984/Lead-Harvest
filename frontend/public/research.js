document.getElementById('researchLead').addEventListener('click', async function () {
  const result = document.getElementById('researchFacts');
  const code = document.getElementById('researchCode');
  const input = document.getElementById('urlInput').value.trim();
  let domain;
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
    if (/[\s,]/.test(input) || url.username || url.password) throw Error();
    domain = url.hostname;
  } catch {
    result.textContent = 'Enter one business website above.';
    return;
  }
  if (!code.value.trim()) {
    result.textContent = 'Enter your private research access code.';
    return;
  }
  this.disabled = true;
  result.textContent = 'Searching for ' + domain + '…';
  try {
    const response = await fetch('/lh-api/research', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + code.value.trim() },
      body: JSON.stringify({ domain }), redirect: 'error'
    });
    const data = await response.json();
    if (!response.ok) {
      result.textContent = data.error || 'Search unavailable.';
      return;
    }
    result.textContent = data.facts.length ? 'Cited findings for ' + domain : 'No sourced facts found for ' + domain + '.';
    for (const fact of data.facts) {
      const row = document.createElement('p');
      row.textContent = fact.text;
      for (const source of fact.sources) {
        const link = document.createElement('a');
        link.href = source.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = source.title;
        link.style.cssText = 'color:inherit;text-decoration:underline';
        row.append(' · ', link);
      }
      result.append(row);
    }
    if (data.suggestions) {
      const frame = document.createElement('iframe');
      frame.title = 'Google Search suggestions';
      frame.sandbox = 'allow-popups allow-popups-to-escape-sandbox';
      frame.srcdoc = data.suggestions;
      frame.style.cssText = 'width:100%;border:0';
      result.append(frame);
    }
  } catch {
    result.textContent = 'Could not reach lead research. Please retry.';
  } finally {
    this.disabled = false;
  }
});
