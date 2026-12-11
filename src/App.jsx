import { BrowserRouter, Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./App.css";

import Signin from "./screens/signin";
import Managercheck from "./screens/managercheck";

import Profile from "./screens/profile";
import CancelledProducts from "./screens/cancelledproducts";
import ManagerProfile from "./screens/managerprofile";
import ManagerStores from "./screens/managerstores";
import NewProducts from "./screens/newproducts";
import ManagerLayout from "./screens/components/ManagerLayout";
import Productseller from "./screens/productseller";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Signin />} />
        <Route path="/managercheck" element={<Managercheck />} />

        <Route
          path="/profile"
          element={
            <ManagerLayout>
              <Profile />
            </ManagerLayout>
          }
        />

        <Route
          path="/cancelledproducts"
          element={
            <ManagerLayout>
              <CancelledProducts />
            </ManagerLayout>
          }
        />

        <Route
          path="/managerprofile"
          element={
            <ManagerLayout>
              <ManagerProfile />
            </ManagerLayout>
          }
        />

        <Route
          path="/managerstores"
          element={
            <ManagerLayout>
              <ManagerStores />
            </ManagerLayout>
          }
        />

        <Route
          path="/newproducts"
          element={
            <ManagerLayout>
              <NewProducts />
            </ManagerLayout>
          }
        />

        <Route
          path="/productseller/:id"
          element={
            <ManagerLayout>
              <Productseller />
            </ManagerLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
