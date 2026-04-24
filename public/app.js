const form = document.getElementById('proposalForm');
const generateBtn = document.getElementById('generateBtn');
const loadingSection = document.getElementById('loadingSection');
const resultCard = document.getElementById('resultCard');
const proposalContent = document.getElementById('proposalContent');
const resultMeta = document.getElementById('resultMeta');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const newProposalBtn = document.getElementById('newProposalBtn');
const toast = document.getElementById('toast');

let currentProposalMarkdown = '';
let currentClientName = '';
let currentProjectType = '';

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    clientName: document.getElementById('clientName').value.trim(),
    projectType: document.getElementById('projectType').value,
    budgetRange: document.getElementById('budgetRange').value,
    projectDescription: document.getElementById('projectDescription').value.trim(),
    timeline: document.getElementById('timeline').value,
  };

  setLoading(true);

  try {
    const res = await fetch('/api/generate-proposal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Something went wrong.');
    }

    currentProposalMarkdown = data.proposal;
    currentClientName = data.clientName;
    currentProjectType = data.projectType;

    showResult(data.proposal, data.clientName, data.projectType);
  } catch (err) {
    setLoading(false);
    showToast('Error: ' + err.message, true);
  }
});

function setLoading(isLoading) {
  if (isLoading) {
    generateBtn.disabled = true;
    generateBtn.classList.add('is-loading');
    generateBtn.querySelector('.btn-text').textContent = 'Generating...';
    loadingSection.hidden = false;
    resultCard.hidden = true;
    loadingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    generateBtn.disabled = false;
    generateBtn.classList.remove('is-loading');
    generateBtn.querySelector('.btn-text').textContent = 'Generate Proposal';
    loadingSection.hidden = true;
  }
}

function showResult(markdown, clientName, projectType) {
  setLoading(false);

  // Render markdown
  proposalContent.innerHTML = marked.parse(markdown);

  // Update meta badge
  resultMeta.innerHTML = `
    <span class="tag">${projectType}</span>
    <span>Proposal for <strong>${clientName}</strong></span>
  `;

  resultCard.hidden = false;
  resultCard.classList.remove('is-visible');
  void resultCard.offsetWidth; // force reflow so animation replays
  resultCard.classList.add('is-visible');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Copy to clipboard
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentProposalMarkdown);
  } catch {
    const el = document.createElement('textarea');
    el.value = currentProposalMarkdown;
    el.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }

  const original = copyBtn.innerHTML;
  copyBtn.innerHTML = '<span class="action-icon">✓</span> Copied!';
  copyBtn.style.color = 'var(--accent)';
  showToast('Copied to clipboard!');
  setTimeout(() => {
    copyBtn.innerHTML = original;
    copyBtn.style.color = '';
  }, 2000);
});

// Download as PDF
downloadBtn.addEventListener('click', () => {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  // Build a clean PDF-ready HTML element
  const pdfDiv = document.createElement('div');
  pdfDiv.id = 'pdfProposal';
  pdfDiv.style.cssText = 'position:absolute;left:-9999px;top:0;';

  pdfDiv.innerHTML = `
    <h1>ProposalAI</h1>
    <div class="pdf-meta">Prepared for: <strong>${currentClientName}</strong> · ${currentProjectType} · ${today}</div>
    ${marked.parse(currentProposalMarkdown)}
  `;

  document.body.appendChild(pdfDiv);

  const filename = `Proposal_${currentClientName.replace(/\s+/g, '_')}_${currentProjectType.replace(/\s+/g, '_')}.pdf`;

  const opt = {
    margin: [12, 14, 12, 14],
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };

  html2pdf()
    .set(opt)
    .from(pdfDiv)
    .save()
    .then(() => {
      document.body.removeChild(pdfDiv);
      showToast('PDF downloaded!');
    });
});

// New proposal
newProposalBtn.addEventListener('click', () => {
  resultCard.hidden = true;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Toast helper
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}
