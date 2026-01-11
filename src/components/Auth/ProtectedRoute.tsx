import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Box } from "@mui/material";

const ProtectedRoute = ({ children }: any) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Box>Loading...</Box>;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;
