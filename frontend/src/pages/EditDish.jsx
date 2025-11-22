// מייבא את ההוקים לניהול מצב וריצת קוד בעת טעינה
import { useState, useEffect } from 'react';

// API לקבלת מנה לפי מזהה ולעדכון מנה
import dishApi from '../api/dishApi';

// הוק מותאם אישית לניהול סטטוס קריאות API (טעינה, שגיאה, הודעות)
import useApiStatus from '../hooks/useApiStatus';

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner';

// כתובת השרת להצגת תמונות
import SERVER_API from '../api/serverAddress';

// מאפשר גישה לפרמטרים מה-URL (למשל dish_id לעריכה)
import { useParams } from 'react-router-dom';

// קובץ CSS לעיצוב הדף
import '../css/EditDish.css';

// קומפוננטה לעריכת מנה קיימת לפי מזהה
function EditDish() {
  // קבלת מזהה המנה מה-URL
  const params = useParams();

  // שימוש בהוק לניהול סטטוס קריאות API
  const { call, error, setError, isLoading, message, setMessage } = useApiStatus(true);

  // מצב של המנה: שם, תיאור, תמונה
  const [dish, setDish] = useState({ name: '', description: '', image: undefined });

  // טעינת פרטי המנה מהשרת בעת טעינת הקומפוננטה
  useEffect(() => {
    if (!params.dish_id) {
      setMessage('מזהה מנה שגוי');
      return;
    }

    const loadDish = async () => {
      const response = await call({
        callbackApi: dishApi.getDishById,
        id: params.dish_id
      });

      if (response) setDish(response);
    };

    loadDish();
  }, []);

  // שינוי ערך שדה בטופס (כולל קובץ תמונה)
  const changeHandler = (event) => {
    const { id, value, files } = event.target;

    if (id === 'image') {
      // אם מדובר בקובץ תמונה — שומר את הקובץ הראשון
      setDish({ ...dish, image: files[0] });
    } else {
      // אם מדובר בטקסט — מעדכן את הערך לפי ה-id של השדה
      setDish({ ...dish, [id]: value });
    }
  };

  // שליחת הטופס לשרת לעדכון המנה
  const updateDishHandler = async (event) => {
    event.preventDefault();

    // יצירת אובייקט בינארי FormData לשליחת קובץ + טקסט
    const formData = new FormData();
    formData.append('name', dish.name);
    formData.append('description', dish.description);
    formData.append('image', dish.image);
    formData.append('dish_id', params.dish_id);

    // קריאה ל-API לעדכון המנה
    const response = await call({
      callbackApi: dishApi.updateDish,
      id: params.dish_id,
      data: formData
    });

    if (!response || response.error) {
      setMessage(null);
      return;
    }

    // הצגת הודעת הצלחה ואיפוס שגיאה
    setMessage('✅ המנה עודכנה בהצלחה!');
    setError(null);
  };

  // אם יש טעינה — מציג ספינר
  if (isLoading) return <Spinner />;

  // JSX של הטופס לעריכת מנה
  return (
    <div className="update-dish-container">
      <h3>✏️ עריכת מנה 🍽️</h3>
      <form onSubmit={updateDishHandler} className="update-dish-form">
        {/* הודעות סטטוס */}
        {message && <div className="status-message success">{message}</div>}
        {error && <div className="status-message error">{error}</div>}

        <div className="edit-dish-wrapper">
          {/* שדה שם מנה */}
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

          {/* שדה תיאור מנה */}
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

          {/* שדה תמונה + תצוגה מקדימה */}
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

            {/* תצוגה מקדימה של התמונה */}
            <div className="image-preview">
              {dish.image && (
                // בדיקה: אם קיימת תמונה כלשהי במנה, נמשיך להציג אותה
                <img
                  src={
                    // בדיקה: האם dish.image הוא מחרוזת (שם קובץ מהשרת)?
                    typeof dish.image === 'string'
                      ? `${SERVER_API}/images/${dish.image}` // אם כן – בנה את הנתיב המלא לתמונה בשרת
                      : URL.createObjectURL(dish.image)     // אחרת – צור כתובת מקומית זמנית לתצוגה מקדימה של הקובץ
                  }
                  alt={dish.name} // תיאור חלופי של התמונה – חשוב לנגישות ו-SEO
                />
              )}
            </div>
          </div>
          {/* כפתור שמירה */}
          <button type="submit" className="save-button">💾 שמור עדכון</button>
        </div>
      </form>
    </div>
  );
}


export default EditDish;