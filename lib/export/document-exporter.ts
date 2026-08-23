import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
// Named import, not default. jspdf's exports map serves the CJS build to Node
// (where the default export happens to be the constructor) and the ESM build to
// the browser (where the default export is a plain object and `new` throws).
// This module runs client-side, so the named export is the only correct form —
// the same import lib/export/... consumers in the browser already use.
import { jsPDF } from "jspdf";

/**
 * Export for the Documents generator.
 *
 * WHY THIS EXISTS
 *   The Documents section used to download whatever was in the preview's
 *   innerHTML, saved as a .html file. That is not a format a teacher can use:
 *   it cannot be opened in Word, it cannot be handed to Google Docs without
 *   conversion, and it prints inconsistently across browsers.
 *
 *   This builds the export from the STRUCTURED document instead of from
 *   rendered markup, so a table in the preview becomes a real table in Word
 *   and a real ruled grid in the PDF, rather than scraped HTML.
 *
 *   The .docx path is also the foundation for Google Drive integration:
 *   Drive converts an uploaded .docx into a native Google Doc when the upload
 *   metadata asks it to, so the same bytes serve both the download button and
 *   "Save to Google Drive".
 *
 * RUNTIME
 *   Browser-safe by design. Both docx and jsPDF run client-side, and the
 *   generated document is never persisted server-side — it lives in component
 *   state — so there is nothing to fetch and no route to add.
 */

export interface TableContent {
  headers?: string[]
  rows?: string[][]
}

export interface FormField {
  label: string
  width?: "full" | "half" | "third"
}

export interface CheckItem {
  item: string
}

export type DocumentSection =
  | { type: "text"; section_title: string; content: string }
  | { type: "table"; section_title: string; content: TableContent }
  | { type: "form_fields"; section_title: string; content: FormField[] }
  | { type: "checklist"; section_title: string; content: CheckItem[] }
  | { type: "grid"; section_title: string; content: string }

export interface GeneratedDocument {
  title: string
  description: string
  content: {
    header: string
    sections: DocumentSection[]
    footer?: string
  }
  print_instructions?: string
  usage_tips?: string[]
}

