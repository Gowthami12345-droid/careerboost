const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5';

// If there's no real key (or it's still the placeholder from .env.example),
// fall back to a local mock "AI" so the whole app still works for demos —
// no billing required. The moment a real key is added, this automatically
// switches back to real Claude API calls with zero code changes.
const USE_MOCK = !ANTHROPIC_API_KEY || ANTHROPIC_API_KEY === 'your-key-here';

if (USE_MOCK) {
  console.warn(
    '🧪 No ANTHROPIC_API_KEY set — running AI features in MOCK mode (free, local, no billing). Add a real key to backend/.env to use live Claude responses.'
  );
}

function delay(min = 400, max = 1100) {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pick(arr, n) {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

function wordOverlapScore(a = '', b = '') {
  const wordsA = new Set(a.toLowerCase().match(/[a-z]{4,}/g) || []);
  const wordsB = new Set(b.toLowerCase().match(/[a-z]{4,}/g) || []);
  if (wordsA.size === 0 || wordsB.size === 0) return 0.4;
  let overlap = 0;
  for (const w of wordsB) if (wordsA.has(w)) overlap++;
  return Math.min(1, overlap / Math.max(6, wordsB.size * 0.3));
}

async function callClaude(systemPrompt, userPrompt, maxTokens = 1024) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Anthropic API error (${response.status}): ${text}`);
  }

  const data = await response.json();
  const textBlock = data.content?.find((b) => b.type === 'text');
  return textBlock ? textBlock.text : '';
}

function extractJson(raw) {
  const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in AI response');
  return JSON.parse(cleaned.slice(start, end + 1));
}

// ---------- Resume review ----------

export async function reviewResume(resume) {
  if (USE_MOCK) return mockReviewResume(resume);

  const system = `You are a senior technical recruiter and resume coach. You give honest, specific, actionable feedback. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"score": <integer 0-100>, "strengths": [<3 short strings>], "improvements": [<3-5 short, specific, actionable strings>], "summary": "<2 sentence overall verdict>"}`;

  const userPrompt = `Review this resume draft:

Name: ${resume.full_name || 'N/A'}
Headline: ${resume.headline || 'N/A'}
Summary: ${resume.summary || 'N/A'}
Experience: ${resume.experience || '[]'}
Education: ${resume.education || '[]'}
Skills: ${resume.skills || '[]'}`;

  const raw = await callClaude(system, userPrompt, 1024);
  return extractJson(raw);
}

async function mockReviewResume(resume) {
  await delay();
  const skills = resume.skills || [];
  const experience = resume.experience || [];
  let score = 40;
  if (resume.headline) score += 8;
  if (resume.summary && resume.summary.length > 40) score += 12;
  if (skills.length >= 4) score += 12;
  if (experience.length >= 1) score += 15;
  if (experience.some((e) => /\d/.test(e.details || ''))) score += 8;
  score = Math.min(97, score + Math.round(Math.random() * 6));

  const strengthPool = [
    'Clear, scannable structure that recruiters can skim quickly',
    'Headline communicates seniority and focus right away',
    `Skill set (${skills.slice(0, 3).join(', ') || 'listed skills'}) is relevant and specific`,
    'Summary gives a concrete sense of what you actually do',
    'Experience entries are organized in a logical, reverse-chronological order',
  ];
  const improvementPool = [
    'Add measurable outcomes to experience bullets (%, $, time saved, users impacted)',
    'Tighten the summary to 2 sentences focused on your strongest value proposition',
    'Lead each bullet with a strong action verb instead of a passive description',
    'Group skills by category (languages, frameworks, tools) for faster scanning',
    'Quantify team size, project scope, or budget where relevant',
    skills.length < 4 ? 'Add more relevant skills — aim for at least 6-8' : 'Trim outdated or low-relevance skills to keep the list focused',
  ];

  return {
    score,
    strengths: pick(strengthPool, 3),
    improvements: pick(improvementPool, 4),
    summary: `[Mock AI] This draft looks ${score >= 75 ? 'strong' : score >= 55 ? 'solid but improvable' : 'like an early draft'} overall. Focus on quantifying impact in your experience bullets for the biggest score jump.`,
  };
}

// ---------- Job fit scoring ----------

export async function scoreJobFit(resumeSummary, job) {
  if (USE_MOCK) return mockScoreJobFit(resumeSummary, job);

  const system = `You are an expert career coach evaluating how well a candidate fits a job posting. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"fit_score": <integer 0-100>, "feedback": "<3-4 sentences on why, plus one concrete tip to improve the application>"}`;

  const userPrompt = `Candidate background summary:
