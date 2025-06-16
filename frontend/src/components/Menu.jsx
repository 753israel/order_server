import { Link } from "react-router-dom";
import './Menu.css'

function Menu() {

    return (
        <div className='menu text-color'>
            <Link to="/">HOME</Link>
            <Link to="/login">LOGIN</Link>
            <Link to="/register">REGISTER</Link>
            <Link to="/add-dish">ADD NEW DISH</Link>
            <Link to="/add-daily-menu">ADD DAILY MENU</Link>
            <Link to="/dish-list">DISH LIST</Link>
            <Link to="/add-order">ADD ORDER</Link>
        </div>
    )
}

export default Menu;

// to="/login">
// זה צריך להיות אותו דבר כפי שרשום בראווט
//   <Route path='/login' element={<Login/>}/>  לדוגמא