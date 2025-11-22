import React from 'react';

function CustomInput({ fieldId, label, type, value, onChange, error, required=true }) {
  return (
    <div className="input-group">
{/*         <label  */}
{/*           htmlFor={fieldId /* מזהה השדה שאליו מקושרת התווית (מתאים ל-<input id={fieldId} />) */}
{/*         > */}
{/*           {label /* הטקסט שיוצג בתוך התווית */}
{/*      </label>   */}{/* לחיצה על הטקסט תעביר פוקוס לשדה הקלט המתאים, משפר נגישות */}

      <label htmlFor={fieldId}>{label}</label>
      <input
        id={fieldId}
        type={type}
        value={value}
        onChange={onChange}
        className="input-control"
        placeholder={label}
        required={required}
      />
      {error && <small className="error-text">{error}</small>}
    </div>
  );
}

export default CustomInput;