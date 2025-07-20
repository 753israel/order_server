import { useState } from 'react'
import './InputField.css'

function InputField(props) {
    const [touched, setTouched] = useState(false)
    const {type, label, fieldId, placeholder, value, onChange, required=true} = props
    const handleBlur = () =>{
        if(!touched){
            setTouched(true)
        }
    }

    return (
        <div className='input-field'>
            <label htmlFor={fieldId}>{label}</label>
            <input className={touched==true?'touched':''} type={type} name={fieldId} id={fieldId} placeholder={placeholder} required={required} value={value} onChange={onChange} onBlur={handleBlur}/>
        </div>
    )
}

export default InputField



