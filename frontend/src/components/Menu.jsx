// מייבא את ההוק useContext כדי להשתמש בקונטקסט של React
import { useContext } from "react";

// מייבא את הקונטקסט של האותנטיקציה שמכיל מידע על המשתמש וההרשאות
import AuthContext from "../context/AuthContext";

// מייבא את קומפוננטת Link לניווט בין דפים באפליקציה
import { Link } from "react-router-dom";

// מייבא קובץ CSS לעיצוב התפריט
import '../css/Menu.css'

// קומפוננטת Menu מציגה תפריט ניווט בהתאם להרשאות המשתמש
function Menu() {
    // שימוש בקונטקסט כדי לקבל את האובייקט של האותנטיקציה
    const context = useContext(AuthContext);

    // קריאה לפונקציה getRole שמחזירה את סוג המשתמש (none, cheff, regular)
    const role = context.getRole();

    // JSX שמחזיר את מבנה התפריט בהתאם לתפקיד המשתמש
    return (
        <div className='menu text-color'>
            {/* קישור לדף הבית */}
            <Link to="/">HOME</Link>

            {/* אם המשתמש לא מחובר (role === "none") מציג קישורים להתחברות והרשמה */}
            {role == "none" && <>
                <Link to="/login">LOGIN</Link>
                <Link to="/register">REGISTER</Link>
            </>}

            {/* אם המשתמש הוא שף (role === "cheff") מציג קישורים לניהול תפריטים והזמנות */}
            {role == "cheff" && <>
                <Link to="/add-dish">ADD NEW DISH</Link>
                <Link to="/add-daily-menu">ADD DAILY MENU</Link>
                <Link to="/edit">EDIT/EDIT DAILY MENU</Link>
                <Link to="/orders_by_date">ORDERS BY DATE</Link>
                <Link to="/dish-list">DISH LIST</Link>
            </>}

            {/* אם המשתמש הוא רגיל (role === "regular") מציג קישורים להזמנות אישיות */}
            {role == "regular" && <>
                <Link to="/add-order">ADD ORDER</Link>
                <Link to="/orders_by_employee">MY ORDERS</Link>
            </>}

            {/* אם המשתמש מחובר (role !== "none") מציג כפתור להתנתקות */}
            {role != "none" && <span onClick={context.logout}>LOGOUT</span>}
        </div>
    )
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default Menu;