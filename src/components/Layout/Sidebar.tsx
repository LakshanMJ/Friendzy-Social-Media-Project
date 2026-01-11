import { useState } from "react";
import { Box, Typography } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MessageIcon from "@mui/icons-material/Message";
import PeopleIcon from "@mui/icons-material/People";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import { Link, useNavigate } from "react-router-dom";

const Sidebar = ({ collapsed }: any) => {
  const [selected, setSelected] = useState("Notifications");
  const navigate = useNavigate();

  // Sidebar items
  const items = [
    { name: "Notifications", icon: <NotificationsIcon /> },
    { name: "Messages", icon: <MessageIcon /> },
    { name: "Friends", icon: <PeopleIcon /> },
    { name: "My Profile", icon: <PersonIcon /> },
    { name: "Settings", icon: <SettingsIcon /> },
  ];

  const handlickClick = (itemName: any) => {
    setSelected(itemName)
    if (itemName === "Friends") navigate("/friends");
    if (itemName === "Messages") navigate("/messages");
    if (itemName === "Notifications") navigate("/");
    if (itemName === "Settings") navigate("/settings");
    if (itemName === "My Profile") navigate("/profile");
  };

  return (
    <Box
      sx={{
        width: collapsed ? "60px" : "240px",
        background: "#3825e3cc",
        color: "#fff",
        p: 2,
        height: "100vh",
        overflow: "hidden",
        transition: "width 0.3s ease",
      }}
    >
      {!collapsed && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {items.map((item) => (
            <Box
              key={item.name}
              onClick={() => handlickClick(item.name)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                p: 1,
                borderRadius: 1,
                cursor: "pointer",
                transition: "all 0.2s ease",
                backgroundColor:
                  selected === item.name ? "rgba(255,255,255,0.2)" : "transparent",
                "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
              }}
            >
              {item.icon}
              <Typography>{item.name}</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Sidebar;
