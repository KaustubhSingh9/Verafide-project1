import { Routes, Route } from "react-router-dom";
import Homepage from "./Homepage";
import ProductPage from "./ProductPage";
import AccountPage from "./AccountPage";
import MyReviewsPage from "./MyReviewsPage";
import ProductsListPage from "./ProductsListPage";
import HowVerificationWorksPage from "./HowVerificationWorksPage";
import { AuthProvider } from "./AuthContext";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/my-reviews" element={<MyReviewsPage />} />
        <Route path="/products" element={<ProductsListPage />} />
        <Route path="/how-it-works" element={<HowVerificationWorksPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
