import { useEffect, useState } from "react";
import axios from "axios";

const PRODUCTS_URL = "https://6af02a41b9925b27ce173abb.mockapi.io/products";

function NewProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  const getProducts = async () => {
    try {
      const response = await axios.get(PRODUCTS_URL);

      const newProducts = response.data.filter(
        (product) => product.status === "Новый",
      );

      setProducts(newProducts);
    } catch (error) {
      console.error("Ошибка загрузки товаров:", error);
      alert("Не удалось загрузить товары");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  const changeStatus = async (product, status) => {
    try {
      setProcessing(product.id);

      await axios.put(`${PRODUCTS_URL}/${product.id}`, {
        ...product,
        status: status,
      });

      setProducts((prev) => prev.filter((item) => item.id !== product.id));
    } catch (error) {
      console.error("Ошибка изменения статуса:", error);
      alert("Не удалось изменить статус товара");
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="manager-section-page">
      <div className="manager-page-heading">
        <div>
          <h1>Новые товары</h1>
          <p>Товары, ожидающие проверки менеджера.</p>
        </div>

        <i className="fa-solid fa-box-open"></i>
      </div>

      <div className="manager-products-count">
        Всего новых товаров: <strong>{products.length}</strong>
      </div>

      {loading ? (
        <div className="manager-empty">
          <i className="fa-solid fa-spinner fa-spin"></i>
          <h3>Загрузка товаров...</h3>
        </div>
      ) : products.length === 0 ? (
        <div className="manager-empty">
          <i className="fa-solid fa-box-open"></i>
          <h3>Новых товаров нет</h3>
          <p>Когда продавцы добавят товары, они появятся здесь.</p>
        </div>
      ) : (
        <div className="manager-products-grid">
          {products.map((product) => (
            <div className="manager-product-card" key={product.id}>
              <div className="manager-product-image">
                {product.avatar ? (
                  <img src={product.avatar} alt={product.name} />
                ) : (
                  <i className="fa-solid fa-image"></i>
                )}

                <span>Новый</span>
              </div>

              <div className="manager-product-info">
                <h3>{product.name || "Без названия"}</h3>

                <p>
                  <strong>ID товара:</strong> {product.id}
                </p>

                <p>
                  <strong>Магазин:</strong> {product.namecompany || "Не указан"}
                </p>

                <p>
                  <strong>Категория:</strong> {product.category || "Не указана"}
                </p>

                <p>
                  <strong>Цена:</strong> {product.price || 0} сом
                </p>

                <p className="manager-product-description">
                  {product.description || "Описание отсутствует"}
                </p>

                <div className="manager-product-actions">
                  <button
                    className="manager-product-approve"
                    disabled={processing === product.id}
                    onClick={() => changeStatus(product, "Подтвержден")}
                  >
                    <i className="fa-solid fa-check"></i>
                    Подтвердить
                  </button>

                  <button
                    className="manager-product-cancel"
                    disabled={processing === product.id}
                    onClick={() => changeStatus(product, "Отменён")}
                  >
                    <i className="fa-solid fa-xmark"></i>
                    Отменить
                  </button>
                </div>
                <br />

                {processing === product.id && (
                  <p className="manager-product-processing">Сохранение...</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NewProducts;
