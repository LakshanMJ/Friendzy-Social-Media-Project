import { useState } from "react";
import { Avatar, Menu, MenuItem, IconButton, Box } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const Header = ({ toggleSidebar }: any) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleProfileClick = () => {
    setAnchorEl(null);
    navigate("/Profile");
  };

  const handleLogout = () => {
    setAnchorEl(null);
    navigate("/login");
  };

  return (
    <Box
      style={{
        position: "sticky",
        top: 0,
        width: "100%",
        backgroundColor: "#dd0000ff",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
      }}
    >

      <Link to="/" style={{ textDecoration: "none" }}>
        <Box
          component="img"
          src="src/assets/logo.png"
          alt="App Logo"
          sx={{ height: 40, cursor: "pointer" }}
        />
      </Link>

      <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
        <Avatar
          src={user?.user?.photo}
          alt={user?.user?.first_name}
          style={{ width: 40, height: 40, marginRight: 20 }}
        />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={handleProfileClick}>{user?.user?.first_name}</MenuItem>
        <MenuItem onClick={handleProfileClick}>Profile</MenuItem>
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>
    </Box>
  );
};
