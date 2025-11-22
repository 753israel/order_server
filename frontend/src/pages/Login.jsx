// מייבא את ההוקים לניהול מצב וקונטקסט
import { useState, useContext } from 'react';

// מאפשר ניווט בין דפים באפליקציה
import { useNavigate } from 'react-router-dom';

// קונטקסט האותנטיקציה שמכיל מידע על המשתמש
import AuthContext from '../context/AuthContext';

// קומפוננטה לשדה קלט (email, password)
import InputField from '../components/InputField';

// API להתחברות משתמש
import userApi from '../api/userApi';

// הוק מותאם אישית לניהול סטטוס קריאות API (טעינה, שגיאה, הודעות)
import useApiStatus from '../hooks/useApiStatus';

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner';

// קובץ CSS לעיצוב דף ההתחברות
import '../css/Login.css';

// פונקציה להצפנת סיסמה באמצעות SHA-256
async function hashPassword(password) {
    const encoder = new TextEncoder(); // ממיר טקסט לבינארי
    const data = encoder.encode(String(password)); // ממיר את הסיסמה למערך תווים (מבוסס על קוד אסקי )
    const hashBuffer = await crypto.subtle.digest("SHA-256", data); // מבצע את ההצפנה
    const hashArray = Array.from(new Uint8Array(hashBuffer)); // ממיר את התוצאה למערך מספרים
    return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join(''); // מחזיר מחרוזת הקסדצימלית
}

// קומפוננטת התחברות משתמש
function Login() {
    // קבלת קונטקסט המשתמש
    const context = useContext(AuthContext);

    // מאפשר ניווט לאחר התחברות
    const navigate = useNavigate();

    // שימוש בהוק לניהול סטטוס קריאות API
    const { call, error, setError, isLoading, message } = useApiStatus();

    // יצירת מצב פנימי שמכיל את פרטי ההתחברות של המשתמש: אימייל וסיסמה.
    // המשתנה user שומר את הערכים, והפונקציה setUser מאפשרת לעדכן אותם בזמן שהמשתמש מקליד בטופס.
    const [user, setUser] = useState({ email: '', password: '' });

    // שינוי ערך שדה בטופס
    const changeHandler = (event) => {
        const value = event.target.value;

        // בדיקה: אין רווחים בסיסמה או באימייל
        if (value.includes(" ")) {
            setError('Space is not valid');
            return;
        }

        // עדכון הערך לפי ה-id של השדה
        setUser({ ...user, [event.target.id]: value });
    };

    // שליחת הטופס לשרת לצורך התחברות
    const loginHandler = async (event) => {
        event.preventDefault();

        // הצפנת הסיסמה לפני שליחה
        const hashedPassword = await hashPassword(user.password);

        // קריאה ל-API עם סיסמה מוצפנת
        const response = await call({
            callbackApi: userApi.login,
            data: { email: user.email, password: hashedPassword }
        });

        if (response) {
            // שמירת הטוקן ב-sessionStorage
            sessionStorage.setItem("token", response.token);

            // שמירת פרטי המשתמש בקונטקסט
            context.login(response.employee);

            // איפוס הטופס והודעות
            setUser({ email: '', password: '' });
            setError('');
            navigate("/");
        } else {
            // הצגת שגיאה אם ההתחברות נכשלה
            setError('Incorrect email or password');
        }
    };

    // אם יש טעינה — מציג ספינר
    if (isLoading) return (<Spinner />);

    // JSX של טופס ההתחברות
    return (
        <div className='login'>
            {/* הודעות סטטוס */}
            {message && <h2 className="form-message success">{message}</h2>}
            {error && <h2 className="form-message error">{error}</h2>}

            {/* טופס התחברות */}
            <form onSubmit={loginHandler}>
                <InputField
                    fieldId='email'
                    label='Email'
                    type='email'
                    placeholder="Enter your email"
                    value={user.email} //
                    onChange={changeHandler}
                />
                <InputField
                    fieldId='password'
                    label='Password'
                    type='password'
                    placeholder="Enter your password"
                    value={user.password} //    שומר את ערך הסיסמה בשדה הקלט; מוצג בצורה מוסתרת בגלל type="password"
                    onChange={changeHandler}
                />
                <button type="submit">LOGIN</button>
            </form>
        </div>
    );
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default Login;