// Renders a resume into a standalone HTML document (own inline styles, no
// Tailwind dependency) so it can be opened in a new window and printed to
// PDF via the browser's native print dialog — no extra libraries needed.

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function baseDoc(title, bodyHtml, styleHtml) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<style>
  @page { margin: 0.6in; }
  * { box-sizing: border-box; }
  body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  ${styleHtml}
</style>
</head>
<body>
${bodyHtml}
<script>
  window.onload = () => { window.print(); };
</script>
</body>
</html>`;
}

function skillsHtml(skills = [], className = 'skill') {
  return skills.map((s) => `<span class="${className}">${esc(s)}</span>`).join('');
}

function experienceHtml(experience = [], variant = 'classic') {
  return experience
    .map(
      (e) => `
    <div class="exp-item">
      <div class="exp-head">
        <span class="exp-role">${esc(e.role)}</span>
        <span class="exp-duration">${esc(e.duration)}</span>
      </div>
      <div class="exp-company">${esc(e.company)}</div>
      ${e.details ? `<p class="exp-details">${esc(e.details)}</p>` : ''}
    </div>`
    )
    .join('');
}

function educationHtml(education = []) {
  return education
    .map(
      (ed) => `
    <div class="edu-item">
      <span class="edu-degree">${esc(ed.degree || ed.role || '')}</span>
      <span class="edu-school">${esc(ed.school || ed.company || '')}</span>
      <span class="edu-duration">${esc(ed.duration || '')}</span>
    </div>`
    )
    .join('');
}

// ---------- Classic: traditional, serif, single column ----------
function classicTemplate(r) {
  const style = `
    body { font-family: 'Georgia', 'Times New Roman', serif; color: #1a1a1a; font-size: 13px; line-height: 1.5; }
    .header { text-align: center; border-bottom: 2px solid #1a1a1a; padding-bottom: 12px; margin-bottom: 18px; }
    .name { font-size: 26px; font-weight: bold; letter-spacing: 1px; }
    .headline { font-size: 13px; color: #444; margin-top: 4px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin: 20px 0 10px; }
    .summary { color: #333; }
    .exp-item, .edu-item { margin-bottom: 12px; }
    .exp-head { display: flex; justify-content: space-between; font-weight: bold; }
    .exp-company { font-style: italic; color: #555; margin-bottom: 4px; }
    .exp-details { color: #333; margin: 0; }
    .edu-item { display: flex; justify-content: space-between; }
    .skill { display: inline-block; margin: 0 10px 6px 0; }
    .skill:not(:last-child)::after { content: ' •'; margin-left: 10px; color: #999; }
  `;
  const body = `
    <div class="header">
      <div class="name">${esc(r.full_name || 'Your Name')}</div>
      <div class="headline">${esc(r.headline || '')}</div>
    </div>
    ${r.summary ? `<h2>Summary</h2><p class="summary">${esc(r.summary)}</p>` : ''}
    ${r.experience?.length ? `<h2>Experience</h2>${experienceHtml(r.experience)}` : ''}
    ${r.education?.length ? `<h2>Education</h2>${educationHtml(r.education)}` : ''}
    ${r.skills?.length ? `<h2>Skills</h2><div>${skillsHtml(r.skills)}</div>` : ''}
  `;
  return baseDoc(r.title, body, style);
}

// ---------- Modern: sans-serif, accent color, two-tone header ----------
function modernTemplate(r) {
  const style = `
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1f2937; font-size: 13px; line-height: 1.55; }
    .header { background: #0F1729; color: #fff; padding: 24px 28px; margin: -0.6in -0.6in 20px -0.6in; }
    .name { font-size: 26px; font-weight: 700; }
    .headline { font-size: 13px; color: #FFB454; margin-top: 4px; font-weight: 600; }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: #0F1729; border-left: 3px solid #FFB454; padding-left: 8px; margin: 22px 0 10px; }
    .summary { color: #374151; }
    .exp-item, .edu-item { margin-bottom: 14px; }
    .exp-head { display: flex; justify-content: space-between; font-weight: 700; color: #111827; }
    .exp-duration { color: #6b7280; font-weight: 500; font-size: 12px; }
    .exp-company { color: #6b7280; margin-bottom: 4px; font-size: 12px; }
    .exp-details { color: #374151; margin: 0; }
    .edu-item { display: flex; justify-content: space-between; }
    .skill { display: inline-block; background: #EEF2FF; color: #4338CA; padding: 3px 10px; border-radius: 999px; margin: 0 6px 6px 0; font-size: 11px; font-weight: 600; }
  `;
  const body = `
    <div class="header">
      <div class="name">${esc(r.full_name || 'Your Name')}</div>
      <div class="headline">${esc(r.headline || '')}</div>
    </div>
    ${r.summary ? `<h2>Summary</h2><p class="summary">${esc(r.summary)}</p>` : ''}
    ${r.experience?.length ? `<h2>Experience</h2>${experienceHtml(r.experience)}` : ''}
    ${r.education?.length ? `<h2>Education</h2>${educationHtml(r.education)}` : ''}
    ${r.skills?.length ? `<h2>Skills</h2><div>${skillsHtml(r.skills)}</div>` : ''}
  `;
  return baseDoc(r.title, body, style);
}

// ---------- Minimal: lots of whitespace, understated ----------
function minimalTemplate(r) {
  const style = `
    body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #111; font-size: 12.5px; line-height: 1.6; }
    .header { margin-bottom: 26px; }
    .name { font-size: 22px; font-weight: 500; letter-spacing: -0.3px; }
    .headline { font-size: 12.5px; color: #666; margin-top: 2px; }
    h2 { font-size: 10.5px; text-transform: uppercase; letter-spacing: 2px; color: #999; font-weight: 500; margin: 24px 0 10px; }
    .summary { color: #333; max-width: 90%; }
    .exp-item, .edu-item { margin-bottom: 16px; }
    .exp-head { display: flex; justify-content: space-between; font-weight: 500; }
    .exp-duration { color: #999; font-size: 11.5px; }
    .exp-company { color: #777; margin-bottom: 4px; font-size: 11.5px; }
    .exp-details { color: #333; margin: 0; max-width: 90%; }
    .edu-item { display: flex; justify-content: space-between; }
    .skill { display: inline-block; margin: 0 16px 6px 0; color: #333; font-size: 11.5px; }
  `;
  const body = `
    <div class="header">
      <div class="name">${esc(r.full_name || 'Your Name')}</div>
      <div class="headline">${esc(r.headline || '')}</div>
    </div>
    ${r.summary ? `<h2>Summary</h2><p class="summary">${esc(r.summary)}</p>` : ''}
    ${r.experience?.length ? `<h2>Experience</h2>${experienceHtml(r.experience)}` : ''}
    ${r.education?.length ? `<h2>Education</h2>${educationHtml(r.education)}` : ''}
    ${r.skills?.length ? `<h2>Skills</h2><div>${skillsHtml(r.skills)}</div>` : ''}
  `;
  return baseDoc(r.title, body, style);
}

export const RESUME_TEMPLATES = [
  { id: 'classic', label: 'Classic', description: 'Traditional serif, single column', render: classicTemplate },
  { id: 'modern', label: 'Modern', description: 'Bold header, accent color', render: modernTemplate },
  { id: 'minimal', label: 'Minimal', description: 'Understated, lots of whitespace', render: minimalTemplate },
];

export function openResumePreview(resume, templateId) {
  const template = RESUME_TEMPLATES.find((t) => t.id === templateId) || RESUME_TEMPLATES[0];
  const html = template.render(resume);
  const win = window.open('', '_blank');
  if (!win) {
    alert('Please allow pop-ups for this site to preview/download your resume.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
