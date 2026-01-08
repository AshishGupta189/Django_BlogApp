import {Routes, Route} from 'react-router-dom'
import Signup from '../pages/Signup'
import Login from '../pages/Login'
import Profile from '../pages/Profile'
import PublicProfile from '../pages/PublicProfile'
const Mainroutes = () => {
  return (
    <Routes>
        <Route path='/' element={<Login/>}/>
        <Route path='/signup' element={<Signup/>}/>
        <Route path='/login' element={<Login/>}></Route>
        <Route path='/profile' element={<Profile/>}/>
        <Route path="/u/:id" element={<PublicProfile />} />

    </Routes>
  )
}

export default Mainroutes
