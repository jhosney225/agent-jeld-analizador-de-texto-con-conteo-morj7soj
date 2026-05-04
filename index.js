
```javascript
const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

function countWords(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

function countCharacters(text) {
  return text.length;
}

function countCharactersNoSpaces(text) {
  return text.replace(/\s/g, "").length;
}

function countSentences(text) {
  const sentences = text.match(/[.!?]+/g) || [];
  return sentences.length;
}

function countParagraphs(text) {
  return text
    .split(/\n\n+/)
    .filter((para) => para.trim().length > 0).length;
}

function getAverageWordLength(text) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  if (words.length === 0) return 0;
  const totalLength = words.reduce((sum, word) => sum + word.length, 0);
  return (totalLength / words.length).toFixed(2);
}

function getWordFrequency(text, topN = 10) {
  const words = text
    .toLowerCase()
    .match(/\b[a-záéíóúñ]+\b/g) || [];
  const frequency = {};

  for (const word of words) {
    frequency[word] = (frequency[word] || 0) + 1;
  }

  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word, count]) => ({ word, count }));
}

function getReadabilityScore(text) {
  const words = countWords(text);
  const sentences = countSentences(text);
  const characters = countCharactersNoSpaces(text);

  if (words === 0 || sentences === 0) return 0;

  const avgWordsPerSentence = words / sentences;
  const avgCharsPerWord = characters / words;

  const flesKincaid =
    0.39 * avgWordsPerSentence + 11.8 * (avgCharsPerWord / 5) - 15.59;

  return Math.max(0, Math.min(100, flesKincaid)).toFixed(2);
}

async function analyzeTextWithClaude(text) {
  const prompt = `Analiza el siguiente texto y proporciona un resumen detallado con puntos clave, tono, y cualquier insight importante:

"${text}"

Por favor proporciona:
1. Resumen: Una descripción breve del contenido
2. Puntos clave: Los 3-5 puntos más importantes
3. Tono: El tono general del texto
4. Insights: Observaciones adicionales interesantes`;

  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return message.content[0].text;
}

async function main() {
  console.log("╔════════════════════════════════════════════╗");
  console.log("║   Analizador de Texto con IA - Claude     ║");
  console.log("╚════════════════════════════════════════════╝\n");

  const useExample = await question(
    "¿Deseas usar un texto de ejemplo? (s/n): "
  );

  let textToAnalyze;

  if (useExample.toLowerCase() === "s") {
    textToAnalyze = `La inteligencia artificial está revolucionando el mundo moderno. Las máquinas cada vez son más capaces de realizar tareas complejas que antes solo podían hacer los humanos. Desde la medicina hasta la educación, la IA está transformando industrias enteras. 

Sin embargo, también presenta desafíos importantes. La privacidad, la seguridad y el sesgo algorítmico son preocupaciones legítimas. Es fundamental que el desarrollo de la IA sea responsable y ético.

A pesar de los desafíos, el potencial de la IA para mejorar la calidad de vida es enorme. Con la regulación adecuada y una consideración cuidadosa de las implicaciones éticas, podemos aprovechar esta tecnología para el bien común.`;

    console.log("\nTexto de ejemplo cargado.\n");
  } else {
    console.log("\nIngresa el texto a analizar (presiona Enter dos veces para terminar):\n");
    let lines = [];
    let emptyCount = 0;

    while (emptyCount < 2) {
      const line = await question("");
      if (line === "") {
        emptyCount++;
      } else {
        emptyCount = 0;
        lines.push(line);
      }
    }

    textToAnalyze = lines.join("\n");
  }

  if (textToAnalyze.trim().length === 0) {
    console.log("Error: El texto no puede estar vacío.");
    rl.close();
    return;
  }

  console.log("\n╔════════════════════════════════════════════╗");
  console.log("║        ANÁLISIS ESTADÍSTICO DEL TEXTO     ║");
  console.log("╚════════════════════════════════════════════╝\n");

  const stats =