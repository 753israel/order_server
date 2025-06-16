
import './TextareaField.css'

function TextareaField(props) {
    const {label, fieldId, placeholder, value, onChange} = props
    return (
        <div className='textarea-field'>
            <label htmlFor={fieldId}>{label}</label>
            <textarea cols="25" rows="3" name={fieldId} id={fieldId} placeholder={placeholder} required value={value} onChange={onChange}></textarea>
        </div>
    )
}

//value={user.email} onChange={changeHandler}

export default TextareaField