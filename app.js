const sourceText = document.getElementById('sourceText');
const outputText = document.getElementById('outputText');
const summarizeBtn = document.getElementById('summarizeBtn');
const copyBtn = document.getElementById('copyBtn');
const sentenceCount = document.getElementById('sentenceCount');
const wordCount = document.getElementById('wordCount');

const wordRegex = /\b[\w'-]+\b/g;

function updateWordCount() {
  const words = sourceText.value.trim().match(wordRegex) || [];
  const count = words.length;
  wordCount.textContent = `${count} word${count === 1 ? '' : 's'}`;
}

function summarizeText(input, maxSentences) {
  const clean = input.replace(/\s+/g, ' ').trim();
  if (!clean) return '';

  const sentences = clean.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) || [];
  if (sentences.length <= maxSentences) {
    return sentences.join(' ');
  }

  const scored = sentences.map((sentence, index) => {
    const lengthScore = Math.min(sentence.length / 120, 1);
    const positionScore = 1 - index / sentences.length;
    const keywordScore = (sentence.match(/\b(is|are|was|were|will|should|important|key|summary)\b/gi) || []).length / 6;

    return {
      sentence,
      score: lengthScore * 0.4 + positionScore * 0.35 + keywordScore * 0.25,
      index,
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map(({ sentence }) => sentence)
    .join(' ');
}

summarizeBtn.addEventListener('click', () => {
  const summary = summarizeText(sourceText.value, Number(sentenceCount.value));

  if (!summary) {
    outputText.textContent = 'Add some text first, then click “Summarize”.';
    outputText.classList.add('output-placeholder');
    return;
  }

  outputText.textContent = summary;
  outputText.classList.remove('output-placeholder');
});

copyBtn.addEventListener('click', async () => {
  const text = outputText.textContent.trim();
  if (!text || outputText.classList.contains('output-placeholder')) return;

  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied';
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 1200);
  } catch {
    copyBtn.textContent = 'Unable';
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 1200);
  }
});

sourceText.addEventListener('input', updateWordCount);
updateWordCount();
