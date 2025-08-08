export function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}

export async function gptFilter(urlsFilePromise) {
  const urlsData = await urlsFilePromise;

  const selected = [...document.querySelectorAll(".url-checkbox:checked")].map(cb => cb.value);

  var filteredUrls = urlsData.filter((row) =>
    selected.includes(row["App or Site"])
  );

  return filteredUrls;
}
