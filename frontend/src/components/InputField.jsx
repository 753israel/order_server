import { useState } from 'react'
import '../css/InputField.css'

function InputField(props) {
    const [touched, setTouched] = useState(false)
    const {type, label, fieldId, placeholder, value, onChange, required=true, isRtl=false, min=null} = props
    const handleBlur = () =>{
        if(!touched){
            setTouched(true)
        }
    }

       // אם השדה נגע בו המשתמש, נוסיף גם את המחלקה touched
     const finalClassName = ` ${touched ? 'touched' : ''}`.trim();

    return (
        <div className='input-field'>
            <label htmlFor={fieldId}>{label}</label>
            <input className={finalClassName} type={type} min={type=='date' ? min : null} name={fieldId}  id={fieldId} placeholder={placeholder} required={required} value={value} onChange={onChange} onBlur={handleBlur} style={{direction:`${isRtl?'rtl':'ltr'}`}}/>
        </div>
    )
}

export default InputField