${resumeSummary || 'No resume on file yet — evaluate generically based on role/title alignment only, and mention the candidate should add a resume for a precise score.'}

Job posting:
Company: ${job.company}
Role: ${job.role}
Description: ${job.job_description || 'N/A'}`;

  const raw = await callClaude(system, userPrompt, 512);
  return extractJson(raw);
}

async function mockScoreJobFit(resumeSummary, job) {
  await delay();
  if (!resumeSummary) {
    return {
      fit_score: 55,
      feedback:
        "[Mock AI] No resume on file yet, so this is a generic estimate based on role title alone. Add a resume in the Resume Builder for a much more precise fit score against this specific posting.",
    };
  }
  const overlap = wordOverlapScore(resumeSummary, `${job.role} ${job.job_description || ''}`);
  const fit_score = Math.round(35 + overlap * 60);
  const verdict =
    fit_score >= 75 ? 'a strong match' : fit_score >= 55 ? 'a reasonable match with some gaps' : 'a partial match with notable gaps';

  return {
    fit_score,
    feedback: `[Mock AI] Your background looks like ${verdict} for this ${job.role} role at ${job.company}. Tip: mirror 2-3 exact keywords from the job description in your resume's skills or summary section to improve how it's ranked by ATS filters.`,
  };
}

// ---------- Interview coach ----------

const QUESTION_BANK = {
  behavioral: [
    'Tell me about a time you disagreed with a teammate. How did you handle it?',
    'Describe a project that didn\'t go as planned. What did you learn?',
    'Tell me about a time you had to learn something quickly under pressure.',
    'How do you prioritize when you have multiple competing deadlines?',
    'Describe a time you received tough feedback. How did you respond?',
    'Tell me about a decision you made without having all the information you wanted.',
  ],
  technical: [
    'Walk me through how you\'d approach debugging a production issue you\'ve never seen before.',
    'How do you decide when to optimize for performance versus shipping speed?',
    'Describe the architecture of a system you\'re proud of building.',
    'How do you approach code review — what do you look for?',
    'What\'s a technical decision you\'d make differently if you did it again?',
    'How do you keep your skills current in this field?',
  ],
  mixed: [
    'Walk me through your background and why you\'re interested in this role.',
    'What\'s a recent accomplishment you\'re proud of, and why?',
    'Tell me about a time you had to work with limited resources.',
    'How do you approach a problem you don\'t immediately know how to solve?',
    'What questions do you have about how this team works?',
    'Describe a time you had to convince others to see things your way.',
  ],
};

export async function generateInterviewQuestion(role, focus, history) {
  if (USE_MOCK) return mockGenerateInterviewQuestion(role, focus, history);

  const system = `You are a friendly but rigorous interviewer conducting a mock interview. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"question": "<the next interview question>"}
Ask one question at a time. Don't repeat prior questions. Mix in follow-ups based on the candidate's previous answers when relevant.`;

  const historyText = history
    .map((h, i) => `Q${i + 1}: ${h.question}\nA${i + 1}: ${h.answer}`)
    .join('\n\n');

  const userPrompt = `Role being interviewed for: ${role}
