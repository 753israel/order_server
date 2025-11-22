// מייבא את ההוק useState לניהול מצב פנימי בקומפוננטה
import { useState } from 'react';

// קומפוננטה לשדה קלט מותאם אישית
import CustomInput from '../components/CustomInput';

// קומפוננטה לבחירת ערך מתוך רשימה (תפקיד העובד)
import SelectField from '../components/SelectField';

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner';

// הוק מותאם אישית לניהול סטטוס קריאות API (טעינה, שגיאה, הודעות)
import useApiStatus from '../hooks/useApiStatus';

// API לרישום משתמש חדש
import userApi from '../api/userApi';

// קובץ CSS לעיצוב טופס ההרשמה
import '../css/Register.css';

// פונקציה להצפנת סיסמה באמצעות SHA-256
async function hashPassword(password) {
  const encoder = new TextEncoder(); //  ממיר טקסט לבינארי (זה ספריה שיודעת לעשות המרות לטקסט)
  const data = encoder.encode(password); // ממיר את הסיסמה למערך תווים(בגדול זה utf8 שזה מבוסס על קוד אסקי)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data); // מבצע את ההצפנה
  const hashArray = Array.from(new Uint8Array(hashBuffer)); // ממיר את התוצאה למערך מספרים
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join(''); // מחזיר מחרוזת הקסדצימלית
}

// קומפוננטת Register מציגה טופס רישום משתמש חדש
function Register() {
  // ערכי ברירת מחדל למשתמש חדש
  const initialUser = {
    fullName: '',
    employee_id: '',
    email: '',
    password: '',
    phone: '',
    company_code: '',
    role: 'regular'
  };

  // מצב של פרטי המשתמש
  const [user, setUser] = useState(initialUser);

  // שימוש בהוק לניהול סטטוס קריאות API
  const { call, error, isLoading, message, setMessage, setError } = useApiStatus();

  // שינוי ערך שדה בטופס
  const changeHandler = (e) => {
    const { id, value } = e.target;

    // בדיקה: אין רווחים בשדות פרט לשם מלא
    if (id !== "fullName" && value.includes(" ")) {
      setError('Space is not valid');
      return;
    }

    // עדכון הערך לפי ה-id של השדה
    setUser({ ...user, [id]: value });
  };

  // שליחת הטופס לשרת לצורך רישום
  const submitHandler = async (e) => {
    e.preventDefault();

    // הצפנת הסיסמה לפני שליחה
    const hashed = await hashPassword(user.password);

    // יצירת אובייקט משתמש עם סיסמה מוצפנת
    const secureUser = { ...user, password: hashed };

    // קריאה ל-API לרישום המשתמש
    const response = await call({
      callbackApi: userApi.register,
      data: secureUser
    });

    if (response) {
      // הצגת הודעת הצלחה ואיפוס הטופס
      setMessage(`Welcome ${user.fullName}, you registered successfully!`);
      setUser(initialUser);
    }
  };

  // אם יש טעינה — מציג ספינר
  if (isLoading) return <Spinner />;

  // JSX של טופס ההרשמה
  return (
    <div className="form-container">
      <form onSubmit={submitHandler} className="form-grid-horizontal">
        {/* הודעות סטטוס */}
        {message && <h2 className="form-message success">{message}</h2>}
        {error && <h2 className="form-message error">{error}</h2>}

        {/* שדות קלט: שם מלא ומספר עובד */}
        <div className="input-pair">
          <CustomInput
            fieldId="fullName"
            label="Full Name"
            type="text"
            value={user.fullName}
            onChange={changeHandler}
          />
          <CustomInput
            fieldId="employee_id"
            label="Employee ID"
            type="text"
            value={user.employee_id}
            onChange={changeHandler}
          />
        </div>

        {/* שדות קלט: אימייל וטלפון */}
        <div className="input-pair">
          <CustomInput
            fieldId="email"
            label="Email"
            type="email"
            value={user.email}
            onChange={changeHandler}
          />
          <CustomInput
            fieldId="phone"
            label="Phone"
            type="tel"
            value={user.phone}
            onChange={changeHandler}
          />
        </div>

        {/* שדות קלט: סיסמה וקוד חברה */}
        <div className="input-pair">
          <CustomInput
            fieldId="password"
            label="Password"
            type="password"
            value={user.password}
            onChange={changeHandler}
          />
          <CustomInput
            fieldId="company_code"
            label="Company Code"
            type="password"
            value={user.company_code}
            onChange={changeHandler}
          />
        </div>

        {/* שדה בחירת תפקיד העובד */}
        <div className="input-single full-width">
          <SelectField
            fieldId="role"
            label="Employee Type"
            value={user.role}
            onChange={changeHandler}
            list={[
              { id: 'regular', name: 'Regular' },
              { id: 'cheff', name: 'Cheff' }
            ]}
          />
        </div>

        {/* כפתור שליחה */}
        <div className="full-width">
          <button className="submit-btn" type="submit">REGISTER</button>
        </div>
      </form>
    </div>
  );
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default Register;