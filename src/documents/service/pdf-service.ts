import { Buffer } from "node:buffer";
import PDFDocument from "pdfkit";
import { Document } from "../models/document-model"
import path from "node:path";

function formatHebrewText(text: string): string {
  return text.split(" ").reverse().join(" ");
}

export default class PDFService{

    public async downloadDocumentPdf(document : Document) : Promise<Buffer>{
        return await new Promise<Buffer>((resolve, reject) => {
            const doc = new PDFDocument();
            const fontPath = path.join(process.cwd(), "src", "assets", "fonts", "Rubik-Regular.ttf");
            doc.font(fontPath);
            const chunks: Buffer[] = [];
            doc.on("data", (chunk: Buffer) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", (error: Error) => reject(error));
            doc.fontSize(18).text(formatHebrewText(document.title), { align: "right" });
            doc.moveDown();
            doc.fontSize(12).text(formatHebrewText(document.content), { align: "right" })
            doc.end();
        });
    }
}
  ;
