import "server-only";
import { extractText as pdfText, getDocumentProxy } from "unpdf";

/** Pull plain text out of a submitted file so the grader (and the quote checker) can read it. */
export async function extractText(buf: Buffer, fileName: string, mime = ""): Promise<string> {
  const lower = fileName.toLowerCase();
  if (mime === "application/pdf" || lower.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await pdfText(pdf, { mergePages: true });
    return (Array.isArray(text) ? text.join("\n") : text).trim();
  }
  if (mime.startsWith("text/") || /\.(txt|md|csv|py|js|ts|java|c|cpp)$/.test(lower)) {
    return buf.toString("utf8").trim();
  }
  return "";
}
