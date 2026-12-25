import React, { useCallback, useEffect, useState } from 'react'
import { useClient } from 'sanity'
import imageUrlBuilder from '@sanity/image-url'

type PhotoItem = {
  _id: string
  title?: string
  order?: number
  layoutSize?: string
  showInAdditional?: boolean
  image?: { asset?: { _ref?: string } }
}

const SIZE_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'full-wide', label: 'Full Width (100%)' },
  { value: 'centered-feature', label: 'Large Centered (78%)' },
  { value: 'two-vertical', label: 'Half Vertical (3:4)' },
  { value: 'two-wide', label: 'Half Wide (4:3)' },
  { value: 'three-columns', label: 'Third (3 in row)' },
] as const

type PhotoOrderBoardProps = {
  options?: {
    seriesId?: string
    mode?: 'series' | 'additional'
  }
  [key: string]: unknown
}

export function PhotoOrderBoard(props: PhotoOrderBoardProps) {
  const client = useClient({ apiVersion: '2025-01-01' })
  const builder = imageUrlBuilder(client)
  const mode = props.options?.mode ?? 'series'
  const seriesId = props.options?.seriesId ?? ''

  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  const fetchPhotos = useCallback(async () => {
    setLoading(true)
    try {
      const query =
        mode === 'additional'
          ? `*[_type == "photo" && showInAdditional == true && !(_id in path("drafts.**"))] | order(order asc) { _id, title, order, layoutSize, showInAdditional, image }`
          : `*[_type == "photo" && series._ref == $seriesId && !(_id in path("drafts.**"))] | order(order asc) { _id, title, order, layoutSize, showInAdditional, image }`
      const res = await client.fetch<PhotoItem[]>(query, { seriesId })
      setPhotos(res)
    } finally {
      setLoading(false)
    }
  }, [client, mode, seriesId])

  useEffect(() => {
    void fetchPhotos()
  }, [fetchPhotos])

  const persistOrder = async (nextList: PhotoItem[]) => {
    setSaving(true)
    setStatusMsg('Saving order...')
    try {
      const tx = client.transaction()
      nextList.forEach((item, idx) => {
        tx.patch(item._id, (p) => p.set({ order: idx + 1 }))
      })
      await tx.commit()
      setStatusMsg('Saved! Live site updated.')
      setTimeout(() => setStatusMsg(null), 2500)
    } catch {
      setStatusMsg('Error saving order')
    } finally {
      setSaving(false)
    }
  }

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || toIdx < 0 || toIdx >= photos.length) return
    const next = [...photos]
    const [moved] = next.splice(fromIdx, 1)
    next.splice(toIdx, 0, moved)
    setPhotos(next)
    void persistOrder(next)
  }

  const changeLayoutSize = async (id: string, layoutSize: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p._id === id ? { ...p, layoutSize } : p)),
    )
    setSaving(true)
    setStatusMsg('Saving size...')
    try {
      await client.patch(id).set({ layoutSize }).commit()
      setStatusMsg('Size saved!')
      setTimeout(() => setStatusMsg(null), 2000)
    } catch {
      setStatusMsg('Error saving size')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: 24, color: '#aaa', fontSize: 14 }}>
        Loading photos...
      </div>
    )
  }

  return (
    <div style={{ padding: 20, maxWidth: 960 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#fff' }}>
            {mode === 'additional'
              ? 'Additional Work — Drag & Drop Order'
              : 'Drag & Drop Order & Photo Sizes'}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#999' }}>
            Drag any card (or use arrows) to move photos. Changes publish to the live site immediately.
          </p>
        </div>
        {statusMsg && (
          <span
            style={{
              padding: '6px 12px',
              borderRadius: 6,
              backgroundColor: saving ? '#333' : '#1b4332',
              color: '#fff',
              fontSize: 12,
              whiteSpace: 'nowrap',
            }}
          >
            {statusMsg}
          </span>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        {photos.map((photo, idx) => {
          const thumbUrl = photo.image?.asset?._ref
            ? builder.image(photo.image).width(420).height(500).fit('crop').auto('format').url()
            : ''
          const isDragging = dragIndex === idx

          return (
            <div
              key={photo._id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== idx) {
                  moveItem(dragIndex, idx)
                }
                setDragIndex(null)
              }}
              onDragEnd={() => setDragIndex(null)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 8,
                border: isDragging
                  ? '2px dashed #fff'
                  : '1px solid rgba(255,255,255,0.12)',
                backgroundColor: '#161616',
                overflow: 'hidden',
                cursor: 'grab',
                opacity: isDragging ? 0.55 : 1,
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4 / 5', background: '#0d0d0d' }}>
                {thumbUrl && (
                  <img
                    src={thumbUrl}
                    alt={photo.title || 'Photo'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                  />
                )}
                <span
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    padding: '3px 8px',
                    borderRadius: 4,
                    background: 'rgba(0,0,0,0.75)',
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  #{idx + 1}
                </span>
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    display: 'flex',
                    gap: 4,
                  }}
                >
                  <button
                    type="button"
                    disabled={idx === 0 || saving}
                    onClick={() => moveItem(idx, idx - 1)}
                    title="Move earlier"
                    style={{
                      padding: '3px 7px',
                      borderRadius: 4,
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(0,0,0,0.75)',
                      color: '#fff',
                      cursor: idx === 0 ? 'default' : 'pointer',
                      opacity: idx === 0 ? 0.35 : 1,
                    }}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1 || saving}
                    onClick={() => moveItem(idx, idx + 1)}
                    title="Move later"
                    style={{
                      padding: '3px 7px',
                      borderRadius: 4,
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(0,0,0,0.75)',
                      color: '#fff',
                      cursor: idx === photos.length - 1 ? 'default' : 'pointer',
                      opacity: idx === photos.length - 1 ? 0.35 : 1,
                    }}
                  >
                    →
                  </button>
                </div>
              </div>

              <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: '#fff',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {photo.title || 'Untitled'}
                </div>
                {mode === 'series' && (
                  <select
                    value={photo.layoutSize || 'auto'}
                    disabled={saving}
                    onChange={(e) => void changeLayoutSize(photo._id, e.target.value)}
                    style={{
                      width: '100%',
                      padding: '5px 8px',
                      borderRadius: 4,
                      border: '1px solid rgba(255,255,255,0.18)',
                      background: '#222',
                      color: '#eee',
                      fontSize: 12,
                    }}
                  >
                    {SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
