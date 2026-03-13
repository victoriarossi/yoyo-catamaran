import React from 'react'
import styles from './LoadingSpinner.module.css'

export default function LoadingSpinner({ fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className={styles.fullScreen}>
        <div className={styles.spinner} />
      </div>
    )
  }
  return <div className={styles.spinner} />
}