Interview focus: ${focus}
Questions asked so far:
${historyText || '(none yet — ask the opening question)'}`;

  const raw = await callClaude(system, userPrompt, 300);
  return extractJson(raw);
}

async function mockGenerateInterviewQuestion(role, focus, history) {
  await delay(300, 700);
  if (history.length === 0) {
    return { question: `To start — walk me through your background and why you're interested in the ${role} role.` };
  }
  const pool = QUESTION_BANK[focus] || QUESTION_BANK.mixed;
  const asked = new Set(history.map((h) => h.question));
  const remaining = pool.filter((q) => !asked.has(q));
  const chosen = remaining[Math.floor(Math.random() * remaining.length)] || pool[history.length % pool.length];
  return { question: `[Mock AI] ${chosen.replace('this role', `the ${role} role`)}` };
}

export async function evaluateInterviewAnswer(role, question, answer) {
  if (USE_MOCK) return mockEvaluateInterviewAnswer(role, question, answer);

  const system = `You are an expert interview coach. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"score": <integer 0-10>, "feedback": "<2-3 sentences of specific, constructive feedback>"}`;

  const userPrompt = `Role: ${role}
Question: ${question}
Candidate's answer: ${answer}`;

  const raw = await callClaude(system, userPrompt, 400);
  return extractJson(raw);
}

async function mockEvaluateInterviewAnswer(role, question, answer) {
  await delay();
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  let score = 4;
  if (words > 20) score += 2;
  if (words > 50) score += 2;
  if (/\b(result|impact|led|built|improved|reduced|increased|launched)\b/i.test(answer)) score += 2;
  score = Math.min(10, score + Math.round(Math.random() * 2 - 1));
  score = Math.max(2, score);

  const feedback =
    words < 15
      ? "[Mock AI] Good start, but this answer is quite short — add a specific example with a concrete outcome to make it more convincing."
      : score >= 8
      ? "[Mock AI] Strong answer — specific, structured, and shows clear ownership of the outcome. Keep this level of detail."
      : "[Mock AI] Solid answer. It would land even better with a specific number or result to back up the impact you're describing.";

  return { score, feedback };
}

export async function summarizeInterview(role, transcript) {
  if (USE_MOCK) return mockSummarizeInterview(role, transcript);

  const system = `You are an expert interview coach summarizing a full mock interview. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"overall_score": <integer 0-100>, "overall_feedback": "<4-6 sentences: overall performance, top 2 strengths, top 2 areas to improve>"}`;

  const userPrompt = `Role: ${role}
Transcript:
${transcript.map((t, i) => `Q${i + 1}: ${t.question}\nA${i + 1}: ${t.answer}\nScore: ${t.score}/10`).join('\n\n')}`;

  const raw = await callClaude(system, userPrompt, 500);
  return extractJson(raw);
}

async function mockSummarizeInterview(role, transcript) {
  await delay();
  const avg = transcript.reduce((a, b) => a + (b.score || 0), 0) / transcript.length;
  const overall_score = Math.round(avg * 10);

  return {
    overall_score,
    overall_feedback: `[Mock AI] Across ${transcript.length} questions for the ${role} role, you averaged ${avg.toFixed(1)}/10 per answer. Strengths: you stayed on-topic and gave concrete examples where you had them. To improve: add more measurable outcomes (numbers, results, scope) to your answers, and keep responses tight and structured — situation, action, result.`,
  };
}

// ---------- ATS resume analyzer ----------

export async function analyzeATS(resumeText, jobDescription) {
  if (USE_MOCK) return mockAnalyzeATS(resumeText, jobDescription);

  const system = `You are an ATS (Applicant Tracking System) simulator combined with an expert resume reviewer. Analyze how well a resume would score in an automated ATS scan, and give practical, specific feedback. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"ats_score": <integer 0-100>, "verdict": "<one short sentence overall verdict>", "strengths": [<2-4 short strings on what helps ATS parsing/matching>], "issues": [<2-5 short strings on specific problems: formatting, missing sections, weak keywords, etc>], "missing_keywords": [<0-8 short strings — relevant keywords/skills likely expected for this kind of role that are missing or underrepresented; empty array if none obvious>], "suggestions": [<3-5 short, specific, actionable strings to raise the score>]}`;

  const userPrompt = jobDescription
    ? `Resume text:\n${resumeText}\n\nTarget job description (score fit against this specifically):\n${jobDescription}`
    : `Resume text:\n${resumeText}\n\nNo specific job description was provided — score general ATS-friendliness and keyword strength for the role this resume appears to target.`;

  const raw = await callClaude(system, userPrompt, 900);
  return extractJson(raw);
}

