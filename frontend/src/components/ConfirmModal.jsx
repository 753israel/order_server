
import React, { useEffect } from "react";
import ReactDOM from "react-dom"; // מאפשר יצירת מודל מחוץ לעץ הרכיבים הרגיל
import "../css/ConfirmModal.css"; // עיצוב המודל

function ConfirmModal({ isOpen, message, onConfirm, onCancel }) {
  // מאזין למקש Esc כדי לסגור את המודל
  useEffect(() => {
    if (!isOpen) return; //Listener- אם המודל סגור — לא מוסיפים מאזין

    const handleKey = (e) => {
      if (e.key === "Escape") {
        onCancel(); // סגירת המודל בלחיצה על Esc
      }
    };

    document.addEventListener("keydown", handleKey); // מוסיפים מאזין
    return () => document.removeEventListener("keydown", handleKey); // מנקים מאזין כשמודל נסגר
  }, [isOpen, onCancel]);

  if (!isOpen) return null; // אם המודל סגור — לא מציגים כלום

  // יצירת המודל באמצעות createPortal — מחוץ לעץ DOM הרגיל
  return ReactDOM.createPortal(
    <div className="modal-overlay">
      <div className="modal-window">
        {/* כפתור סגירה בפינה */}
        <button className="modal-close" onClick={onCancel} aria-label="Close">
          ×
        </button>

        {/* הודעת אישור למחיקה */}
        <p className="modal-message">{message}</p>

        {/* כפתורי פעולה */}
        <div className="modal-buttons">
          <button className="btn-yes" onClick={onConfirm}>כן</button>
          <button className="btn-no" onClick={onCancel}>לא</button>
        </div>
      </div>
    </div>,
    document.body // מציג את המודל בתוך גוף הדף
  );
}

export default ConfirmModal;