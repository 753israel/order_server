
import './Button.css'
function Button({title, type='submit', onClick=() => {}}){

    return(
        <div className='button-field'>
            <button type={type} onClick={onClick}>{title}</button>
        </div>
    )
}

export default Button;