async function mockAnalyzeATS(resumeText, jobDescription) {
  await delay(600, 1400);
  const text = resumeText.toLowerCase();
  const hasSection = (kw) => text.includes(kw);

  let score = 45;
  const strengths = [];
  const issues = [];

  if (hasSection('experience')) { score += 10; strengths.push('Has a clearly labeled Experience section'); }
  else issues.push('No clear "Experience" section heading found — ATS parsers may miss your work history');

  if (hasSection('education')) { score += 8; strengths.push('Has a clearly labeled Education section'); }
  else issues.push('No clear "Education" section heading found');

  if (hasSection('skills')) { score += 8; strengths.push('Skills are called out in their own section'); }
  else issues.push('No dedicated Skills section — list them explicitly for keyword matching');

  if (/@[\w.-]+\.\w+/.test(resumeText)) { score += 6; strengths.push('Email address is present and machine-readable'); }
  else issues.push('No email address detected — contact info may not be parsing correctly');

  const wordCount = resumeText.split(/\s+/).filter(Boolean).length;
  if (wordCount > 150 && wordCount < 900) score += 6;
  else if (wordCount <= 150) issues.push('Resume text is quite short — ATS may see too little content to match against');
  else issues.push('Resume text is very long — consider trimming to the most relevant, recent experience');

  if (/\d/.test(resumeText)) { score += 6; strengths.push('Contains numbers/metrics, which helps quantify impact'); }
  else issues.push('No numbers or metrics detected — quantified achievements score better with both ATS and recruiters');

  let missing_keywords = [];
  if (jobDescription) {
    const jdWords = (jobDescription.toLowerCase().match(/[a-z]{4,}/g) || []);
    const freq = {};
    for (const w of jdWords) freq[w] = (freq[w] || 0) + 1;
    const topJdWords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .map(([w]) => w)
      .filter((w) => !['with', 'that', 'this', 'from', 'have', 'will', 'your', 'their', 'role', 'team'].includes(w));

    missing_keywords = topJdWords.filter((w) => !text.includes(w)).slice(0, 6);
    const overlapBoost = Math.round((1 - missing_keywords.length / Math.max(1, topJdWords.slice(0, 10).length)) * 15);
    score += overlapBoost;
  }

  score = Math.max(15, Math.min(96, score + Math.round(Math.random() * 6 - 3)));

  const verdict =
    score >= 75
      ? 'Well-structured and likely to parse cleanly through most ATS systems.'
      : score >= 55
      ? 'Reasonably ATS-friendly, with a few gaps worth fixing.'
      : 'Several structural gaps are likely to hurt ATS parsing — worth revising before applying.';

  const suggestionPool = [
    'Use standard section headings (Experience, Education, Skills) rather than creative labels',
    'Avoid tables, columns, or graphics — many ATS parsers read those incorrectly or skip them',
    'Save and submit as a .docx or text-based PDF, not an image-based/scanned PDF',
    'Mirror exact keywords and phrasing from the job description where truthful',
    'Spell out acronyms at least once (e.g. "Search Engine Optimization (SEO)")',
    'Keep formatting simple: standard fonts, no headers/footers with contact info',
  ];

  return {
    ats_score: score,
    verdict: `[Mock AI] ${verdict}`,
    strengths: strengths.length ? strengths : ['Resume text extracted cleanly, which is itself a good ATS sign'],
    issues: issues.length ? issues : ['No major structural issues detected'],
    missing_keywords,
    suggestions: pick(suggestionPool, 4),
  };
}

// ---------- Practice tests ----------

