import React, { useState } from 'react'

const LIVE_SITE_URL = 'https://photographer-portfolio-ashen-alpha.vercel.app'

const DOC_HASH_MAP: Record<string, string> = {
  siteSettings: '',
  aboutSection: '#about',
  processSection: '#process',
  'series-portraits': '#portraits',
  'series-creative': '#creative-portraits',
  'series-landscapes': '#landscapes-cities',
}

type LiveSitePreviewProps = {
  document?: {
    displayed?: {
      _id?: string
      _type?: string
      seriesId?: { current?: string }
    }
  }
  [key: string]: unknown
}

export function LiveSitePreview(props: LiveSitePreviewProps) {
  const [reloadKey, setReloadKey] = useState(0)
  const doc = props.document?.displayed
  const docId = doc?._id?.replace(/^drafts\./, '') ?? ''

  let hash = DOC_HASH_MAP[docId] ?? ''
  if (!hash && doc?._type === 'series' && doc.seriesId?.current) {
    hash = `#${doc.seriesId.current}`
  }

  const targetUrl = `${LIVE_SITE_URL}/${hash}`

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: '#0D0D0D',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '10px 14px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          backgroundColor: '#141414',
          color: '#e5e5e5',
          fontSize: '12px',
        }}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            opacity: 0.75,
          }}
        >
          {targetUrl}
        </span>
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            style={{
              padding: '5px 10px',
              borderRadius: '4px',
              border: '1px solid rgba(255,255,255,0.2)',
              backgroundColor: 'transparent',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Refresh
          </button>
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '5px 10px',
              borderRadius: '4px',
              backgroundColor: '#fff',
              color: '#0D0D0D',
              textDecoration: 'none',
              fontWeight: 500,
              fontSize: '12px',
            }}
          >
            Open in New Tab ↗
          </a>
        </div>
      </div>
      <iframe
        key={reloadKey}
        src={targetUrl}
        title="Live Website Preview"
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
          border: 'none',
        }}
      />
    </div>
  )
}
