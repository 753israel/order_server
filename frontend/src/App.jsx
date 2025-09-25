import { useContext } from 'react'
import AuthContext from './context/AuthContext'
import {Routes, Route} from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Menu from './components/Menu'
import Home from './pages/Home'
import AddDish from './pages/AddDish'
import EditDish from './pages/EditDish'
import DishList from './pages/DishList'
import OrdersByEmployee from './pages/OrdersByEmployee'
import OrdersByDate from './pages/OrdersByDate'
import AddOrder from './pages/AddOrder'
import AddDailyMenu from './pages/AddDailyMenu'
import Edit from './pages/Edit'
import './App.css'
import './css/Home.css'

function App() {
  const context = useContext(AuthContext)

  return (
    <div>
      <Menu/>
      <h2>Welcome {context.getFullName()} to Better Time for Lunch</h2>



      <Routes>
        <Route path='/login' element={<Home><Login/></Home>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/orders_by_employee' element={<OrdersByEmployee/>}/>
        <Route path='/add-dish' element={<AddDish/>}/>
        <Route path='/edit-dish/:dish_id' element={<EditDish/>}/>
        <Route path='/edit' element={<Edit/>}/>
        <Route path='/add-daily-menu' element={<AddDailyMenu/>}/>
        <Route path='/edit-daily-menu/:id' element={<AddDailyMenu/>}/>
        <Route path='/dish-list' element={<DishList/>}/>
        <Route path='/orders_by_date' element={<OrdersByDate/>}/>
        <Route path='/add-order' element={<AddOrder/>}/>
        <Route path='/' element={<Home/>}/>
      </Routes>
    </div>
  )
}


export default App
