import { useContext } from "react";
import AuthContext from "../context/AuthContext";
import { Link } from "react-router-dom";
import './Menu.css'

function Menu() {
    const context = useContext(AuthContext);
    return (
        <div className='menu text-color'>
            <Link to="/">HOME</Link>
            <Link to="/login">LOGIN</Link>
            <Link to="/register">REGISTER</Link>
            <Link to="/add-dish">ADD NEW DISH</Link>
            <Link to="/add-daily-menu">ADD DAILY MENU</Link>
            <Link to="/edit">EDIT/EDIT DAILY MENU</Link>
            <Link to="/dish-list">DISH LIST</Link>
            <Link to="/add-order">ADD ORDER</Link>
            <Link to="/orders_by_date">ORDERS BY DATE</Link>
            <Link to="/orders_by_employee">MY ORDERS</Link>
            <span onClick={context.logout}>LOGOUT</span>

        </div>
    )
}

export default Menu;

// to="/login">
// זה צריך להיות אותו דבר כפי שרשום בראווט
//   <Route path='/login' element={<Login/>}/>  לדוגמא