import { useContext } from "react";
import AuthContext from "../context/AuthContext";
import { Link } from "react-router-dom";
import '../css/Menu.css'

//סגירה </> פתיחה <> fragment - תג כללי(חסר משמעות) שנועד לאגד תחתיו כמה אלמנטים
function Menu() {
    const context = useContext(AuthContext);
    const role = context.getRole();
    return (
        <div className='menu text-color'>
            <Link to="/">HOME</Link>
            {role == "none" && <>
                <Link to="/login">LOGIN</Link>
                <Link to="/register">REGISTER</Link>
            </>}
            {role == "cheff" && <>
                <Link to="/add-dish">ADD NEW DISH</Link>
                <Link to="/add-daily-menu">ADD DAILY MENU</Link>
                <Link to="/edit">EDIT/EDIT DAILY MENU</Link>
                <Link to="/orders_by_date">ORDERS BY DATE</Link>
                <Link to="/dish-list">DISH LIST</Link>
            </>}
            {role == "regular" && <>
                <Link to="/add-order">ADD ORDER</Link>
                <Link to="/orders_by_employee">MY ORDERS</Link>
            </>}
            {role != "none" && <span onClick={context.logout}>LOGOUT</span>}

        </div>
    )
}

export default Menu;

