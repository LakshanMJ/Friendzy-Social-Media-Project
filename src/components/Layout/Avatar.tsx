import { useState, MouseEvent } from "react";
import { Avatar, Box, Menu, MenuItem, Typography, Button } from "@mui/material";
import { useAuth } from "../../context/AuthContext";

const AvatarDropdown = () => {
  const { logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleProfileClick = () => {
    handleClose();
  };

  const handleLogoutClick = () => {
    logout();
    handleClose();
  };

  return (
    <Box display="flex" alignItems="center" gap={2}>
      <Avatar
        alt="Remy Sharp"
        src="/static/images/avatar/2.jpg"
        onClick={handleClick}
        sx={{ cursor: "pointer" }}
      />

      <Typography variant="body1">Remy Sharp</Typography>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={handleProfileClick}>Profile</MenuItem>
        <MenuItem onClick={handleLogoutClick}>Logout</MenuItem>
      </Menu>
    </Box>
  );
};

export default AvatarDropdown;
