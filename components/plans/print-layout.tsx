// components/plans/print-layout.tsx
export default function PrintLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: letter;
            margin: 0.5in;
          }

          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          /* Hide navigation and non-essential elements */
          nav,
          header,
          .print\\:hidden {
            display: none !important;
          }

          /* Ensure content fits */
          .print\\:block {
            display: block !important;
          }

          /* Page breaks */
          .print\\:break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .print\\:break-after {
            break-after: page;
            page-break-after: always;
          }

          /* Color adjustments */
          .print\\:bg-white {
            background-color: white !important;
          }

          .print\\:text-black {
            color: black !important;
          }

          .print\\:text-gray-700 {
            color: #374151 !important;
          }

          .print\\:text-gray-600 {
            color: #4b5563 !important;
          }

          .print\\:text-blue-600 {
            color: #2563eb !important;
          }

          .print\\:border {
            border: 1px solid #d1d5db !important;
          }

          .print\\:border-gray-300 {
            border-color: #d1d5db !important;
          }

          .print\\:border-gray-400 {
            border-color: #9ca3af !important;
          }

          .print\\:bg-gray-50 {
            background-color: #f9fafb !important;
          }

          /* Ensure cards are visible */
          [class*='bg-gray-800'],
          [class*='bg-gray-700'] {
            background-color: white !important;
            border: 1px solid #d1d5db !important;
          }
        }
      `}</style>
      {children}
    </>
  )
}