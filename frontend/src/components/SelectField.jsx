
// מייבא את קובץ העיצוב של רכיב SelectField
import '../css/SelectField.css'

// קומפוננטה להצגת שדה בחירה (Dropdown) מתוך רשימה
function SelectField(props) {
  // פירוק הפרופס שמתקבלים מהקומפוננטה האב:
  // label – טקסט שמופיע מעל השדה
  // fieldId – מזהה ייחודי לשדה (משמש גם ל־id וגם ל־name)
  // value – הערך שנבחר כרגע
  // onChange – פונקציה שמופעלת כשמשתמש משנה את הבחירה
  // list – מערך של אפשרויות לבחירה (למשל רשימת תפקידים)
  // showDefault – האם להציג אפשרות ברירת מחדל "Select an option"
  const { label, fieldId, value, onChange, list, showDefault = true } = props

  return (
    <div className='select-field'>
      {/* תווית שמוצגת מעל שדה הבחירה */}
      <label htmlFor={fieldId}>{label}</label>

      {/* שדה הבחירה עצמו – מקבל את הערך הנוכחי ואת הפונקציה שמטפלת בשינוי */}
      <select name={fieldId} id={fieldId} value={value} onChange={onChange}>

        {/* אם showDefault = true, מציג אפשרות ריקה כברירת מחדל */}
        {showDefault && <option value="">Select an option</option>}

        {/* כאן אנחנו עוברים על כל האיברים במערך list ומייצרים עבור כל אחד תגית <option> */}
        {/* map היא פונקציה שמקבלת כל איבר במערך ומחזירה תגית JSX */}
        {/* item.id משמש כערך שנשלח בטופס וגם כ־key ייחודי ל־React */}
        {/* item.name הוא הטקסט שמוצג למשתמש בתוך הרשימה */}
        {list.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  )
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default SelectField

