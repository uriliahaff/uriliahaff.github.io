import { parseCSV } from "./fileParser.js";
import {
  gptFilter,
  downloadCSV,
} from "./dataManipulation.js";
import { convertToCSV } from "./conversion.js";

const gptFilterForm = document.getElementById("gptFilterForm");


gptFilterForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const urlsFile = document.getElementById("urlsFile").files[0];
  const urlsData = await parseCSV(urlsFile);  // Parse the CSV into JSON rows
  const filteredUrls = await gptFilter(urlsData);  // Apply LLM URL filter based on checkboxes

  // Sheet 1: filtered URLs
  const worksheet1 = XLSX.utils.json_to_sheet(filteredUrls);

  // Sheet 2: summary (only based on filtered LLM URLs)
  const summary = getUsageSummary(filteredUrls);
  const worksheet2 = XLSX.utils.json_to_sheet(summary);

  // Build Excel workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet1, "filtered_urls");
  XLSX.utils.book_append_sheet(workbook, worksheet2, "summary");

  // Trigger download
  XLSX.writeFile(workbook, "INV_filtered_llm_usage.xlsx");
});

function getUsageSummary(filteredData) {
  const summaryMap = {};

  for (const row of filteredData) {
    const member = row["Member"];
    const app = row["App or Site"];
    const timeStr = row["Time spent (hrs)"];  // Actually hh:mm:ss string now

    const minutes = parseHHMMSS(timeStr);

    if (!summaryMap[member]) {
      summaryMap[member] = {
        totalMinutes: 0,
        uniqueUrls: new Set()
      };
    }

    summaryMap[member].totalMinutes += minutes;
    summaryMap[member].uniqueUrls.add(app);
  }

  return Object.entries(summaryMap).map(([member, data]) => ({
    Member: member,
    "Total (minutes)": data.totalMinutes.toFixed(2).toLocaleString(),
    "URLs": Array.from(data.uniqueUrls).join(", ")
  }));
}


function parseHHMMSS(timeStr) {
  // Example input: "0:00:07" or "1:23:45"
  if (!timeStr) return 0;
  const parts = timeStr.split(":").map(Number);
  
  // parts could be [h, m, s]
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return h * 60 + m + s / 60;
  }
  // Just in case you have mm:ss only
  if (parts.length === 2) {
    const [m, s] = parts;
    return m + s / 60;
  }
  return 0; // fallback
}


const filterUrls = [
  // OpenAI
  "chat.openai.com",
  "openai.com",
  "platform.openai.com",
  "openai.com/chat",
  "chatgpt.com",

  // Google
  "gemini.google.com",
  "bard.google.com",
  "ai.google",
  "makersuite.google.com",

  // Anthropic
  "claude.ai",
  "claude.ai/login",
  "console.anthropic.com",

  // Perplexity
  "perplexity.ai",
  "perplexity.chat",

  // HuggingFace
  "huggingface.co",
  "huggingface.co/chat",
  "huggingface.co/spaces",

  // Meta (LLama)
  "llama.meta.com",
  "ai.meta.com/llama",
  "chat.llama.ai",
  "llama2.ai",

  // Mistral
  "mistral.ai",
  "chat.mistral.ai",

  // Microsoft / Copilot
  "copilot.microsoft.com",
  "copilot.github.com",
  "github.com/github-copilot",
  "copilotstudio.microsoft.com",

  // Amazon / AWS
  "bedrock.aws",
  "aws.amazon.com/bedrock",

  // You.com
  "you.com",
  "you.com/chat",

  // Phind
  "phind.com",

  // Codeium
  "codeium.com",
  "app.codeium.com",

  // Tabnine
  "tabnine.com",
  "www.tabnine.com",

  // Replit
  "replit.com",
  "replit.com/~",
  "replit.com/ai",

  // Cursor
  "cursor.sh",

  // Poe
  "poe.com",
  "poe.com/ChatGPT",
  "poe.com/Claude",
  "poe.com/GPT-4",

  // Character AI
  "character.ai",
  "beta.character.ai",

  // Forefront
  "forefront.ai",

  // AgentGPT
  "agentgpt.reworkd.ai",

  // ChatLMS
  "chat.lmsys.org",

  // ModelScope
  "modelscope.cn",

  // Jan.ai
  "jan.ai",

  // Kagi
  "kagi.com",
  "kagi.com/fastgpt",

  // DeepAI
  "deepai.org",

  // Ora.sh
  "ora.sh",

  // FlowGPT
  "flowgpt.com",

  // Writesonic / ChatSonic
  "writesonic.com",
  "chatsonic.com",

  // Cohere
  "cohere.ai",
  "platform.cohere.ai",

  // Writer AI
  "writer.com/ai",

  // Jasper
  "jasper.ai",

  // AI Dungeon
  "aidungeon.io",

  // Copy.ai
  "copy.ai",

  // DeepSeek
  "deepseek.com",
  "deepseekcoder.com",
  "chat.deepseek.com",
  "deepseek.org",
];

  const checkboxContainer = document.getElementById("checkboxContainer");
  const selectAllCheckbox = document.getElementById("selectAll");

  function createCheckbox(url) {
    const label = document.createElement("label");
    label.style.display = "block";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = url;
    checkbox.classList.add("url-checkbox");

    // Evento: Si se desmarca uno, desmarcar Select All
    checkbox.addEventListener("change", () => {
      const allCheckboxes = document.querySelectorAll(".url-checkbox");
      const allChecked = [...allCheckboxes].every((cb) => cb.checked);
      selectAllCheckbox.checked = allChecked;
    });

    label.appendChild(checkbox);
    label.append(" " + url);
    return label;
  }

  // Rellenar los checkboxes
  filterUrls.forEach((url) => {
    const checkbox = createCheckbox(url);
    checkboxContainer.appendChild(checkbox);
  });

  // Evento para el Select All
  selectAllCheckbox.addEventListener("change", () => {
    const isChecked = selectAllCheckbox.checked;
    document.querySelectorAll(".url-checkbox").forEach((cb) => {
      cb.checked = isChecked;
    });
  });
