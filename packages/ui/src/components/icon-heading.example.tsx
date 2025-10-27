import React from "react"
import { IconHeading } from "./icon-heading.js"

// Icon component đơn giản để demo
const DocumentIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14,2 14,8 20,8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10,9 9,9 8,9" />
  </svg>
)

export function IconHeadingExample() {
  return (
    <div className="p-6 space-y-4">
      <h3 className="text-lg font-semibold mb-4">IconHeading Examples</h3>
      
      {/* Basic usage */}
      <IconHeading
        icon={<DocumentIcon />}
        text="Booking Information"
      />
      
      {/* With custom styling */}
      <IconHeading
        icon={<DocumentIcon />}
        text="Custom Styled Heading"
        className="p-4 bg-blue-50 rounded-lg"
        iconClassName="bg-blue-200"
        textClassName="text-blue-900"
      />
      
      {/* Another example with different icon */}
      <IconHeading
        icon={
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        }
        text="Time Information"
        iconClassName="bg-green-100"
        textClassName="text-green-800"
      />
    </div>
  )
} 