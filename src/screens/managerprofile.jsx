function ManagerProfile({ user }) {
  return (
    <div className="manager-section-page">
      <div className="manager-page-heading">
        <div>
          <h1>Мой профиль</h1>
          <p>Информация о вашем аккаунте.</p>
        </div>

        <i className="fa-solid fa-user"></i>
      </div>

      <div className="manager-profile-card">
        <div className="manager-profile-avatar">
          {user?.avatar ? (
            <img src={user.avatar} alt="Аватар менеджера" />
          ) : (
            <i className="fa-solid fa-user"></i>
          )}
        </div>

        <h2>
          {user?.firstname} {user?.lastname}
        </h2>

        <span className="manager-role-badge">
          <i className="fa-solid fa-user-tie"></i>
          Менеджер MarketGo
        </span>

        <div className="manager-profile-info">
          <div>
            <span>Имя</span>
            <strong>{user?.firstname || "—"}</strong>
          </div>

          <div>
            <span>Фамилия</span>
            <strong>{user?.lastname || "—"}</strong>
          </div>

          <div>
            <span>Электронная почта</span>
            <strong>{user?.email || "—"}</strong>
          </div>

          <div>
            <span>Номер телефона</span>
            <strong>{user?.numberphone || "—"}</strong>
          </div>

          <div>
            <span>Статус</span>
            <strong>{user?.status || "—"}</strong>
          </div>

          <div>
            <span>ID аккаунта</span>
            <strong>{user?.id || "—"}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerProfile;