/** Formats a document title into a safe, readable filename stem. */
export function documentFileName(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return slug || "document"
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export class DocumentExporter {
  private doc: GeneratedDocument

  constructor(doc: GeneratedDocument) {
    this.doc = doc
  }

  get fileName(): string {
    return documentFileName(this.doc.title)
  }

  // ── HTML ──────────────────────────────────────────────────────────────────

  toHTML(): string {
    const { title, content } = this.doc
    const body = content.sections.map((s) => this.sectionToHTML(s)).join("\n")

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; padding: 24px; max-width: 800px; margin: 0 auto; color: #111; }
  h1 { font-size: 24px; margin-bottom: 4px; }
  h2 { font-size: 18px; margin-top: 24px; margin-bottom: 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th, td { border: 1px solid #333; padding: 8px; text-align: left; }
  th { background: #f0f0f0; }
  .field { margin: 12px 0; }
  .field-label { display: block; font-weight: bold; margin-bottom: 4px; }
  .field-line { border-bottom: 1px solid #333; height: 24px; }
  .check { margin: 8px 0; display: flex; align-items: center; gap: 10px; }
  .box { width: 14px; height: 14px; border: 1px solid #333; display: inline-block; flex: 0 0 auto; }
  .footer { margin-top: 32px; padding-top: 8px; border-top: 1px solid #ccc; font-size: 12px; color: #666; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
${content.header ? `<p>${escapeHtml(content.header)}</p>` : ""}
${body}
${content.footer ? `<div class="footer">${escapeHtml(content.footer)}</div>` : ""}
</body>
</html>`
  }

  private sectionToHTML(section: DocumentSection): string {
    const heading = section.section_title
      ? `<h2>${escapeHtml(section.section_title)}</h2>`
      : ""

    switch (section.type) {
      case "table": {
        const { headers = [], rows = [] } = section.content || {}
        const head = headers.length
          ? `<thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>`
          : ""
        const bodyRows = rows
          .map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`)
          .join("")
        return `${heading}<table>${head}<tbody>${bodyRows}</tbody></table>`
      }

      case "form_fields": {
        const fields = (section.content || [])
          .map(
            (f) =>
              `<div class="field"><span class="field-label">${escapeHtml(f.label)}</span><div class="field-line"></div></div>`,
          )
          .join("")
        return `${heading}${fields}`
      }

      case "checklist": {
        const items = (section.content || [])
          .map(
            (i) =>
              `<div class="check"><span class="box"></span><span>${escapeHtml(i.item)}</span></div>`,
          )
          .join("")
        return `${heading}${items}`
      }

      default:
        return `${heading}<p>${escapeHtml(String(section.content ?? ""))}</p>`
    }
  }

  // ── DOCX ──────────────────────────────────────────────────────────────────

  async toDOCX(): Promise<Blob> {
    const { title, content } = this.doc
    const children: (Paragraph | Table)[] = [
      new Paragraph({
        text: title,
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
      }),
    ]

    if (content.header) {
      children.push(
        new Paragraph({ text: content.header, alignment: AlignmentType.CENTER }),
      )
    }
    children.push(new Paragraph({ text: "" }))

    for (const section of content.sections) {
      if (section.section_title) {
        children.push(
          new Paragraph({
            text: section.section_title,
            heading: HeadingLevel.HEADING_2,
          }),
        )
      }

      switch (section.type) {
        case "table": {
          const { headers = [], rows = [] } = section.content || {}
          const tableRows: TableRow[] = []

          if (headers.length) {
            tableRows.push(
              new TableRow({
                tableHeader: true,
                children: headers.map(
                  (h) =>
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: h, bold: true })],
                        }),
                      ],
                    }),
                ),
              }),
            )
          }

          for (const row of rows) {
            tableRows.push(
              new TableRow({
                children: row.map(
                  (cell) =>
                    new TableCell({ children: [new Paragraph({ text: cell })] }),
                ),
              }),
            )
          }

          if (tableRows.length) {
            children.push(
              new Table({
                rows: tableRows,
                width: { size: 100, type: WidthType.PERCENTAGE },
              }),
            )
            children.push(new Paragraph({ text: "" }))
          }
          break
        }

        case "form_fields": {
          for (const field of section.content || []) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: field.label, bold: true })],
              }),
              // An empty paragraph with a bottom border is the reliable way to
              // render a fill-in rule in Word — underscore runs wrap badly at
              // different page widths.
              new Paragraph({
                text: "",
                border: {
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: "333333" },
                },
              }),
              new Paragraph({ text: "" }),
            )
          }
          break
        }

        case "checklist": {
          for (const item of section.content || []) {
            children.push(new Paragraph({ text: `☐  ${item.item}` }))
          }
          children.push(new Paragraph({ text: "" }))
          break
        }

        default: {
          children.push(
            new Paragraph({ text: String(section.content ?? "") }),
            new Paragraph({ text: "" }),
          )
        }
      }
    }

    if (content.footer) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: content.footer, italics: true, size: 18 })],
        }),
      )
    }

    const document = new Document({ sections: [{ children }] })
    return Packer.toBlob(document)
  }

  // ── PDF ───────────────────────────────────────────────────────────────────

  toPDF(): Blob {
    const pdf = new jsPDF()
    const margin = 20
    const pageHeight = 280
    const contentWidth = 170
    let y = 20

    const pageBreak = (needed: number) => {
      if (y + needed > pageHeight) {
        pdf.addPage()
        y = 20
      }
    }

    const write = (text: string, size: number, bold: boolean, indent = 0) => {
      pdf.setFontSize(size)
      pdf.setFont("helvetica", bold ? "bold" : "normal")
      const lines = pdf.splitTextToSize(text, contentWidth - indent) as string[]
      const lineHeight = size * 0.5
      for (const line of lines) {
        pageBreak(lineHeight + 2)
        pdf.text(line, margin + indent, y)
        y += lineHeight
      }
    }

    const { title, content } = this.doc

    pdf.setFontSize(18)
    pdf.setFont("helvetica", "bold")
    pageBreak(12)
    pdf.text(title, 105, y, { align: "center" })
    y += 10

    if (content.header) {
      write(content.header, 10, false)
      y += 4
    }

    for (const section of content.sections) {
      if (section.section_title) {
        y += 4
        write(section.section_title, 13, true)
        y += 2
      }

      switch (section.type) {
        case "table": {
          const { headers = [], rows = [] } = section.content || {}
          const columns = headers.length || rows[0]?.length || 0
          if (!columns) break

          const colWidth = contentWidth / columns
          const rowHeight = 8

          const drawRow = (cells: string[], bold: boolean) => {
            pageBreak(rowHeight + 2)
            pdf.setFontSize(9)
            pdf.setFont("helvetica", bold ? "bold" : "normal")
            cells.forEach((cell, i) => {
              const x = margin + i * colWidth
              pdf.rect(x, y, colWidth, rowHeight)
              const clipped = pdf.splitTextToSize(
                String(cell ?? ""),
                colWidth - 4,
              ) as string[]
              pdf.text(clipped[0] ?? "", x + 2, y + 5.5)
            })
            y += rowHeight
          }

          if (headers.length) drawRow(headers, true)
          for (const row of rows) drawRow(row, false)
          y += 6
          break
        }

        case "form_fields": {
          for (const field of section.content || []) {
            pageBreak(16)
            write(field.label, 10, true)
            y += 1
            pdf.setDrawColor(51)
            pdf.line(margin, y, margin + contentWidth, y)
            y += 8
          }
          break
        }

        case "checklist": {
          for (const item of section.content || []) {
            pageBreak(10)
            pdf.rect(margin, y - 3.5, 4, 4)
            pdf.setFontSize(10)
            pdf.setFont("helvetica", "normal")
            const lines = pdf.splitTextToSize(item.item, contentWidth - 10) as string[]
            lines.forEach((line, idx) => {
              if (idx > 0) pageBreak(5)
              pdf.text(line, margin + 8, y)
              y += 5
            })
            y += 2
          }
          break
        }

        default: {
          write(String(section.content ?? ""), 10, false)
          y += 4
        }
      }
    }

    if (content.footer) {
      y += 6
      write(content.footer, 8, false)
    }

    return pdf.output("blob")
  }
}
