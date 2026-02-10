declare module 'mammoth' {
  export interface ExtractRawTextResult {
    value: string
    messages: Array<{
      type: string
      message: string
    }>
  }

  export interface ConversionResult {
    value: string
    messages: Array<{
      type: string
      message: string
    }>
  }

  export interface MammothOptions {
    buffer?: Buffer
    path?: string
    arrayBuffer?: ArrayBuffer
  }

  export function extractRawText(options: MammothOptions): Promise<ExtractRawTextResult>
  export function convertToHtml(options: MammothOptions): Promise<ConversionResult>
  export function convertToMarkdown(options: MammothOptions): Promise<ConversionResult>
}
