import { useEffect, useState } from "react";
import axios from "axios";

const PRODUCTS_URL = "https://6af02a41b9925b27ce173abb.mockapi.io/products";

function CancelledProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  const [searchProductId, setSearchProductId] = useState("");
  const [searchSellerId, setSearchSellerId] = useState("");

  const getProducts = async () => {
    try {
      const response = await axios.get(PRODUCTS_URL);

      const cancelledProducts = response.data.filter(
        (product) => product.status === "Отменён",
      );

      setProducts(cancelledProducts);
    } catch (error) {
      console.error("Ошибка загрузки отменённых товаров:", error);
      alert("Не удалось загрузить товары");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  // Подтвердить товар
  const confirmProduct = async (product) => {
    try {
      setProcessing(product.id);

      await axios.put(`${PRODUCTS_URL}/${product.id}`, {
        ...product,
        status: "Подтвержден",
      });

      setProducts((prev) => prev.filter((item) => item.id !== product.id));

      alert("Товар успешно подтверждён!");
    } catch (error) {
      console.error("Ошибка подтверждения товара:", error);
      alert("Не удалось подтвердить товар");
    } finally {
      setProcessing(null);
    }
  };

  // Удалить товар из базы
  const deleteProduct = async (product) => {
    const agree = window.confirm(
      `Вы действительно хотите полностью удалить товар "${product.name}" из базы?`,
    );

    if (!agree) return;

    try {
      setProcessing(product.id);

      await axios.delete(`${PRODUCTS_URL}/${product.id}`);

      setProducts((prev) => prev.filter((item) => item.id !== product.id));

      alert("Товар полностью удалён из базы!");
    } catch (error) {
      console.error("Ошибка удаления товара:", error);
      alert("Не удалось удалить товар");
    } finally {
      setProcessing(null);
    }
  };

  // Поиск по точному ID товара и продавца
  const filteredProducts = products.filter((product) => {
    const productId = String(product.id || "").trim();
    const sellerId = String(product.userId || "").trim();

    const enteredProductId = searchProductId.trim();
    const enteredSellerId = searchSellerId.trim();

    const productIdMatch =
      enteredProductId === "" || productId === enteredProductId;

    const sellerIdMatch =
      enteredSellerId === "" || sellerId === enteredSellerId;

    return productIdMatch && sellerIdMatch;
  });

  return (
    <div className="manager-section-page">
      <div className="manager-page-heading">
        <div>
          <h1>Отменённые товары</h1>
          <p>Список товаров, отменённых менеджером.</p>
        </div>

        <i className="fa-solid fa-ban"></i>
      </div>

      <div className="manager-products-search">
        <div className="manager-search-box">
          <i className="fa-solid fa-box"></i>

          <input
            type="text"
            placeholder="Поиск по ID товара..."
            value={searchProductId}
            onChange={(e) => setSearchProductId(e.target.value)}
          />
        </div>

        <div className="manager-search-box">
          <i className="fa-solid fa-user"></i>

          <input
            type="text"
            placeholder="Поиск по ID продавца..."
            value={searchSellerId}
            onChange={(e) => setSearchSellerId(e.target.value)}
          />
        </div>

        {(searchProductId || searchSellerId) && (
          <button
            className="manager-search-reset"
            onClick={() => {
              setSearchProductId("");
              setSearchSellerId("");
            }}
          >
            <i className="fa-solid fa-xmark"></i>
            Сбросить
          </button>
        )}
      </div>

      <div className="manager-products-count">
        Всего отменённых товаров: <strong>{products.length}</strong>
        <span style={{ marginLeft: "15px" }}>
          Найдено: <strong>{filteredProducts.length}</strong>
        </span>
      </div>

      {loading ? (
        <div className="manager-empty">
          <i className="fa-solid fa-spinner fa-spin"></i>
          <h3>Загрузка товаров...</h3>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="manager-empty">
          <i className="fa-solid fa-ban"></i>
          <h3>Отменённых товаров нет</h3>
          <p>Товары со статусом «Отменён» появятся здесь.</p>
        </div>
      ) : (
        <div className="manager-products-grid">
          {filteredProducts.map((product) => (
            <div className="manager-product-card" key={product.id}>
              <div className="manager-product-image">
                {product.avatar ? (
                  <img src={product.avatar} alt={product.name} />
                ) : (
                  <i className="fa-solid fa-image"></i>
                )}

                <span>Отменён</span>
              </div>

              <div className="manager-product-info">
                <h3>{product.name || "Без названия"}</h3>

                <p>
                  <strong>ID товара:</strong> {product.id}
                </p>

                <p>
                  <strong>ID продавца:</strong> {product.userId || "Не указан"}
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
                    onClick={() => confirmProduct(product)}
                  >
                    <i className="fa-solid fa-check"></i>
                    Подтвердить
                  </button>

                  <button
                    className="manager-product-cancel"
                    disabled={processing === product.id}
                    onClick={() => deleteProduct(product)}
                  >
                    <i className="fa-solid fa-trash"></i>
                    Удалить
                  </button>
                </div>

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

export default CancelledProducts;
