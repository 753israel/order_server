import { useState, useEffect } from 'react';
import dishApi from '../api/dishApi';
import useApiStatus from '../hooks/useApiStatus';
import Spinner from '../components/Spinner';
import SERVER_API from '../api/serverAddress';
import { useParams } from 'react-router-dom';
import '../css/EditDish.css';

function EditDish() {
  const params = useParams();
  const { call, error, setError, isLoading, message, setMessage } = useApiStatus(true);
  const [dish, setDish] = useState({ name: '', description: '', image: undefined });

  useEffect(() => {
      if (!params.dish_id) {
      setMessage('מזהה מנה שגוי');
      return;
    }
    const loadDish = async () => {
      const response = await call({ callbackApi: dishApi.getDishById, id: params.dish_id });
      if (response) setDish(response);
    };
    loadDish();
  }, []);

  const changeHandler = (event) => {
    const { id, value, files } = event.target;
    if (id === 'image') {
      setDish({ ...dish, image: files[0] });
    } else {
      setDish({ ...dish, [id]: value });
    }
  };

  const updateDishHandler = async (event) => {
    event.preventDefault();


    const formData = new FormData();
    formData.append('name', dish.name);
    formData.append('description', dish.description);
    formData.append('image', dish.image);
    formData.append('dish_id', params.dish_id);

    const response = await call({ callbackApi: dishApi.updateDish, id: params.dish_id, data: formData });
    if (!response || response.error) {
      setMessage(null);
      return;
    }

    setMessage('✅ המנה עודכנה בהצלחה!');
    setError(null);
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="update-dish-container">
      <h3>✏️ עריכת מנה 🍽️</h3>
      <form onSubmit={updateDishHandler} className="update-dish-form">
        {message && <div className="status-message success">{message}</div>}
        {error && <div className="status-message error">{error}</div>}

        <div className="edit-dish-wrapper">
          <div className="form-field">
            <label htmlFor="name">שם מנה</label>
            <input
              type="text"
              id="name"
              placeholder="הקלד שם מנה"
              value={dish.name}
              onChange={changeHandler}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="description">תיאור מנה</label>
            <textarea
              id="description"
              placeholder="הקלד תיאור מנה"
              value={dish.description}
              onChange={changeHandler}
              required
            />
          </div>

          <div className="image-upload-row">
            <div className="file-input-wrapper">
              <label htmlFor="image">תמונת המנה</label>
              <input
                type="file"
                id="image"
                name="image"
                onChange={changeHandler}
                className="custom-file-input"
              />
            </div>
            <div className="image-preview">
              {dish.image && ( // בדיקה: אם קיימת תמונה כלשהי במנה, נמשיך להציג אותה
                  <img
                    src={
                        typeof dish.image === 'string' ? `${SERVER_API}/images/${dish.image}`: URL.createObjectURL(dish.image)
//                       typeof dish.image === 'string' // בדיקה: האם dish.image הוא מחרוזת (שם קובץ מהשרת)?
//                         ? `${SERVER_API}/images/${dish.image}` // אם כן – בנה את הנתיב המלא לתמונה בשרת
//                         : URL.createObjectURL(dish.image) // אחרת – צור כתובת מקומית זמנית לתצוגה מקדימה של הקובץ
                    }
                    alt={dish.name} // תיאור חלופי של התמונה – חשוב לנגישות ו-SEO
                  />
                )}
            </div>
          </div>

          <button type="submit" className="save-button">💾 שמור עדכון</button>
        </div>
      </form>
    </div>
  );
}

export default EditDish;