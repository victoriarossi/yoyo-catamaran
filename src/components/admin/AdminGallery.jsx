import React, { useState, useEffect, useRef } from 'react'
import { collection, getDocs, addDoc, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { db, storage } from '../../lib/firebase'
import styles from './Admin.module.css'

export default function AdminGallery() {
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const fileRef = useRef(null)

  useEffect(() => { fetchImages() }, [])

  async function fetchImages() {
    const snap = await getDocs(query(collection(db, 'gallery'), orderBy('createdAt', 'desc')))
    setImages(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  }

  async function handleUpload(e) {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploading(true)

    for (const file of files) {
      const path = `gallery/${Date.now()}-${file.name}`
      const sRef = storageRef(storage, path)
      const task = uploadBytesResumable(sRef, file)

      await new Promise((resolve, reject) => {
        task.on(
          'state_changed',
          (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
          reject,
          async () => {
            const url = await getDownloadURL(task.snapshot.ref)
            await addDoc(collection(db, 'gallery'), {
              src: url,
              storagePath: path,
              alt: file.name.replace(/\.[^.]+$/, '').replace(/-/g, ' '),
              createdAt: new Date().toISOString(),
            })
            resolve()
          }
        )
      })
    }

    setUploading(false)
    setProgress(0)
    fetchImages()
    if (fileRef.current) fileRef.current.value = ''
  }

  async function deleteImage(image) {
    if (!confirm('Delete this image?')) return
    try {
      if (image.storagePath) {
        await deleteObject(storageRef(storage, image.storagePath))
      }
    } catch {}
    await deleteDoc(doc(db, 'gallery', image.id))
    setImages((imgs) => imgs.filter((i) => i.id !== image.id))
  }

  return (
    <div>
      <div className={styles.panelHeader}>
        <h1 className={styles.panelTitle}>Gallery</h1>
      </div>

      {/* Upload area */}
      <div
        className={styles.uploadArea}
        onClick={() => fileRef.current?.click()}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-ocean)" strokeWidth="1.5">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <p><strong>Click to upload photos</strong><br/>JPG, PNG, WebP · Multiple files supported</p>
        {uploading && (
          <div style={{ marginTop: '0.75rem', width: '200px', background: 'var(--color-border)', borderRadius: 'var(--radius-full)', height: 6, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'var(--color-ocean)', width: `${progress}%`, transition: 'width 0.3s' }} />
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleUpload}
      />

      {images.length === 0 ? (
        <div className={styles.empty}>No gallery photos yet. Upload some!</div>
      ) : (
        <div className={styles.galleryGrid}>
          {images.map((img) => (
            <div key={img.id} className={styles.galleryItem}>
              <img src={img.src} alt={img.alt} loading="lazy" />
              <div className={styles.galleryItemOverlay}>
                <button className={styles.galleryDeleteBtn} onClick={() => deleteImage(img)} aria-label="Delete">
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
