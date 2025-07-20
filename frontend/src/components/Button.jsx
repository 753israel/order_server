
import './Button.css'
function Button({title }){

    return(
        <div className='button-field'>
            <button type='submit'>{title}</button>
        </div>
    )
}

export default Button;