export async function generatePracticeTest(role, difficulty) {
  if (USE_MOCK) return mockGeneratePracticeTest(role, difficulty);

  const system = `You are an expert technical/professional assessment writer. Create a practice test for a specific role. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"role": "<role>", "questions": [{"question": "<question text>", "options": ["<opt1>","<opt2>","<opt3>","<opt4>"], "correct_index": <0-3>, "explanation": "<1-2 sentence explanation of the correct answer>"}]}
Generate exactly 8 multiple-choice questions relevant to this role, mixing conceptual knowledge and applied scenarios. Vary difficulty. Ensure exactly one correct option per question and options are plausible, not obviously wrong.`;

  const userPrompt = `Role: ${role}\nDifficulty focus: ${difficulty}`;

  const raw = await callClaude(system, userPrompt, 2000);
  return extractJson(raw);
}

const GENERIC_QUESTION_BANK = [
  {
    question: 'When prioritizing tasks with competing deadlines, which approach is generally most effective?',
    options: [
      'Always do the easiest task first to build momentum',
      'Assess impact and urgency, then sequence work accordingly',
      'Work on whatever was assigned most recently',
      'Split time equally across every task regardless of importance',
    ],
    correct_index: 1,
    explanation: 'Prioritizing by impact and urgency ensures the most valuable work gets done first, rather than reacting to recency or ease.',
  },
  {
    question: 'What is the primary benefit of writing clear documentation for your work?',
    options: [
      'It makes the project look more complex',
      'It reduces the time needed to onboard others or revisit the work later',
      'It is required by law in most industries',
      'It replaces the need for testing',
    ],
    correct_index: 1,
    explanation: 'Good documentation saves time for future collaborators (including your future self) by reducing the need to reverse-engineer decisions.',
  },
  {
    question: 'In a code review, what is generally the most constructive type of feedback?',
    options: [
      'Pointing out only style preferences',
      'Specific, actionable comments tied to correctness, clarity, or maintainability',
      'General praise with no detail',
      'Rewriting the code yourself without comment',
    ],
    correct_index: 1,
    explanation: 'Specific, actionable feedback helps the author understand exactly what to change and why, which is more useful than vague praise or silent rewrites.',
  },
  {
    question: 'What does "scope creep" refer to in project management?',
    options: [
      'A project finishing ahead of schedule',
      'Uncontrolled expansion of a project\'s requirements after it has started',
      'A team member leaving the project',
      'Reducing a project\'s budget mid-way through',
    ],
    correct_index: 1,
    explanation: 'Scope creep is when new requirements are added without corresponding adjustments to time, budget, or resources.',
  },
  {
    question: 'Which of these is the best sign of a well-designed system or process?',
    options: [
      'It has the most features possible',
      'It is easy to understand, modify, and reason about',
      'It was built as quickly as possible',
      'It uses the newest available tools regardless of fit',
    ],
    correct_index: 1,
    explanation: 'Maintainability and clarity are stronger long-term indicators of good design than feature count or novelty of tools used.',
  },
  {
    question: 'When you disagree with a decision made by your team, what is usually the most effective first step?',
    options: [
      'Escalate immediately to leadership',
      'Voice your concern directly with your reasoning, then align once a decision is made',
      'Say nothing and quietly do it your own way',
      'Wait until the project fails to bring it up',
    ],
    correct_index: 1,
    explanation: '"Disagree and commit" — raising concerns clearly and early, then supporting the team\'s decision — tends to be more effective than silent resistance or late escalation.',
  },
  {
    question: 'What is a key advantage of breaking large tasks into smaller milestones?',
    options: [
      'It makes the total amount of work smaller',
      'It provides regular checkpoints to catch issues early and track progress',
      'It eliminates the need for planning',
      'It guarantees the project will be completed faster',
    ],
    correct_index: 1,
    explanation: 'Smaller milestones surface problems earlier and make progress visible, even though they don\'t reduce total scope or guarantee speed.',
  },
  {
    question: 'What is generally the best way to handle receiving critical feedback on your work?',
    options: [
      'Dismiss it if you disagree',
      'Listen fully, ask clarifying questions, and evaluate it objectively before responding',
      'Immediately redo everything exactly as suggested',
      'Take it personally and avoid the person going forward',
    ],
    correct_index: 1,
    explanation: 'Understanding the feedback fully before reacting leads to better outcomes than immediate dismissal or uncritical compliance.',
  },
];

