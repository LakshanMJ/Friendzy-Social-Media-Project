import { Box, Typography } from "@mui/material";
import { ReactNode } from "react";

interface ProfileTileProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  variant?: "minimal" | "glass" | "vibrant" | "pillow";
  onClick?: () => void;
}

const styles: any = {
  minimal: {
    background: "#ffffff",
    borderRadius: 4,
    border: "1px solid rgba(0,0,0,0.06)",
    boxShadow: "0 10px 24px rgba(0,0,0,0.06)",
    transition: "all .3s ease",
    "&:hover": {
      transform: "translateY(-6px)",
      boxShadow: "0 20px 40px rgba(0,0,0,0.10)",
    },
  },

  glass: {
    background: "rgba(255,255,255,0.75)",
    backdropFilter: "blur(14px)",
    borderRadius: 6,
    border: "1px solid rgba(255,255,255,0.8)",
    boxShadow: "0 20px 40px rgba(0,0,0,.12)",
    transition: "all .35s ease",
    "&:hover": {
      transform: "translateY(-6px) scale(1.01)",
      boxShadow: "0 30px 60px rgba(0,0,0,.18)",
    },
  },

  vibrant: {
    background: "linear-gradient(135deg, #6a8cff, #9c6bff)",
    borderRadius: 6,
    color: "white",
    boxShadow: "0 20px 40px rgba(120,100,255,.35)",
    transition: ".3s",
    "&:hover": {
      transform: "translateY(-6px)",
      boxShadow: "0 40px 60px rgba(120,100,255,.55)",
    },
  },

  pillow: {
    background: "#f3f4f6",
    borderRadius: 6,
    boxShadow: `
      6px 6px 12px rgba(0,0,0,0.15),
      -6px -6px 14px rgba(255,255,255,1)
    `,
    transition: ".3s",
    "&:hover": {
      transform: "translateY(-4px)",
    },
  },
};

const ProfileTile = ({ title, value, icon, variant = "glass", onClick }: ProfileTileProps) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        minWidth: 180,
        px: 3,
        py: 2.8,
        borderRadius: 4,
        transition: "all .35s ease",
        cursor: onClick ? "pointer" : "default",
        ...styles[variant],
        "&:active": onClick && {
          transform: "scale(.97)",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.6 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 3,
            background:
              variant === "vibrant"
                ? "rgba(255,255,255,0.2)"
                : "linear-gradient(135deg, #007aff, #00c6ff)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: variant === "vibrant" ? "white" : "white",
            boxShadow:
              variant === "vibrant"
                ? "none"
                : "0 10px 20px rgba(0,114,255,0.35)",
          }}
        >
          {icon}
        </Box>

        <Typography
          sx={{
            fontSize: 30,
            fontWeight: 800,
            color: variant === "vibrant" ? "white" : "#121212",
            letterSpacing: "-0.5px",
          }}
        >
          {value}
        </Typography>
      </Box>

      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 600,
          mt: 1.3,
          textTransform: "uppercase",
          letterSpacing: 1.2,
          color: variant === "vibrant" ? "rgba(255,255,255,.9)" : "#6b6b6b",
        }}
      >
        {title}
      </Typography>
    </Box>
  );
};

export default ProfileTile;
