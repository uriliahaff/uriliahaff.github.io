export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        // Clean up the parsed data
        const cleanedData = results.data.map((row) => {
          return Object.fromEntries(
            Object.entries(row).map(([key, value]) => [
              key,
              value.replace(/\r/g, ""),
            ])
          );
        });
        console.log("Cleaned Data:", cleanedData); // Log the cleaned data
        resolve(cleanedData);
      },
      error: function (error) {
        reject(error);
      },
    });
  });
}
