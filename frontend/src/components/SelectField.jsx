
import '../css/SelectField.css'

function SelectField(props) {
    const {label, fieldId, value, onChange, list, showDefault=true} = props
    return (
        <div className='select-field'>
            <label htmlFor={fieldId}>{label}</label>
            <select name={fieldId} id={fieldId} value={value}  onChange={onChange}>
                {showDefault && <option value="">Select an option</option>}
                {
                    list.map( (item) =>  <option key={item.id} value={item.id}>{item.name}</option>)
                }
            </select>
        </div>
    )
}



export default SelectField