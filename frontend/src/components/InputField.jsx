import { useState } from 'react'
import './InputField.css'

function InputField(props) {
    const [touched, setTouched] = useState(false)
    const {type, label, fieldId, placeholder, value, onChange} = props
    const handleBlur = () =>{
        if(!touched){
            setTouched(true)
        }
    }

    return (
        <div className='input-field'>
            <label htmlFor={fieldId}>{label}</label>
            <input className={touched==true?'touched':''} type={type} name={fieldId} id={fieldId} placeholder={placeholder} required value={value} onChange={onChange} onBlur={handleBlur}/>
        </div>
    )
}

export default InputField


{/* <div>
    <label htmlFor="email">Email</label>
    <input type="email" name="email" id="email" placeholder="enter your email" required value={user.email} onChange={changeHandler} />
  </div> */}
  {/*
      <div>
        <InputField fieldId='password' label='Password' type='password' placeholder="enter your password" value={user.password} onchange={changeHandler}/>
        <label htmlFor="password">Password</label>
        <input type="password" name="password" id="password" placeholder="enter your password" required value={user.password} onChange={changeHandler} />

  </div>*/}

//value={user.email} onChange={changeHandler}


