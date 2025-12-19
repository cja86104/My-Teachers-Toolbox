import pdf from "pdf-parse";

export async function extractTextFromPDF(fileBuffer: Buffer): Promise<string> {
  try {
    const data = await pdf(fileBuffer);
    return data.text;
  } catch (error) {
    console.error("Error extracting PDF text:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

export function cleanExtractedText(text: string): string {
  return text.replace(/\s+/g, " ").replace(/\n+/g, "\n").trim();
}

export function extractPacingGuideInfo(text: string): {
  weeks: string[];
  topics: string[];
  standards: string[];
} {
  const weeks: string[] = [];
  const topics: string[] = [];
  const standards: string[] = [];

  const weekRegex = /week\s+(\d+|of\s+\w+\s+\d+)/gi;
  const topicRegex = /topic:\s*(.+?)(?:\n|$)/gi;
  const standardRegex = /([A-Z]+\.[\w.]+\.\d+)/g;

  let match;

  while ((match = weekRegex.exec(text)) !== null) {
    weeks.push(match[0]);
  }

  while ((match = topicRegex.exec(text)) !== null) {
    topics.push(match[1].trim());
  }

  while ((match = standardRegex.exec(text)) !== null) {
    standards.push(match[1]);
  }

  return {
    weeks: [...new Set(weeks)],
    topics: [...new Set(topics)],
    standards: [...new Set(standards)],
  };
}
