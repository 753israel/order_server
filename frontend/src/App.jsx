
import {Routes, Route} from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Menu from './components/Menu'
import Home from './pages/Home'
import AddDish from './pages/AddDish'
import DishList from './pages/DishList'
import OrdersByEmployee from './pages/OrdersByEmployee'
import OrdersByDate from './pages/OrdersByDate'
import './App.css'
import './pages/Home.css'

import AddOrder from './pages/AddOrder'
import AddDailyMenu from './pages/AddDailyMenu'

const dishArr = [

]



function App() {
  const getOrders = async () => {
//75yf37ht98y487wyt7h4ty734ow
  }
  return (
    <div>
      <Menu/>
      <h2>Welcome to Better Time for Lunch</h2>

      <Routes>
        <Route path='/login' element={<Login/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/orders_by_employee' element={<OrdersByEmployee/>}/>
        <Route path='/add-dish' element={<AddDish/>}/>
        <Route path='/add-daily-menu' element={<AddDailyMenu dishList={dishArr}/>}/>
        <Route path='/dish-list' element={<DishList/>}/>
        {/* AddOrder  הפעלת הפונקציה */}
        {/* dishList  והעברת הפרמטר */}
        {/* dishArr עם הערך של המערך */}
        <Route path='/add-order' element={<AddOrder dishList={dishArr}/>}/>
        <Route path='/' element={<Home/>}/>
        <Route path='/orders-by_date' element={<OrdersByDate/>}/>
      </Routes>
    </div>
  )
}


export default App