async function mockGeneratePracticeTest(role, difficulty) {
  await delay(500, 1200);
  const questions = pick(GENERIC_QUESTION_BANK, 8).map((q) => ({ ...q }));
  return {
    role,
    mock: true,
    note: `[Mock AI] These are general professional-aptitude questions, not deeply tailored to "${role}" — add a real API key for role-specific technical questions.`,
    questions,
  };
}

// ---------- Learning roadmap ----------

export async function generateRoadmap(role) {
  if (USE_MOCK) return mockGenerateRoadmap(role);

  const system = `You are a career development expert who designs learning roadmaps. Respond ONLY with a JSON object, no preamble, no markdown fences, matching this exact shape:
{"role": "<role>", "summary": "<2 sentence overview of what mastery of this role looks like today>", "stages": [{"title": "<stage name, e.g. Foundations>", "duration": "<e.g. 4-6 weeks>", "skills": [<3-6 short skill strings>], "courses": [{"name": "<course/resource name>", "provider": "<provider name>", "note": "<why this one, 1 short sentence>"}]}]}
Generate exactly 4 stages, ordered from foundational to advanced, reflecting genuinely current, in-demand skills and well-known real courses/platforms (Coursera, Udemy, freeCodeCamp, official docs, etc.) for this role as of now.`;

  const userPrompt = `Role: ${role}`;

  const raw = await callClaude(system, userPrompt, 1600);
  return extractJson(raw);
}

const ROADMAP_TEMPLATES = {
  default: {
    summary_suffix: 'combines strong fundamentals with continuous, hands-on practice and real project work.',
    stages: [
      {
        title: 'Foundations',
        duration: '3-5 weeks',
        skills: ['Core concepts & terminology', 'Industry-standard tools setup', 'Basic workflows'],
        courses: [
          { name: 'freeCodeCamp — relevant track', provider: 'freeCodeCamp', note: 'Free, structured, and widely used to build fundamentals.' },
          { name: 'Official documentation & getting-started guides', provider: 'Official docs', note: 'The most accurate and up-to-date source for core concepts.' },
        ],
      },
      {
        title: 'Core Skills',
        duration: '4-8 weeks',
        skills: ['Hands-on practice with real tools', 'Building small end-to-end projects', 'Version control basics'],
        courses: [
          { name: 'Role-specific Specialization', provider: 'Coursera', note: 'Structured curriculum with graded projects.' },
          { name: 'Practical project-based course', provider: 'Udemy', note: 'Good for applied, portfolio-ready practice.' },
        ],
      },
      {
        title: 'Applied Projects',
        duration: '4-6 weeks',
        skills: ['Build 2-3 portfolio projects', 'Collaborate using Git/GitHub', 'Get and act on feedback'],
        courses: [
          { name: 'Open-source contribution', provider: 'GitHub', note: 'Real-world collaboration experience employers value highly.' },
          { name: 'Portfolio review communities', provider: 'Community forums', note: 'Free feedback loops to sharpen your work.' },
        ],
      },
      {
        title: 'Interview & Job Readiness',
        duration: '2-4 weeks',
        skills: ['Mock interviews', 'Resume & portfolio polish', 'Networking & applications'],
        courses: [
          { name: 'CareerBoost Interview Practice', provider: 'This app', note: 'Role-specific mock interview questions with scored feedback.' },
          { name: 'CareerBoost Resume Analyzer', provider: 'This app', note: 'Check ATS-friendliness before you start applying broadly.' },
        ],
      },
    ],
  },
};

async function mockGenerateRoadmap(role) {
  await delay(600, 1300);
  const t = ROADMAP_TEMPLATES.default;
  return {
    role,
    mock: true,
    summary: `[Mock AI] A strong path into ${role} typically ${t.summary_suffix}`,
    stages: t.stages,
  };
}
